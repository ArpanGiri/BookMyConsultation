/**
 * Centralised error-handling middleware.
 * Catches every exception thrown in controllers/services and converts it into
 * a consistent JSON response:
 *   { error: "<ExceptionName>", message: "<human readable>", statusCode: <code> }
 * All errors are logged for debugging. Must be registered last in app.js.
 */
const mongoose = require('mongoose');
const logger = require('../config/logger');
const {
  AppException,
  SlotUnavailableException,
  InvalidInputException,
  ResourceNotFoundException,
} = require('../exceptions');

const sendError = (res, statusCode, error, message) =>
  res.status(statusCode).json({ error, message, statusCode });

/** Handles SlotUnavailableException -> 400 */
const handleSlotUnavailableException = (err, res) =>
  sendError(res, 400, 'SlotUnavailableException', err.message);

/** Handles InvalidInputException -> 400 */
const handleInvalidInputException = (err, res) =>
  sendError(res, 400, 'InvalidInputException', err.message);

/** Handles Mongoose schema validation errors -> 400 */
const handleMongooseValidationError = (err, res) => {
  const message = Object.values(err.errors)
    .map((e) => e.message)
    .join(', ');
  return sendError(res, 400, 'InvalidInputException', message);
};

/** Handles duplicate key errors (unique index) -> 409 */
const handleDuplicateKeyError = (err, res) => {
  const field = Object.keys(err.keyValue || {})[0] || 'field';
  return sendError(res, 409, 'ResourceAlreadyExistsException', `${field} already exists`);
};

const errorHandler = (err, req, res, next) => {
  const status = err.statusCode || 500;
  const logLine = `${req.method} ${req.originalUrl} -> ${err.name}: ${err.message}`;
  if (status >= 500) {
    logger.error(`${logLine}\n${err.stack}`);
  } else {
    logger.warn(logLine);
  }

  if (err instanceof SlotUnavailableException) {
    return handleSlotUnavailableException(err, res);
  }
  if (err instanceof InvalidInputException) {
    return handleInvalidInputException(err, res);
  }
  if (err instanceof AppException) {
    return sendError(res, err.statusCode, err.name, err.message);
  }
  if (err instanceof mongoose.Error.ValidationError) {
    return handleMongooseValidationError(err, res);
  }
  if (err instanceof mongoose.Error.CastError) {
    return sendError(res, 400, 'InvalidInputException', `Invalid value for ${err.path}: ${err.value}`);
  }
  if (err && err.code === 11000) {
    return handleDuplicateKeyError(err, res);
  }
  if (err && err.type === 'entity.parse.failed') {
    return sendError(res, 400, 'InvalidInputException', 'Request body is not valid JSON');
  }

  return sendError(res, 500, 'InternalServerError', 'An unexpected error occurred.');
};

/** Forwards unknown routes to the error handler as a 404 */
const notFoundHandler = (req, res, next) =>
  next(new ResourceNotFoundException(`Route ${req.method} ${req.originalUrl} not found`));

module.exports = {
  errorHandler,
  notFoundHandler,
  handleSlotUnavailableException,
  handleInvalidInputException,
};
