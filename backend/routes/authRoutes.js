/**
 * Authentication routes (mounted at /api/v1/auth)
 *   POST /login   - public, returns user details + JWT accessToken
 *   POST /logout  - requires a valid token
 */
const express = require('express');
const userController = require('../controllers/userController');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/login', userController.loginUser);
router.post('/logout', authenticate, userController.logoutUser);

module.exports = router;
