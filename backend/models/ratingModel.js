/**
 * Rating collection - one rating per appointment.
 * ratings(id, appointmentId, doctorId, userId, rating, comments, createdDate)
 */
const mongoose = require('mongoose');
const { toJSONOptions } = require('../utils/schemaUtil');

const ratingSchema = new mongoose.Schema(
  {
    appointmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
      required: [true, 'appointmentId is required'],
      unique: true,
    },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: [true, 'doctorId is required'] },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: [true, 'userId is required'] },
    rating: {
      type: Number,
      required: [true, 'rating is required'],
      min: [1, 'rating must be between 1 and 5'],
      max: [5, 'rating must be between 1 and 5'],
      validate: { validator: Number.isInteger, message: 'rating must be a whole number' },
    },
    comments: { type: String, trim: true, default: '' },
    createdDate: { type: Date, default: Date.now },
  },
  { toJSON: toJSONOptions, toObject: toJSONOptions }
);

ratingSchema.index({ doctorId: 1 });

module.exports = mongoose.model('Rating', ratingSchema);
