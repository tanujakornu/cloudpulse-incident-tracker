/**
 * Wraps an async Express route handler so rejected promises are forwarded
 * to `next` (and thus to the centralized errorHandler) instead of crashing
 * the process. Eliminates the need for try/catch in every route handler.
 */
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * Creates an Error object carrying an explicit HTTP status code and an
 * optional error label, handled by the centralized errorHandler middleware.
 */
export function createHttpError(statusCode, message, errorLabel) {
  const err = new Error(message);
  err.statusCode = statusCode;
  if (errorLabel) {
    err.errorLabel = errorLabel;
  }
  return err;
}

/**
 * Middleware for unmatched API routes.
 */
export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error: 'Not Found',
    message: `Route ${req.method} ${req.originalUrl} does not exist.`,
  });
}

/**
 * Centralized Express error-handling middleware.
 * Normalizes Mongoose validation/cast errors, malformed JSON bodies,
 * and unexpected runtime exceptions into consistent JSON responses.
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  // Handle malformed JSON payloads sent by clients
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      error: 'Invalid JSON',
      message: 'Request body contains malformed JSON.',
    });
  }

  // Handle Mongoose schema validation failures
  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((fieldError) => ({
      field: fieldError.path,
      message: fieldError.message,
    }));

    return res.status(400).json({
      success: false,
      error: 'Validation Error',
      message: details[0]?.message || 'One or more fields failed validation.',
      details,
    });
  }

  // Handle invalid MongoDB ObjectId or type casting errors
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      error: 'Invalid Identifier',
      message: `Invalid value for field "${err.path}". Expected a valid ${err.kind}.`,
    });
  }

  // Honor explicit HTTP status codes attached to custom errors
  const statusCode = err.statusCode || err.status || 500;
  const isServerError = statusCode >= 500;

  if (isServerError) {
    console.error(`[ERROR] ${req.method} ${req.originalUrl}:`, err);
  }

  return res.status(statusCode).json({
    success: false,
    error: isServerError ? 'Internal Server Error' : err.name || 'Request Error',
    message:
      isServerError && process.env.NODE_ENV === 'production'
        ? 'An unexpected server error occurred. Please try again later.'
        : err.message || 'An unexpected server error occurred.',
  });
}
