/**
 * Address business logic: list, create, update and delete user addresses.
 */
const Address = require('../models/addressModel');
const { validateAddress, validateObjectId } = require('../utils/validationUtil');
const { ResourceNotFoundException, ForbiddenException } = require('../exceptions');

const ADDRESS_FIELDS = ['addressLine1', 'addressLine2', 'city', 'state', 'pincode'];

const pick = (data) =>
  ADDRESS_FIELDS.reduce((acc, key) => {
    if (data[key] !== undefined) acc[key] = typeof data[key] === 'string' ? data[key].trim() : data[key];
    return acc;
  }, {});

/** All addresses of a user. */
const fetchAddresses = async (userId) => {
  validateObjectId(userId, 'userId');
  const addresses = await Address.find({ userId }).sort({ createdDate: -1 });
  return addresses.map((a) => a.toJSON());
};

/** Create a new address for a user. */
const createAddress = async (userId, data) => {
  validateObjectId(userId, 'userId');
  const payload = pick(data);
  validateAddress(payload);
  const address = await Address.create({ ...payload, userId });
  return address.toJSON();
};

const findOwnedAddress = async (id, currentUser) => {
  validateObjectId(id, 'addressId');
  const address = await Address.findById(id);
  if (!address) throw new ResourceNotFoundException(`Address with id ${id} not found`);
  if (currentUser.role !== 'ADMIN' && String(address.userId) !== currentUser.id) {
    throw new ForbiddenException('You can only manage your own addresses');
  }
  return address;
};

const updateAddress = async (id, data, currentUser) => {
  const address = await findOwnedAddress(id, currentUser);
  const payload = pick(data);
  validateAddress(payload, { partial: true });
  Object.assign(address, payload);
  await address.save();
  return address.toJSON();
};

const deleteAddress = async (id, currentUser) => {
  const address = await findOwnedAddress(id, currentUser);
  await address.deleteOne();
  return { message: 'Address deleted successfully' };
};

module.exports = { fetchAddresses, createAddress, updateAddress, deleteAddress };
