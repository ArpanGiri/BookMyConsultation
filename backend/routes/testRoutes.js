const express = require('express');

const router = express.Router();

// GET /api/test - simple health check
router.get('/test', (req, res) => {
  res.status(200).json({ message: 'BookMyConsultation API is running!' });
});

module.exports = router;
