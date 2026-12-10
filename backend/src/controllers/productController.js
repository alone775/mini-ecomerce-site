import { query } from '../config/db.js';
import { AppError } from '../middleware/errorHandler.js';

const SORT_CLAUSE_MAP = {
  newest: 'created_at DESC, id DESC',
  price_asc: 'price ASC, id ASC',
  price_desc: 'price DESC, id ASC',
  name_asc: 'name ASC, id ASC',
};

/**
 * GET /api/products
 * Supports ?search=, ?category=, and ?sort= query parameters.
 */
export const getProducts = async (req, res, next) => {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const sortKey = typeof req.query.sort === 'string' ? req.query.sort.trim() : 'newest';

    const conditions = [];
    const params = [];

    if (search) {
      params.push(`%${search}%`);
      conditions.push(`(name ILIKE $${params.length} OR description ILIKE $${params.length})`);
    }

    if (category && category.toLowerCase() !== 'all') {
      params.push(category);
      conditions.push(`LOWER(category) = LOWER($${params.length})`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const orderBy = SORT_CLAUSE_MAP[sortKey] || SORT_CLAUSE_MAP.newest;

    const sql = `
      SELECT id, name, description, price::float8 AS price, category, image_url, stock, created_at
      FROM products
      ${whereClause}
      ORDER BY ${orderBy}
    `;

    const result = await query(sql, params);

    res.json({
      success: true,
      count: result.rows.length,
      products: result.rows,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/products/categories
 * Returns distinct product categories sorted alphabetically.
 */
export const getCategories = async (_req, res, next) => {
  try {
    const result = await query(
      `SELECT DISTINCT category FROM products ORDER BY category ASC`
    );
    res.json({
      success: true,
      categories: result.rows.map((row) => row.category),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/products/:id
 * Retrieves full details for a single product.
 */
export const getProductById = async (req, res, next) => {
  try {
    const productId = Number(req.params.id);
    const result = await query(
      `SELECT id, name, description, price::float8 AS price, category, image_url, stock, created_at
       FROM products
       WHERE id = $1`,
      [productId]
    );

    if (result.rows.length === 0) {
      return next(new AppError(`Product with ID ${productId} not found.`, 404));
    }

    res.json({
      success: true,
      product: result.rows[0],
    });
  } catch (err) {
    next(err);
  }
};
