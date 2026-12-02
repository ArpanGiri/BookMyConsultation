/**
 * Address controller - manage the logged-in user's addresses.
 * An admin may pass ?userId=<id> (GET) or "userId" in the body (POST) to
 * manage another user's addresses.
 */
const asyncHandler = require('../utils/asyncHandler');
const addressService = require('../services/addressService');

const resolveUserId = (req, candidate) =>
  req.user.role === 'ADMIN' && candidate ? String(candidate) : req.user.id;

// GET /api/v1/addresses
const getAllAddresses = asyncHandler(async (req, res) => {
  const userId = resolveUserId(req, req.query.userId);
  res.status(200).json(await addressService.fetchAddresses(userId));
});

// POST /api/v1/addresses
const addAddress = asyncHandler(async (req, res) => {
  const body = req.body || {};
  const userId = resolveUserId(req, body.userId);
  const address = await addressService.createAddress(userId, body);
  res.status(201).json(address);
});

// PUT /api/v1/addresses/:id
const updateAddress = asyncHandler(async (req, res) => {
  res.status(200).json(await addressService.updateAddress(req.params.id, req.body || {}, req.user));
});

// DELETE /api/v1/addresses/:id
const deleteAddress = asyncHandler(async (req, res) => {
  res.status(200).json(await addressService.deleteAddress(req.params.id, req.user));
});

module.exports = { getAllAddresses, addAddress, updateAddress, deleteAddress };
