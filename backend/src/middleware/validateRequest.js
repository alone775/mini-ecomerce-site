import { AppError } from './errorHandler.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates that `:id` route parameter is a positive integer.
 */
export const validatePositiveIdParam = (paramName = 'id', label = 'resource') => {
  return (req, _res, next) => {
    const raw = req.params[paramName];
    const parsed = Number(raw);

    if (!raw || !Number.isInteger(parsed) || parsed <= 0 || !/^\d+$/.test(String(raw))) {
      return next(new AppError(`Invalid ${label} ID. Expected a positive integer.`, 400));
    }

    req.params[paramName] = String(parsed);
    next();
  };
};

/**
 * Validates checkout order payload before entering the DB transaction.
 * Rejects missing customer fields, empty carts, invalid product IDs, and bad quantities.
 */
export const validateOrderPayload = (req, _res, next) => {
  const { customer_name, customer_email, items, idempotency_key } = req.body || {};
  const errors = [];

  if (typeof customer_name !== 'string' || customer_name.trim().length < 2) {
    errors.push('Customer name must be at least 2 characters.');
  } else if (customer_name.trim().length > 120) {
    errors.push('Customer name must not exceed 120 characters.');
  }

  if (typeof customer_email !== 'string' || !EMAIL_REGEX.test(customer_email.trim())) {
    errors.push('A valid customer email address is required.');
  } else if (customer_email.trim().length > 180) {
    errors.push('Customer email must not exceed 180 characters.');
  }

  if (!Array.isArray(items) || items.length === 0) {
    errors.push('Cart cannot be empty. Provide at least one item to checkout.');
  } else {
    items.forEach((item, index) => {
      const productId = Number(item?.product_id);
      const quantity = Number(item?.quantity);

      if (!Number.isInteger(productId) || productId <= 0) {
        errors.push(`Item #${index + 1}: invalid product_id.`);
      }
      if (!Number.isInteger(quantity) || quantity <= 0 || quantity > 999) {
        errors.push(`Item #${index + 1}: quantity must be an integer between 1 and 999.`);
      }
    });
  }

  if (
    idempotency_key !== undefined &&
    idempotency_key !== null &&
    (typeof idempotency_key !== 'string' || idempotency_key.trim().length > 120)
  ) {
    errors.push('Invalid idempotency_key format.');
  }

  if (errors.length > 0) {
    return next(new AppError(errors[0], 400, errors));
  }

  next();
};
