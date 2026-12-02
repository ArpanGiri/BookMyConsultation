/**
 * Reusable validation helpers.
 * Each "validate..." function throws an InvalidInputException describing the
 * first problem it finds, so services can simply call them before doing work.
 */
const mongoose = require('mongoose');
const { InvalidInputException } = require('../exceptions');

// ---------------------------------------------------------------- constants
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MOBILE_REGEX = /^[0-9]{10}$/;
const PINCODE_REGEX = /^[0-9]{6}$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const SPECIALITIES = [
  'CARDIOLOGIST',
  'GENERAL_PHYSICIAN',
  'DENTIST',
  'PULMONOLOGIST',
  'ENT',
  'GASTRO',
];

// Hourly slots offered by every doctor, e.g. "09AM-10AM" ... "08PM-09PM"
const formatHour = (h) => {
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(hour12).padStart(2, '0')}${suffix}`;
};
const TIME_SLOTS = Array.from({ length: 12 }, (_, i) => `${formatHour(9 + i)}-${formatHour(10 + i)}`);

// ------------------------------------------------------------ simple checks
const isNonEmptyString = (value) => typeof value === 'string' && value.trim().length > 0;
const isValidEmail = (email) => typeof email === 'string' && EMAIL_REGEX.test(email.trim());
const isValidMobile = (mobile) => MOBILE_REGEX.test(String(mobile || '').trim());
const isValidPincode = (pincode) => PINCODE_REGEX.test(String(pincode || '').trim());
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id) && String(id).length === 24;
const isValidTimeSlot = (slot) => TIME_SLOTS.includes(slot);

/** Parses "YYYY-MM-DD" (or any ISO date) into a Date at local midnight, or null */
const parseDate = (value) => {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  const str = String(value).trim();
  if (DATE_REGEX.test(str)) {
    const [y, m, d] = str.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    // reject impossible dates such as 2024-02-31
    if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null;
    return date;
  }
  const date = new Date(str);
  return Number.isNaN(date.getTime()) ? null : date;
};

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const startOfToday = () => startOfDay(new Date());

/** "YYYY-MM-DD" in local time */
const formatDate = (date) => {
  if (!date) return null;
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// ------------------------------------------------------- throwing validators
const validateRequiredFields = (data, fields) => {
  const missing = fields.filter((field) => {
    const value = data ? data[field] : undefined;
    return value === undefined || value === null || (typeof value === 'string' && value.trim() === '');
  });
  if (missing.length > 0) {
    throw new InvalidInputException(`Missing required field(s): ${missing.join(', ')}`);
  }
};

const validateObjectId = (id, label = 'id') => {
  if (!isValidObjectId(id)) {
    throw new InvalidInputException(`Invalid ${label}: ${id}`);
  }
};

const validateUserRegistration = (data) => {
  validateRequiredFields(data, ['firstName', 'lastName', 'emailId', 'password', 'mobile']);
  if (!isValidEmail(data.emailId)) throw new InvalidInputException('Enter valid Email');
  if (!isValidMobile(data.mobile)) throw new InvalidInputException('Enter valid mobile number');
  if (String(data.password).length < 4) {
    throw new InvalidInputException('Password must be at least 4 characters long');
  }
  if (data.dob) {
    const dob = parseDate(data.dob);
    if (!dob || dob >= startOfToday()) throw new InvalidInputException('Date of birth must be a valid past date');
  }
};

const validateLogin = (data) => {
  validateRequiredFields(data, ['emailId', 'password']);
  if (!isValidEmail(data.emailId)) throw new InvalidInputException('Enter valid Email');
};

const validateDoctor = (data, { partial = false } = {}) => {
  if (!partial) validateRequiredFields(data, ['firstName', 'lastName']);
  if (data.specialization && !SPECIALITIES.includes(data.specialization)) {
    throw new InvalidInputException(`specialization must be one of: ${SPECIALITIES.join(', ')}`);
  }
  if (data.emailId && !isValidEmail(data.emailId)) throw new InvalidInputException('Enter valid Email');
  if (data.mobile && !isValidMobile(data.mobile)) throw new InvalidInputException('Enter valid mobile number');
  if (data.totalYearsOfExp !== undefined) {
    const years = Number(data.totalYearsOfExp);
    if (!Number.isFinite(years) || years < 0) throw new InvalidInputException('totalYearsOfExp must be a positive number');
  }
  if (data.dob && !parseDate(data.dob)) throw new InvalidInputException('dob must be a valid date (YYYY-MM-DD)');
};

/**
 * Validates the structure and content of appointment details before booking.
 * Returns the parsed appointment date.
 */
const validateAppointment = (data) => {
  validateRequiredFields(data, ['doctorId', 'appointmentDate', 'timeSlot']);
  validateObjectId(data.doctorId, 'doctorId');
  const date = parseDate(data.appointmentDate);
  if (!date) throw new InvalidInputException('appointmentDate must be a valid date (YYYY-MM-DD)');
  if (startOfDay(date) < startOfToday()) {
    throw new InvalidInputException('appointmentDate cannot be in the past');
  }
  if (!isValidTimeSlot(data.timeSlot)) {
    throw new InvalidInputException(`timeSlot must be one of: ${TIME_SLOTS.join(', ')}`);
  }
  return startOfDay(date);
};

const validateRating = (data) => {
  validateRequiredFields(data, ['appointmentId', 'rating']);
  validateObjectId(data.appointmentId, 'appointmentId');
  const rating = Number(data.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new InvalidInputException('rating must be a whole number between 1 and 5');
  }
};

const validateAddress = (data, { partial = false } = {}) => {
  if (!partial) validateRequiredFields(data, ['addressLine1', 'city', 'state', 'pincode']);
  if (data.pincode !== undefined && !isValidPincode(data.pincode)) {
    throw new InvalidInputException('pincode must contain exactly 6 digits');
  }
};

module.exports = {
  SPECIALITIES,
  TIME_SLOTS,
  EMAIL_REGEX,
  MOBILE_REGEX,
  PINCODE_REGEX,
  isNonEmptyString,
  isValidEmail,
  isValidMobile,
  isValidPincode,
  isValidObjectId,
  isValidTimeSlot,
  parseDate,
  startOfDay,
  startOfToday,
  formatDate,
  validateRequiredFields,
  validateObjectId,
  validateUserRegistration,
  validateLogin,
  validateDoctor,
  validateAppointment,
  validateRating,
  validateAddress,
};
