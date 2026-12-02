/**
 * Doctor business logic: register / update doctors, list & filter by
 * speciality (sorted by rating) and compute available time slots.
 */
const Doctor = require('../models/doctorModel');
const Appointment = require('../models/appointmentModel');
const {
  SPECIALITIES,
  TIME_SLOTS,
  validateDoctor,
  validateObjectId,
  parseDate,
  startOfDay,
  formatDate,
} = require('../utils/validationUtil');
const { InvalidInputException, ResourceNotFoundException } = require('../exceptions');

const pickDoctorFields = (data) => {
  const fields = [
    'firstName',
    'lastName',
    'specialization',
    'totalYearsOfExp',
    'mobile',
    'emailId',
    'address',
    'availability',
  ];
  const result = {};
  fields.forEach((f) => {
    if (data[f] !== undefined) result[f] = data[f];
  });
  if (data.dob !== undefined) result.dob = parseDate(data.dob);
  // accept "speciality" as an alias used by the UI
  if (!result.specialization && data.speciality) result.specialization = data.speciality;
  return result;
};

/** Register a new doctor. Speciality defaults to GENERAL_PHYSICIAN. */
const registerDoctor = async (data) => {
  const payload = pickDoctorFields(data);
  if (!payload.specialization) payload.specialization = 'GENERAL_PHYSICIAN';
  validateDoctor(payload);
  const doctor = await Doctor.create(payload);
  return doctor.toJSON();
};

/** List doctors, optionally filtered by speciality, highest rated first. */
const getDoctors = async ({ specialization } = {}) => {
  const filter = {};
  if (specialization) {
    const value = String(specialization).toUpperCase();
    if (!SPECIALITIES.includes(value)) {
      throw new InvalidInputException(`specialization must be one of: ${SPECIALITIES.join(', ')}`);
    }
    filter.specialization = value;
  }
  const doctors = await Doctor.find(filter).sort({ ratings: -1, firstName: 1 });
  return doctors.map((d) => d.toJSON());
};

const getDoctorById = async (id) => {
  validateObjectId(id, 'doctorId');
  const doctor = await Doctor.findById(id);
  if (!doctor) throw new ResourceNotFoundException(`Doctor with id ${id} not found`);
  return doctor;
};

const getDoctorDetails = async (id) => (await getDoctorById(id)).toJSON();

const updateDoctor = async (id, data) => {
  const doctor = await getDoctorById(id);
  const payload = pickDoctorFields(data);
  validateDoctor(payload, { partial: true });
  Object.assign(doctor, payload);
  await doctor.save(); // triggers the pre-save hook that refreshes "name"
  return doctor.toJSON();
};

const deleteDoctor = async (id) => {
  const doctor = await getDoctorById(id);
  await doctor.deleteOne();
  return { message: `Doctor ${doctor.name} deleted` };
};

const getSpecialities = () => [...SPECIALITIES];

/**
 * Time slots of a doctor that are still free on the given date.
 * Already booked (non-cancelled) slots and - for today - slots that have
 * already started are removed.
 */
const getAvailableTimeSlots = async (doctorId, dateInput) => {
  const doctor = await getDoctorById(doctorId);
  const date = dateInput ? parseDate(dateInput) : new Date();
  if (!date) throw new InvalidInputException('date must be a valid date (YYYY-MM-DD)');
  const day = startOfDay(date);

  if (!doctor.availability) {
    return { doctorId, availableDate: formatDate(day), timeSlot: [] };
  }

  const booked = await Appointment.find({
    doctorId,
    appointmentDate: day,
    status: { $ne: 'CANCELLED' },
  }).select('timeSlot');
  const bookedSlots = new Set(booked.map((a) => a.timeSlot));

  const now = new Date();
  const isToday = startOfDay(now).getTime() === day.getTime();
  const timeSlot = TIME_SLOTS.filter((slot, index) => {
    if (bookedSlots.has(slot)) return false;
    if (isToday && 9 + index <= now.getHours()) return false; // slot already started
    return true;
  });

  return { doctorId, availableDate: formatDate(day), timeSlot };
};

module.exports = {
  registerDoctor,
  getDoctors,
  getDoctorById,
  getDoctorDetails,
  updateDoctor,
  deleteDoctor,
  getSpecialities,
  getAvailableTimeSlots,
};
