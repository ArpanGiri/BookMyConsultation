/**
 * User business logic: registration, login/logout, profile and admin queries.
 */
const User = require('../models/userModel');
const { hashPassword, comparePasswords } = require('../utils/hashUtil');
const { createToken, revokeToken } = require('../utils/tokenUtil');
const {
  validateUserRegistration,
  validateLogin,
  validateObjectId,
  parseDate,
} = require('../utils/validationUtil');
const {
  ResourceAlreadyExistsException,
  ResourceNotFoundException,
  UnauthorizedException,
} = require('../exceptions');

/** Register a new user (role USER). Password is salted and hashed. */
const registerUser = async (data, { role = 'USER' } = {}) => {
  validateUserRegistration(data);
  const emailId = data.emailId.trim().toLowerCase();

  const existing = await User.findOne({ emailId });
  if (existing) {
    throw new ResourceAlreadyExistsException('This email is already registered');
  }

  const { hash, salt } = await hashPassword(String(data.password));
  const user = await User.create({
    firstName: data.firstName.trim(),
    lastName: data.lastName.trim(),
    dob: data.dob ? parseDate(data.dob) : undefined,
    mobile: String(data.mobile).trim(),
    emailId,
    password: hash,
    salt,
    role,
  });
  return user.toJSON();
};

/** Validate credentials and return the user details + JWT access token. */
const loginUser = async ({ emailId, password }) => {
  validateLogin({ emailId, password });
  const user = await User.findOne({ emailId: emailId.trim().toLowerCase() });
  if (!user || !(await comparePasswords(String(password), user.password))) {
    throw new UnauthorizedException('Invalid email or password');
  }
  return {
    id: user._id.toString(),
    firstName: user.firstName,
    lastName: user.lastName,
    emailAddress: user.emailId,
    mobilePhoneNumber: user.mobile,
    role: user.role,
    accessToken: createToken(user),
  };
};

const logoutUser = (token) => {
  revokeToken(token);
  return { message: 'Logged out successfully' };
};

const getAllUsers = async () => {
  const users = await User.find().sort({ createDate: -1 });
  return users.map((u) => u.toJSON());
};

const getUserById = async (id) => {
  validateObjectId(id, 'userId');
  const user = await User.findById(id);
  if (!user) throw new ResourceNotFoundException(`User with id ${id} not found`);
  return user.toJSON();
};

const getUserByEmail = async (emailId) => {
  const user = await User.findOne({ emailId: String(emailId || '').trim().toLowerCase() });
  if (!user) throw new ResourceNotFoundException(`User with email ${emailId} not found`);
  return user.toJSON();
};

/** Update profile fields (not email/password/role). */
const updateUser = async (id, data) => {
  validateObjectId(id, 'userId');
  const allowed = ['firstName', 'lastName', 'mobile', 'dob'];
  const update = {};
  allowed.forEach((key) => {
    if (data[key] !== undefined) update[key] = key === 'dob' ? parseDate(data[key]) : data[key];
  });
  const user = await User.findByIdAndUpdate(id, update, { new: true, runValidators: true });
  if (!user) throw new ResourceNotFoundException(`User with id ${id} not found`);
  return user.toJSON();
};

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  getAllUsers,
  getUserById,
  getUserByEmail,
  updateUser,
};
