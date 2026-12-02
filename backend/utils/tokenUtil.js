/**
 * Token utilities used by the auth flow.
 * - createToken: build the JWT for a user document
 * - decodeToken: read a token payload WITHOUT validating the signature
 * - verifyToken: validate a token and return its payload
 * - revokeToken / isTokenRevoked: simple logout support (in-memory deny list
 *   that is cleared when the server restarts; tokens also expire on their own)
 */
const jwt = require('jsonwebtoken');
const { generateToken, verifyToken } = require('../config/jwt');

const revokedTokens = new Set();

const createToken = (user) =>
  generateToken({
    id: user._id.toString(),
    emailId: user.emailId,
    role: user.role,
  });

const decodeToken = (token) => jwt.decode(token);

const revokeToken = (token) => {
  if (token) revokedTokens.add(token);
};

const isTokenRevoked = (token) => revokedTokens.has(token);

module.exports = { createToken, decodeToken, verifyToken, revokeToken, isTokenRevoked };
