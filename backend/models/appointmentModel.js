/**
 * Appointment collection.
 * appointments(id, doctorId, doctorName, userId, userName, userEmailId,
 *              appointmentDate, timeSlot, status, symptoms, priorMedicalHistory, createdDate)
 */
const mongoose = require('mongoose');
const { TIME_SLOTS, startOfToday } = require('../utils/validationUtil');
const { toJSONOptions } = require('../utils/schemaUtil');

const APPOINTMENT_STATUS = ['CONFIRMED', 'CANCELLED', 'COMPLETED'];

const appointmentSchema = new mongoose.Schema(
  {
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: [true, 'doctorId is required'] },
    doctorName: { type: String, trim: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: [true, 'userId is required'] },
    userName: { type: String, trim: true },
    userEmailId: { type: String, trim: true, lowercase: true },
    appointmentDate: {
      type: Date,
      required: [true, 'appointmentDate is required'],
      validate: {
        // Only checked when the appointment is created: it must not be in the past
        validator(value) {
          return !this.isNew || value >= startOfToday();
        },
        message: 'appointmentDate must be today or a future date',
      },
    },
    timeSlot: {
      type: String,
      required: [true, 'timeSlot is required'],
      enum: { values: TIME_SLOTS, message: 'Invalid timeSlot {VALUE}' },
    },
    status: { type: String, enum: APPOINTMENT_STATUS, default: 'CONFIRMED' },
    symptoms: { type: String, trim: true, default: '' },
    priorMedicalHistory: { type: String, trim: true, default: '' },
    createdDate: { type: Date, default: Date.now },
  },
  { toJSON: toJSONOptions, toObject: toJSONOptions }
);

appointmentSchema.index({ doctorId: 1, appointmentDate: 1, timeSlot: 1 });
appointmentSchema.index({ userId: 1, appointmentDate: -1 });

module.exports = mongoose.model('Appointment', appointmentSchema);
module.exports.APPOINTMENT_STATUS = APPOINTMENT_STATUS;
