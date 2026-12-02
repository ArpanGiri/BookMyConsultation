/**
 * MongoDB connection using Mongoose.
 * Reads MONGO_URI from the .env file, retries a few times on failure and logs
 * the connection status. Exits the process if the database cannot be reached.
 */
const mongoose = require('mongoose');
const logger = require('./logger');

const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 3000;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bookmyconsultation';

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt += 1) {
    try {
      await mongoose.connect(uri);
      logger.info(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
      return mongoose.connection;
    } catch (error) {
      logger.error(`MongoDB connection attempt ${attempt}/${MAX_RETRIES} failed: ${error.message}`);
      if (attempt === MAX_RETRIES) {
        logger.error('Could not connect to MongoDB. Check that MongoDB is running and MONGO_URI is correct.');
        process.exit(1);
      }
      await wait(RETRY_DELAY_MS);
    }
  }
  return null;
};

mongoose.connection.on('disconnected', () => logger.warn('MongoDB disconnected'));

module.exports = connectDB;
