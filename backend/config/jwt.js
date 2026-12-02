/**
 * JWT helpers: generate and verify JSON Web Tokens.
 * Invalid or expired tokens are converted into an UnauthorizedException so the
 * error handler can send a clean 401 response.
 */
const jwt = require('jsonwebtoken');
const { UnauthorizedException } = require('../exceptions');

const getSecret = () => process.env.JWT_SECRET || 'bookmyconsultation_dev_secret';
const getExpiry = () => process.env.JWT_EXPIRES_IN || '1h';

/**
 * Generate a signed JWT.
 * @param {object} payload data to embed (e.g. { id, emailId, role })
 * @returns {string} signed token
 */
const generateToken = (payload) => jwt.sign(payload, getSecret(), { expiresIn: getExpiry() });

/**
 * Verify a JWT and return its payload.
 * @param {string} token
 * @returns {object} decoded payload
 * @throws {UnauthorizedException} when the token is invalid or expired
 */
const verifyToken = (token) => {
  try {
    return jwt.verify(token, getSecret());
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new UnauthorizedException('Session expired. Please login again.');
    }
    throw new UnauthorizedException('Invalid authentication token.');
  }
};

module.exports = { generateToken, verifyToken };
