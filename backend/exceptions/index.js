/**
 * Custom exception classes.
 * Every exception carries an HTTP status code and an error name so that the
 * centralised error handler (middleware/errorHandler.js) can turn it into a
 * consistent JSON response:  { error, message, statusCode }
 */

class AppException extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}

/** 400 - request data is missing or in the wrong format */
class InvalidInputException extends AppException {
  constructor(message = 'Invalid input') {
    super(message, 400);
  }
}

/** 400 - the requested appointment slot is already booked or not available */
class SlotUnavailableException extends AppException {
  constructor(message = 'Either the slot is already booked or not available') {
    super(message, 400);
  }
}

/** 401 - missing / invalid / expired token or wrong credentials */
class UnauthorizedException extends AppException {
  constructor(message = 'Unauthorized') {
    super(message, 401);
  }
}

/** 403 - logged in, but not allowed to perform the action */
class ForbiddenException extends AppException {
  constructor(message = 'You are not allowed to perform this action') {
    super(message, 403);
  }
}

/** 404 - entity does not exist */
class ResourceNotFoundException extends AppException {
  constructor(message = 'Resource not found') {
    super(message, 404);
  }
}

/** 409 - entity already exists (e.g. email already registered) */
class ResourceAlreadyExistsException extends AppException {
  constructor(message = 'Resource already exists') {
    super(message, 409);
  }
}

module.exports = {
  AppException,
  InvalidInputException,
  SlotUnavailableException,
  UnauthorizedException,
  ForbiddenException,
  ResourceNotFoundException,
  ResourceAlreadyExistsException,
};
