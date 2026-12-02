/**
 * Doctor routes (mounted at /api/v1/doctors)
 *   GET    /                  - public, optional ?speciality=DENTIST, sorted by rating
 *   GET    /speciality        - public, list of specialities
 *   GET    /:id               - public, doctor details
 *   GET    /:id/timeSlots     - public, ?date=YYYY-MM-DD, free slots
 *   POST   /                  - admin, add doctor
 *   PUT    /:id               - admin, update doctor
 *   DELETE /:id               - admin, delete doctor
 */
const express = require('express');
const doctorController = require('../controllers/doctorController');
const { authenticate, authorizeAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', doctorController.getDoctors);
router.get('/speciality', doctorController.getSpecialities);
router.get('/:id', doctorController.getDoctorById);
router.get('/:id/timeSlots', doctorController.getTimeSlots);
router.post('/', authenticate, authorizeAdmin, doctorController.addDoctor);
router.put('/:id', authenticate, authorizeAdmin, doctorController.updateDoctor);
router.delete('/:id', authenticate, authorizeAdmin, doctorController.deleteDoctor);

module.exports = router;
