/**
 * Doctor collection - medical specialists added by the admin.
 * doctors(id, firstName, lastName, name, specialization, dob, totalYearsOfExp,
 *         mobile, emailId, address{addressLine1, addressLine2, city, state, pincode},
 *         ratings, totalRatings, availability, createDate)
 */
const mongoose = require('mongoose');
const { SPECIALITIES, EMAIL_REGEX, MOBILE_REGEX, PINCODE_REGEX } = require('../utils/validationUtil');
const { toJSONOptions } = require('../utils/schemaUtil');

const doctorAddressSchema = new mongoose.Schema(
  {
    addressLine1: { type: String, trim: true },
    addressLine2: { type: String, trim: true },
    city: { type: String, trim: true },
    state: { type: String, trim: true },
    pincode: { type: String, trim: true, match: [PINCODE_REGEX, 'pincode must contain exactly 6 digits'] },
  },
  { _id: false }
);

const doctorSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: [true, 'firstName is required'], trim: true },
    lastName: { type: String, required: [true, 'lastName is required'], trim: true },
    name: { type: String, trim: true },
    specialization: {
      type: String,
      enum: { values: SPECIALITIES, message: 'Invalid specialization {VALUE}' },
      default: 'GENERAL_PHYSICIAN',
    },
    dob: { type: Date },
    totalYearsOfExp: { type: Number, min: 0, default: 0 },
    mobile: { type: String, trim: true, match: [MOBILE_REGEX, 'Enter valid mobile number'] },
    emailId: { type: String, trim: true, lowercase: true, match: [EMAIL_REGEX, 'Enter valid Email'] },
    address: { type: doctorAddressSchema, default: () => ({}) },
    // Average rating (0 - 5) and how many ratings it is based on
    ratings: { type: Number, min: 0, max: 5, default: 0 },
    totalRatings: { type: Number, min: 0, default: 0 },
    availability: { type: Boolean, default: true },
    createDate: { type: Date, default: Date.now },
  },
  { toJSON: toJSONOptions, toObject: toJSONOptions }
);

// Keep the full name in sync and default the speciality before every save
doctorSchema.pre('save', function setDerivedFields(next) {
  this.name = `${this.firstName} ${this.lastName}`.trim();
  if (!this.specialization) this.specialization = 'GENERAL_PHYSICIAN';
  next();
});

/**
 * Recalculates the average rating of a doctor from the ratings collection and
 * stores it on the doctor document.
 */
doctorSchema.statics.recalculateRating = async function recalculateRating(doctorId) {
  const Rating = mongoose.model('Rating');
  const [stats] = await Rating.aggregate([
    { $match: { doctorId: new mongoose.Types.ObjectId(String(doctorId)) } },
    { $group: { _id: '$doctorId', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  const ratings = stats ? Math.round(stats.avg * 10) / 10 : 0;
  const totalRatings = stats ? stats.count : 0;
  return this.findByIdAndUpdate(doctorId, { ratings, totalRatings }, { new: true });
};

doctorSchema.index({ specialization: 1, ratings: -1 });

module.exports = mongoose.model('Doctor', doctorSchema);
