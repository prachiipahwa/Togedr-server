const express = require('express');
const router = express.Router();

const { getSmartRecommendations } = require('../controllers/recommendationController');
const { protect } = require('../middleware/authMiddleware');

// Smart recommendation system
router.get('/smart', protect, getSmartRecommendations);

module.exports = router;
