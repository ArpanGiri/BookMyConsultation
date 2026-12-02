/**
 * Rating routes (mounted at /api/v1/ratings)
 *   POST /                    - logged in: rate one of my appointments
 *   GET  /me                  - logged in: ratings I have submitted
 *   GET  /doctor/:doctorId    - public: ratings of a doctor
 */
const express = require('express');
const ratingController = require('../controllers/ratingController');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', authenticate, ratingController.addRating);
router.get('/me', authenticate, ratingController.getMyRatings);
router.get('/doctor/:doctorId', ratingController.getRatings);

module.exports = router;
