/**
 * Rating controller - submit a rating for an appointment and fetch ratings.
 * The rating value (1-5) is validated in ratingService.
 */
const asyncHandler = require('../utils/asyncHandler');
const ratingService = require('../services/ratingService');

// POST /api/v1/ratings
const addRating = asyncHandler(async (req, res) => {
  const rating = await ratingService.submitRating(req.body || {}, req.user);
  res.status(201).json(rating);
});

// GET /api/v1/ratings/doctor/:doctorId
const getRatings = asyncHandler(async (req, res) => {
  res.status(200).json(await ratingService.getRatingsForDoctor(req.params.doctorId));
});

// GET /api/v1/ratings/me
const getMyRatings = asyncHandler(async (req, res) => {
  res.status(200).json(await ratingService.getRatingsByUser(req.user.id));
});

module.exports = { addRating, getRatings, getMyRatings };
