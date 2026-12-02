/**
 * Seeds the database with an admin user and sample doctors.
 *
 *   npm run seed            -> inserts data only where collections are empty
 *   npm run seed -- --reset -> wipes ALL collections first, then inserts
 *
 * Also used by server.js on start-up when AUTO_SEED=true.
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const logger = require('../config/logger');
const User = require('../models/userModel');
const Doctor = require('../models/doctorModel');
const Appointment = require('../models/appointmentModel');
const Rating = require('../models/ratingModel');
const Address = require('../models/addressModel');
const { hashPassword } = require('../utils/hashUtil');

const SAMPLE_DOCTORS = [
  ['Aarav', 'Mehta', 'CARDIOLOGIST', 18, '1978-03-14', 'Mumbai', 'Maharashtra', '400001'],
  ['Priya', 'Nair', 'CARDIOLOGIST', 12, '1984-07-22', 'Kochi', 'Kerala', '682001'],
  ['Rohan', 'Kapoor', 'GENERAL_PHYSICIAN', 9, '1987-11-02', 'Delhi', 'Delhi', '110001'],
  ['Sneha', 'Iyer', 'GENERAL_PHYSICIAN', 6, '1990-01-19', 'Chennai', 'Tamil Nadu', '600001'],
  ['Vikram', 'Singh', 'DENTIST', 14, '1982-05-30', 'Jaipur', 'Rajasthan', '302001'],
  ['Ananya', 'Das', 'DENTIST', 7, '1989-09-09', 'Kolkata', 'West Bengal', '700001'],
  ['Kabir', 'Reddy', 'PULMONOLOGIST', 16, '1980-12-12', 'Hyderabad', 'Telangana', '500001'],
  ['Meera', 'Joshi', 'PULMONOLOGIST', 10, '1985-04-04', 'Pune', 'Maharashtra', '411001'],
  ['Arjun', 'Malhotra', 'ENT', 11, '1983-08-17', 'Chandigarh', 'Punjab', '160001'],
  ['Ishita', 'Banerjee', 'ENT', 5, '1991-06-25', 'Bhubaneswar', 'Odisha', '751001'],
  ['Nikhil', 'Verma', 'GASTRO', 20, '1975-02-08', 'Lucknow', 'Uttar Pradesh', '226001'],
  ['Kavya', 'Rao', 'GASTRO', 8, '1988-10-28', 'Bengaluru', 'Karnataka', '560001'],
];

const buildDoctors = () =>
  SAMPLE_DOCTORS.map(([firstName, lastName, specialization, totalYearsOfExp, dob, city, state, pincode], i) => ({
    firstName,
    lastName,
    name: `${firstName} ${lastName}`,
    specialization,
    totalYearsOfExp,
    dob: new Date(dob),
    mobile: `98${String(10000000 + i * 1234567).slice(0, 8)}`,
    emailId: `${firstName}.${lastName}@bookmyconsultation.com`.toLowerCase(),
    address: { addressLine1: `${10 + i} Health Avenue`, city, state, pincode },
    ratings: 0,
    totalRatings: 0,
    availability: true,
  }));

const seedDatabase = async ({ onlyIfEmpty = true, reset = false } = {}) => {
  if (reset) {
    await Promise.all([
      User.deleteMany({}),
      Doctor.deleteMany({}),
      Appointment.deleteMany({}),
      Rating.deleteMany({}),
      Address.deleteMany({}),
    ]);
    logger.info('Seed: all collections cleared');
  }

  // Admin user
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@bookmyconsultation.com').toLowerCase();
  const adminExists = await User.exists({ emailId: adminEmail });
  if (!adminExists) {
    const { hash, salt } = await hashPassword(process.env.ADMIN_PASSWORD || 'Admin@123');
    await User.create({
      firstName: 'Admin',
      lastName: 'User',
      mobile: '9999999999',
      emailId: adminEmail,
      password: hash,
      salt,
      role: 'ADMIN',
    });
    logger.info(`Seed: admin user created (${adminEmail})`);
  }

  // Doctors
  const doctorCount = await Doctor.countDocuments();
  if (!onlyIfEmpty || doctorCount === 0) {
    await Doctor.insertMany(buildDoctors());
    logger.info(`Seed: ${SAMPLE_DOCTORS.length} doctors inserted`);
  }
};

// Run directly: `node scripts/seed.js [--reset]`
if (require.main === module) {
  dotenv.config();
  const connectDB = require('../config/db');
  (async () => {
    await connectDB();
    const reset = process.argv.includes('--reset');
    await seedDatabase({ onlyIfEmpty: !reset, reset });
    await mongoose.disconnect();
    logger.info('Seed finished');
  })().catch((error) => {
    logger.error(`Seed failed: ${error.message}`);
    process.exit(1);
  });
}

module.exports = { seedDatabase };
