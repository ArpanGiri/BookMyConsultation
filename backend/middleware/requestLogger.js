/**
 * Logs every incoming request (method, URL, masked body) and, once the
 * response is sent, its status code and duration.
 */
const logger = require('../config/logger');

const SENSITIVE_FIELDS = ['password', 'salt'];

const maskBody = (body) => {
  if (!body || typeof body !== 'object' || Object.keys(body).length === 0) {
    return '';
  }
  const copy = { ...body };
  SENSITIVE_FIELDS.forEach((field) => {
    if (copy[field] !== undefined) copy[field] = '******';
  });
  return ` body=${JSON.stringify(copy)}`;
};

const requestLogger = (req, res, next) => {
  const start = Date.now();
  logger.info(`--> ${req.method} ${req.originalUrl}${maskBody(req.body)}`);
  res.on('finish', () => {
    logger.info(`<-- ${req.method} ${req.originalUrl} ${res.statusCode} (${Date.now() - start} ms)`);
  });
  next();
};

module.exports = requestLogger;
