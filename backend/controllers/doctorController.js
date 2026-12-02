/**
 * Doctor controller - list/filter doctors, view details and time slots, and
 * (admin only) add, update or delete doctors. All DB access goes through
 * doctorService.
 */
const asyncHandler = require('../utils/asyncHandler');
const doctorService = require('../services/doctorService');

// GET /api/v1/doctors?speciality=DENTIST
const getDoctors = asyncHandler(async (req, res) => {
  const specialization = req.query.specialization || req.query.speciality;
  res.status(200).json(await doctorService.getDoctors({ specialization }));
});

// GET /api/v1/doctors/speciality
const getSpecialities = (req, res) => {
  res.status(200).json(doctorService.getSpecialities());
};

// GET /api/v1/doctors/:id
const getDoctorById = asyncHandler(async (req, res) => {
  res.status(200).json(await doctorService.getDoctorDetails(req.params.id));
});

// GET /api/v1/doctors/:id/timeSlots?date=YYYY-MM-DD
const getTimeSlots = asyncHandler(async (req, res) => {
  res.status(200).json(await doctorService.getAvailableTimeSlots(req.params.id, req.query.date));
});

// POST /api/v1/doctors  (admin)
const addDoctor = asyncHandler(async (req, res) => {
  const doctor = await doctorService.registerDoctor(req.body || {});
  res.status(201).json(doctor);
});

// PUT /api/v1/doctors/:id  (admin)
const updateDoctor = asyncHandler(async (req, res) => {
  res.status(200).json(await doctorService.updateDoctor(req.params.id, req.body || {}));
});

// DELETE /api/v1/doctors/:id  (admin)
const deleteDoctor = asyncHandler(async (req, res) => {
  res.status(200).json(await doctorService.deleteDoctor(req.params.id));
});

module.exports = {
  getDoctors,
  getSpecialities,
  getDoctorById,
  getTimeSlots,
  addDoctor,
  updateDoctor,
  deleteDoctor,
};
