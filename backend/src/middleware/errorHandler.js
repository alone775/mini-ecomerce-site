/**
 * Custom application error carrying an HTTP status code and optional details.
 */
export class AppError extends Error {
  constructor(message, statusCode = 500, details = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.details = details;
  }
}

/**
 * Fallback middleware for unmatched API routes.
 */
export const notFoundHandler = (req, res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

/**
 * Centralized Express error handler.
 * Maps PostgreSQL and validation errors into clean JSON API responses.
 */
export const errorHandler = (err, req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'An unexpected server error occurred.';
  let details = err.details || undefined;

  // Handle malformed JSON body from express.json()
  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON payload in request body.';
  }

  // Handle PostgreSQL connectivity / driver errors
  if (err.code === 'ECONNREFUSED' || err.code === 'ENOTFOUND' || err.code === '57P01') {
    statusCode = 503;
    message = 'Database service is unavailable. Please try again later.';
  } else if (err.code === '22P02') {
    statusCode = 400;
    message = 'Invalid parameter syntax.';
  } else if (err.code === '23505') {
    statusCode = 409;
    message = 'Duplicate submission detected.';
  } else if (err.code === '23503') {
    statusCode = 400;
    message = 'Referenced resource does not exist.';
  } else if (err.code === '23514') {
    statusCode = 400;
    message = 'Data constraint violation (e.g., invalid quantity or insufficient stock).';
  }

  if (statusCode >= 500) {
    console.error('[API Error]', {
      path: req.originalUrl,
      method: req.method,
      error: err.message,
      code: err.code,
    });
  }

  res.status(statusCode).json({
    success: false,
    error: message,
    ...(details ? { details } : {}),
  });
};
