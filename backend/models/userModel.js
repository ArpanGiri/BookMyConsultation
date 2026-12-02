/**
 * User collection - patients and admins.
 * users(id, firstName, lastName, dob, mobile, emailId, password, salt, role, createDate)
 */
const mongoose = require('mongoose');
const { EMAIL_REGEX, MOBILE_REGEX } = require('../utils/validationUtil');
const { toJSONOptions } = require('../utils/schemaUtil');

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: [true, 'firstName is required'], trim: true },
    lastName: { type: String, required: [true, 'lastName is required'], trim: true },
    dob: { type: Date },
    mobile: {
      type: String,
      required: [true, 'mobile is required'],
      trim: true,
      match: [MOBILE_REGEX, 'Enter valid mobile number'],
    },
    emailId: {
      type: String,
      required: [true, 'emailId is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [EMAIL_REGEX, 'Enter valid Email'],
    },
    password: { type: String, required: [true, 'password is required'] },
    salt: { type: String, required: true },
    role: { type: String, enum: ['USER', 'ADMIN'], default: 'USER' },
    createDate: { type: Date, default: Date.now },
  },
  { toJSON: toJSONOptions, toObject: toJSONOptions }
);

module.exports = mongoose.model('User', userSchema);
