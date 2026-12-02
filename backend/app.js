/**
 * Express application: registers global middleware, all API routes and the
 * centralised error handler. Exported separately from server.js so it can be
 * reused in tests.
 */
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');

const requestLogger = require('./middleware/requestLogger');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

const testRoutes = require('./routes/testRoutes');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const ratingRoutes = require('./routes/ratingRoutes');
const addressRoutes = require('./routes/addressRoutes');

const app = express();

// Global middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(requestLogger);

// Health-check route (GET /api/test)
app.use('/api', testRoutes);

// Versioned API routes - the React app calls these through "/api/v1/"
const API_BASE = '/api/v1';
app.use(`${API_BASE}/auth`, authRoutes);
app.use(`${API_BASE}/users`, userRoutes);
app.use(`${API_BASE}/doctors`, doctorRoutes);
app.use(`${API_BASE}/appointments`, appointmentRoutes);
app.use(`${API_BASE}/ratings`, ratingRoutes);
app.use(`${API_BASE}/addresses`, addressRoutes);

// Unknown routes -> 404 JSON, then the centralised error handler (must be last)
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
