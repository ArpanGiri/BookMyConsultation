/**
 * Address collection - addresses saved by a user.
 * addresses(id, userId, addressLine1, addressLine2, city, state, pincode, createdDate)
 */
const mongoose = require('mongoose');
const { PINCODE_REGEX } = require('../utils/validationUtil');
const { toJSONOptions } = require('../utils/schemaUtil');

const addressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'userId is required'],
      validate: {
        // userId must reference an existing user
        async validator(value) {
          const count = await mongoose.model('User').countDocuments({ _id: value });
          return count > 0;
        },
        message: 'userId does not reference a valid user',
      },
    },
    addressLine1: { type: String, required: [true, 'addressLine1 is required'], trim: true },
    addressLine2: { type: String, trim: true, default: '' },
    city: { type: String, required: [true, 'city is required'], trim: true },
    state: { type: String, required: [true, 'state is required'], trim: true },
    pincode: {
      type: String,
      required: [true, 'pincode is required'],
      trim: true,
      match: [PINCODE_REGEX, 'pincode must contain exactly 6 digits'],
    },
    createdDate: { type: Date, default: Date.now },
  },
  { toJSON: toJSONOptions, toObject: toJSONOptions }
);

addressSchema.index({ userId: 1 });

module.exports = mongoose.model('Address', addressSchema);
