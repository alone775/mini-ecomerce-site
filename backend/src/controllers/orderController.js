import { getClient, query } from '../config/db.js';
import { AppError } from '../middleware/errorHandler.js';

/**
 * Helper to fetch a complete order record with its line items and product metadata.
 */
const fetchFullOrderById = async (executor, orderId) => {
  const orderResult = await executor.query(
    `SELECT id, customer_name, customer_email, total_amount::float8 AS total_amount, status, created_at
     FROM orders
     WHERE id = $1`,
    [orderId]
  );

  if (orderResult.rows.length === 0) {
    return null;
  }

  const itemsResult = await executor.query(
    `SELECT
       oi.id,
       oi.product_id,
       oi.quantity,
       oi.unit_price::float8 AS unit_price,
       (oi.quantity * oi.unit_price)::float8 AS line_total,
       p.name AS product_name,
       p.image_url,
       p.category
     FROM order_items oi
     JOIN products p ON p.id = oi.product_id
     WHERE oi.order_id = $1
     ORDER BY oi.id ASC`,
    [orderId]
  );

  return {
    ...orderResult.rows[0],
    items: itemsResult.rows,
  };
};

/**
 * POST /api/orders
 * Processes checkout atomically inside a PostgreSQL transaction:
 * - Prevents duplicate submissions via optional idempotency_key
 * - Locks product rows FOR UPDATE to guarantee consistent stock checks
 * - Recalculates prices and total_amount exclusively from database values
 * - Creates order, order_items, and decrements product stock
 */
export const createOrder = async (req, res, next) => {
  const customerName = req.body.customer_name.trim();
  const customerEmail = req.body.customer_email.trim().toLowerCase();
  const idempotencyKey =
    typeof req.body.idempotency_key === 'string' && req.body.idempotency_key.trim()
      ? req.body.idempotency_key.trim()
      : null;

  // Consolidate duplicate product_id entries in the incoming payload
  const consolidatedMap = new Map();
  for (const rawItem of req.body.items) {
    const productId = Number(rawItem.product_id);
    const qty = Number(rawItem.quantity);
    consolidatedMap.set(productId, (consolidatedMap.get(productId) || 0) + qty);
  }

  const requestedItems = Array.from(consolidatedMap.entries()).map(
    ([product_id, quantity]) => ({ product_id, quantity })
  );
  const productIds = requestedItems.map((item) => item.product_id);

  let client;
  try {
    client = await getClient();
    await client.query('BEGIN');

    // Guard against duplicate / repeated checkout submissions
    if (idempotencyKey) {
      const existingOrderRes = await client.query(
        `SELECT id FROM orders WHERE idempotency_key = $1`,
        [idempotencyKey]
      );
      if (existingOrderRes.rows.length > 0) {
        const existingOrder = await fetchFullOrderById(client, existingOrderRes.rows[0].id);
        await client.query('COMMIT');
        return res.status(200).json({
          success: true,
          duplicate: true,
          message: 'Order was already submitted.',
          order: existingOrder,
        });
      }
    }

    // Lock product rows in ascending ID order to prevent deadlocks
    const productsRes = await client.query(
      `SELECT id, name, price::float8 AS price, stock
       FROM products
       WHERE id = ANY($1::int[])
       ORDER BY id ASC
       FOR UPDATE`,
      [productIds]
    );

    const productMap = new Map(productsRes.rows.map((row) => [row.id, row]));

    // Validate existence, stock availability, and compute authoritative server total
    let serverTotalCents = 0;
    const verifiedItems = [];

    for (const item of requestedItems) {
      const dbProduct = productMap.get(item.product_id);
      if (!dbProduct) {
        throw new AppError(`Product ID ${item.product_id} no longer exists.`, 404);
      }

      if (dbProduct.stock < item.quantity) {
        throw new AppError(
          dbProduct.stock === 0
            ? `"${dbProduct.name}" is currently out of stock.`
            : `Insufficient stock for "${dbProduct.name}". Available: ${dbProduct.stock}, requested: ${item.quantity}.`,
          409
        );
      }

      const unitPriceCents = Math.round(Number(dbProduct.price) * 100);
      serverTotalCents += unitPriceCents * item.quantity;

      verifiedItems.push({
        product_id: dbProduct.id,
        quantity: item.quantity,
        unit_price: Number(dbProduct.price),
      });
    }

    const totalAmount = Number((serverTotalCents / 100).toFixed(2));

    // Insert parent order
    const insertOrderRes = await client.query(
      `INSERT INTO orders (customer_name, customer_email, total_amount, status, idempotency_key)
       VALUES ($1, $2, $3, 'confirmed', $4)
       RETURNING id`,
      [customerName, customerEmail, totalAmount, idempotencyKey]
    );

    const orderId = insertOrderRes.rows[0].id;

    // Insert order items and decrement inventory
    for (const item of verifiedItems) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, quantity, unit_price)
         VALUES ($1, $2, $3, $4)`,
        [orderId, item.product_id, item.quantity, item.unit_price]
      );

      await client.query(
        `UPDATE products
         SET stock = stock - $1
         WHERE id = $2`,
        [item.quantity, item.product_id]
      );
    }

    const fullOrder = await fetchFullOrderById(client, orderId);
    await client.query('COMMIT');

    res.status(201).json({
      success: true,
      message: 'Order placed successfully.',
      order: fullOrder,
    });
  } catch (err) {
    if (client) {
      await client.query('ROLLBACK').catch(() => {});
    }

    // Handle concurrent duplicate idempotency_key insert gracefully
    if (err.code === '23505' && idempotencyKey) {
      try {
        const existingRes = await query(
          `SELECT id FROM orders WHERE idempotency_key = $1`,
          [idempotencyKey]
        );
        if (existingRes.rows.length > 0) {
          const existingOrder = await fetchFullOrderById(
            { query },
            existingRes.rows[0].id
          );
          return res.status(200).json({
            success: true,
            duplicate: true,
            message: 'Order was already submitted.',
            order: existingOrder,
          });
        }
      } catch (lookupErr) {
        return next(lookupErr);
      }
    }

    next(err);
  } finally {
    if (client) {
      client.release();
    }
  }
};

/**
 * GET /api/orders/:id
 * Retrieves a confirmed order with its line items.
 */
export const getOrderById = async (req, res, next) => {
  try {
    const orderId = Number(req.params.id);
    const order = await fetchFullOrderById({ query }, orderId);

    if (!order) {
      return next(new AppError(`Order #${orderId} not found.`, 404));
    }

    res.json({
      success: true,
      order,
    });
  } catch (err) {
    next(err);
  }
};
