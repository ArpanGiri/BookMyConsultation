/**
 * Wraps an async route handler so that any rejected promise is forwarded to
 * next(), where the centralised error handler formats the response.
 */
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

module.exports = asyncHandler;
