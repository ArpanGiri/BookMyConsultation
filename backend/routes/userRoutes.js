/**
 * User routes (mounted at /api/v1/users)
 *   POST /register            - public registration
 *   GET  /profile             - logged-in user's profile
 *   GET  /                    - admin: all users
 *   GET  /:id                 - same user or admin
 *   PUT  /:id                 - same user or admin
 *   GET  /:id/appointments    - same user or admin
 */
const express = require('express');
const userController = require('../controllers/userController');
const { authenticate, authorizeAdmin, authorizeSelfOrAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', userController.registerUser);
router.get('/profile', authenticate, userController.getUserProfile);
router.get('/', authenticate, authorizeAdmin, userController.getAllUsers);
router.get('/:id', authenticate, authorizeSelfOrAdmin('id'), userController.getUserById);
router.put('/:id', authenticate, authorizeSelfOrAdmin('id'), userController.updateUser);
router.get('/:id/appointments', authenticate, authorizeSelfOrAdmin('id'), userController.getUserAppointments);

module.exports = router;
