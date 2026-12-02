/**
 * Appointment controller - book, view, list and cancel appointments.
 * Input validation and slot checks happen in appointmentService, which throws
 * InvalidInputException / SlotUnavailableException handled by errorHandler.
 */
const asyncHandler = require('../utils/asyncHandler');
const appointmentService = require('../services/appointmentService');

// POST /api/v1/appointments
const bookAppointment = asyncHandler(async (req, res) => {
  const appointment = await appointmentService.bookAppointment(req.body || {}, req.user);
  res.status(201).json(appointment);
});

// GET /api/v1/appointments  -> current user's appointments (admin: all, optional ?doctorId)
const getAppointments = asyncHandler(async (req, res) => {
  if (req.user.role === 'ADMIN') {
    return res.status(200).json(await appointmentService.getAllAppointments({ doctorId: req.query.doctorId }));
  }
  return res.status(200).json(await appointmentService.getAppointmentsForUser(req.user.id));
});

// GET /api/v1/appointments/:id
const getAppointmentById = asyncHandler(async (req, res) => {
  res.status(200).json(await appointmentService.getAppointmentById(req.params.id, req.user));
});

// PUT /api/v1/appointments/:id/cancel
const cancelAppointment = asyncHandler(async (req, res) => {
  res.status(200).json(await appointmentService.cancelAppointment(req.params.id, req.user));
});

module.exports = { bookAppointment, getAppointments, getAppointmentById, cancelAppointment };
