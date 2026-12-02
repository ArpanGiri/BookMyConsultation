/**
 * User controller - handles HTTP requests for registration, login/logout,
 * profile retrieval and admin user listing. Business logic lives in userService.
 * Errors are forwarded to the centralised error handler via asyncHandler.
 */
const asyncHandler = require('../utils/asyncHandler');
const userService = require('../services/userService');
const appointmentService = require('../services/appointmentService');
const { InvalidInputException } = require('../exceptions');

/**
 * Reads login credentials either from the JSON body ({ emailId, password })
 * or from a Basic auth header ("Authorization: Basic base64(email:password)").
 */
const readCredentials = (req) => {
  const header = req.headers.authorization || '';
  if (header.toLowerCase().startsWith('basic ')) {
    const decoded = Buffer.from(header.slice(6).trim(), 'base64').toString('utf8');
    const separator = decoded.indexOf(':');
    if (separator === -1) throw new InvalidInputException('Malformed Basic authorization header');
    return { emailId: decoded.slice(0, separator), password: decoded.slice(separator + 1) };
  }
  const body = req.body || {};
  return { emailId: body.emailId || body.email || body.username, password: body.password };
};

// POST /api/v1/users/register
const registerUser = asyncHandler(async (req, res) => {
  const user = await userService.registerUser(req.body || {});
  res.status(201).json({ message: 'Registration Successful', user });
});

// POST /api/v1/auth/login
const loginUser = asyncHandler(async (req, res) => {
  const result = await userService.loginUser(readCredentials(req));
  res.status(200).json(result);
});

// POST /api/v1/auth/logout
const logoutUser = asyncHandler(async (req, res) => {
  res.status(200).json(userService.logoutUser(req.token));
});

// GET /api/v1/users/profile
const getUserProfile = asyncHandler(async (req, res) => {
  res.status(200).json(await userService.getUserById(req.user.id));
});

// GET /api/v1/users/:id
const getUserById = asyncHandler(async (req, res) => {
  res.status(200).json(await userService.getUserById(req.params.id));
});

// GET /api/v1/users  (admin)
const getAllUsers = asyncHandler(async (req, res) => {
  res.status(200).json(await userService.getAllUsers());
});

// PUT /api/v1/users/:id
const updateUser = asyncHandler(async (req, res) => {
  res.status(200).json(await userService.updateUser(req.params.id, req.body || {}));
});

// GET /api/v1/users/:id/appointments
const getUserAppointments = asyncHandler(async (req, res) => {
  res.status(200).json(await appointmentService.getAppointmentsForUser(req.params.id));
});

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  getUserProfile,
  getUserById,
  getAllUsers,
  updateUser,
  getUserAppointments,
};
