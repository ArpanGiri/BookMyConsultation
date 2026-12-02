/**
 * Entry point of the BookMyConsultation API.
 * - Loads environment variables
 * - Connects to MongoDB
 * - Optionally seeds an admin user and sample doctors
 * - Starts the Express server
 */
const dotenv = require('dotenv');

// Load environment variables before anything else reads process.env
dotenv.config();

const app = require('./app');
const connectDB = require('./config/db');
const logger = require('./config/logger');
const { seedDatabase } = require('./scripts/seed');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  if (String(process.env.AUTO_SEED).toLowerCase() === 'true') {
    await seedDatabase({ onlyIfEmpty: true });
  }

  app.listen(PORT, () => {
    logger.info(`Server is running on http://localhost:${PORT}`);
    logger.info(`API base path: http://localhost:${PORT}/api/v1`);
  });
};

// Log anything that escapes the normal error handling and exit cleanly
process.on('unhandledRejection', (reason) => {
  logger.error(`Unhandled promise rejection: ${reason && reason.stack ? reason.stack : reason}`);
  process.exit(1);
});

startServer();
