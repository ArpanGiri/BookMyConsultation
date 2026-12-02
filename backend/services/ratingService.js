/**
 * Rating business logic: submit a rating for an appointment and keep the
 * doctor's average rating up to date.
 */
const Rating = require('../models/ratingModel');
const Doctor = require('../models/doctorModel');
const Appointment = require('../models/appointmentModel');
const { validateRating, validateObjectId } = require('../utils/validationUtil');
const {
  ResourceNotFoundException,
  ResourceAlreadyExistsException,
  ForbiddenException,
  InvalidInputException,
} = require('../exceptions');

/**
 * Submit a rating (1-5) for one of the user's appointments.
 * Saves the rating and recalculates the doctor's average rating.
 */
const submitRating = async (data, currentUser) => {
  validateRating(data);

  const appointment = await Appointment.findById(data.appointmentId);
  if (!appointment) throw new ResourceNotFoundException(`Appointment with id ${data.appointmentId} not found`);
  if (currentUser.role !== 'ADMIN' && String(appointment.userId) !== currentUser.id) {
    throw new ForbiddenException('You can only rate your own appointments');
  }
  if (appointment.status === 'CANCELLED') {
    throw new InvalidInputException('A cancelled appointment cannot be rated');
  }
  if (data.doctorId && String(data.doctorId) !== String(appointment.doctorId)) {
    throw new InvalidInputException('doctorId does not match the appointment');
  }

  const alreadyRated = await Rating.exists({ appointmentId: appointment._id });
  if (alreadyRated) throw new ResourceAlreadyExistsException('This appointment has already been rated');

  const rating = await Rating.create({
    appointmentId: appointment._id,
    doctorId: appointment.doctorId,
    userId: appointment.userId,
    rating: Number(data.rating),
    comments: data.comments || '',
  });

  const doctor = await Doctor.recalculateRating(appointment.doctorId);
  return {
    ...rating.toJSON(),
    doctorAverageRating: doctor ? doctor.ratings : null,
  };
};

const getRatingsForDoctor = async (doctorId) => {
  validateObjectId(doctorId, 'doctorId');
  const exists = await Doctor.exists({ _id: doctorId });
  if (!exists) throw new ResourceNotFoundException(`Doctor with id ${doctorId} not found`);
  const ratings = await Rating.find({ doctorId }).sort({ createdDate: -1 });
  return ratings.map((r) => r.toJSON());
};

const getRatingsByUser = async (userId) => {
  validateObjectId(userId, 'userId');
  const ratings = await Rating.find({ userId }).sort({ createdDate: -1 });
  return ratings.map((r) => r.toJSON());
};

module.exports = { submitRating, getRatingsForDoctor, getRatingsByUser };
