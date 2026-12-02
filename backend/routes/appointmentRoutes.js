/**
 * Appointment routes (mounted at /api/v1/appointments) - all require login
 *   POST /             - book an appointment
 *   GET  /             - my appointments (admin: all)
 *   GET  /:id          - appointment details
 *   PUT  /:id/cancel   - cancel an appointment
 */
const express = require('express');
const appointmentController = require('../controllers/appointmentController');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate);
router.post('/', appointmentController.bookAppointment);
router.get('/', appointmentController.getAppointments);
router.get('/:id', appointmentController.getAppointmentById);
router.put('/:id/cancel', appointmentController.cancelAppointment);

module.exports = router;
