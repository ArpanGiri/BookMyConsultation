/**
 * Authentication & authorisation middleware.
 * - authenticate: reads "Authorization: Bearer <token>", verifies it and
 *   attaches the decoded user to req.user. Responds 401 when missing/invalid.
 * - authorizeAdmin: allows the request only for users with role ADMIN.
 * - authorizeSelfOrAdmin: allows access to /users/:id style resources only for
 *   the same user or an admin.
 */
const { verifyToken } = require('../config/jwt');
const { isTokenRevoked } = require('../utils/tokenUtil');
const { UnauthorizedException, ForbiddenException } = require('../exceptions');

const extractBearerToken = (req) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (!scheme || scheme.toLowerCase() !== 'bearer' || !token) {
    return null;
  }
  return token.trim();
};

const authenticate = (req, res, next) => {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      throw new UnauthorizedException('Authentication token is missing. Please login.');
    }
    if (isTokenRevoked(token)) {
      throw new UnauthorizedException('Session has been logged out. Please login again.');
    }
    const decoded = verifyToken(token);
    req.user = { id: decoded.id, emailId: decoded.emailId, role: decoded.role };
    req.token = token;
    return next();
  } catch (error) {
    return next(error);
  }
};

const authorizeAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'ADMIN') {
    return next(new ForbiddenException('Only an admin can perform this action'));
  }
  return next();
};

const authorizeSelfOrAdmin = (paramName = 'id') => (req, res, next) => {
  if (req.user && (req.user.role === 'ADMIN' || req.user.id === req.params[paramName])) {
    return next();
  }
  return next(new ForbiddenException('You can only access your own data'));
};

module.exports = { authenticate, authorizeAdmin, authorizeSelfOrAdmin };
