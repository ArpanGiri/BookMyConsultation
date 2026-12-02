/**
 * Appointment business logic: book, fetch, list and cancel appointments.
 * Booking validates the input (InvalidInputException) and makes sure the
 * requested slot is free for both doctor and patient (SlotUnavailableException).
 */
const Appointment = require('../models/appointmentModel');
const Doctor = require('../models/doctorModel');
const User = require('../models/userModel');
const {
  TIME_SLOTS,
  validateAppointment,
  validateObjectId,
  formatDate,
  startOfToday,
} = require('../utils/validationUtil');
const {
  SlotUnavailableException,
  ResourceNotFoundException,
  ForbiddenException,
  InvalidInputException,
} = require('../exceptions');

const SLOT_UNAVAILABLE_MESSAGE = 'Either the slot is already booked or not available';

/** Shape returned to clients (adds a plain YYYY-MM-DD date and appointmentId). */
const toResponse = (appointment) => {
  const json = appointment.toJSON();
  return {
    ...json,
    appointmentId: json.id,
    doctorId: String(json.doctorId),
    userId: String(json.userId),
    appointmentDate: formatDate(appointment.appointmentDate),
  };
};

/**
 * Book an appointment for the logged-in user.
 * @param {object} data { doctorId, appointmentDate, timeSlot, symptoms, priorMedicalHistory }
 * @param {object} currentUser req.user ({ id, role })
 */
const bookAppointment = async (data, currentUser) => {
  // 1. validate structure/content of the request
  const appointmentDate = validateAppointment(data);

  // a normal user can only book for themselves
  const userId = data.userId || currentUser.id;
  if (currentUser.role !== 'ADMIN' && userId !== currentUser.id) {
    throw new ForbiddenException('You can only book appointments for yourself');
  }
  validateObjectId(userId, 'userId');

  // 2. doctor and user must exist and the doctor must be available
  const [doctor, user] = await Promise.all([Doctor.findById(data.doctorId), User.findById(userId)]);
  if (!doctor) throw new ResourceNotFoundException(`Doctor with id ${data.doctorId} not found`);
  if (!user) throw new ResourceNotFoundException(`User with id ${userId} not found`);
  if (!doctor.availability) throw new SlotUnavailableException(SLOT_UNAVAILABLE_MESSAGE);

  // 3. the slot must not have started already (for bookings made today)
  const now = new Date();
  const slotStartHour = 9 + TIME_SLOTS.indexOf(data.timeSlot);
  const isToday = appointmentDate.getTime() === startOfToday().getTime();
  if (isToday && slotStartHour <= now.getHours()) {
    throw new SlotUnavailableException(SLOT_UNAVAILABLE_MESSAGE);
  }

  // 4. no overlapping appointment for the doctor OR for the patient
  const conflict = await Appointment.findOne({
    appointmentDate,
    timeSlot: data.timeSlot,
    status: { $ne: 'CANCELLED' },
    $or: [{ doctorId: doctor._id }, { userId: user._id }],
  });
  if (conflict) throw new SlotUnavailableException(SLOT_UNAVAILABLE_MESSAGE);

  // 5. save
  const appointment = await Appointment.create({
    doctorId: doctor._id,
    doctorName: doctor.name,
    userId: user._id,
    userName: `${user.firstName} ${user.lastName}`,
    userEmailId: user.emailId,
    appointmentDate,
    timeSlot: data.timeSlot,
    symptoms: data.symptoms || '',
    priorMedicalHistory: data.priorMedicalHistory || '',
  });
  return toResponse(appointment);
};

const getAppointmentById = async (id, currentUser) => {
  validateObjectId(id, 'appointmentId');
  const appointment = await Appointment.findById(id);
  if (!appointment) throw new ResourceNotFoundException(`Appointment with id ${id} not found`);
  if (currentUser && currentUser.role !== 'ADMIN' && String(appointment.userId) !== currentUser.id) {
    throw new ForbiddenException('You can only view your own appointments');
  }
  return toResponse(appointment);
};

/** All appointments of a user, newest first. */
const getAppointmentsForUser = async (userId) => {
  validateObjectId(userId, 'userId');
  const appointments = await Appointment.find({ userId }).sort({ appointmentDate: -1, createdDate: -1 });
  return appointments.map(toResponse);
};

/** Admin: every appointment (optionally filtered by doctor). */
const getAllAppointments = async ({ doctorId } = {}) => {
  const filter = {};
  if (doctorId) {
    validateObjectId(doctorId, 'doctorId');
    filter.doctorId = doctorId;
  }
  const appointments = await Appointment.find(filter).sort({ appointmentDate: -1 });
  return appointments.map(toResponse);
};

const cancelAppointment = async (id, currentUser) => {
  validateObjectId(id, 'appointmentId');
  const appointment = await Appointment.findById(id);
  if (!appointment) throw new ResourceNotFoundException(`Appointment with id ${id} not found`);
  if (currentUser.role !== 'ADMIN' && String(appointment.userId) !== currentUser.id) {
    throw new ForbiddenException('You can only cancel your own appointments');
  }
  if (appointment.status === 'CANCELLED') {
    throw new InvalidInputException('Appointment is already cancelled');
  }
  appointment.status = 'CANCELLED';
  await appointment.save();
  return toResponse(appointment);
};

module.exports = {
  bookAppointment,
  getAppointmentById,
  getAppointmentsForUser,
  getAllAppointments,
  cancelAppointment,
};
