// const express = require('express');

// const router = express.Router();

// const { submitSwipe } = require('../controllers/swipeController');

// const { protect } = require('../middleware/authMiddleware');



// // All swipe actions go through this single endpoint

// router.post('/', protect, submitSwipe);



// module.exports = router;

const express = require('express');
const router = express.Router();

const { submitSwipe, shouldSwipe } = require('../controllers/swipeController');
const { protect } = require('../middleware/authMiddleware');

// Check if user is allowed to swipe
router.get('/:activityId/shouldSwipe', protect, shouldSwipe);

// Submit swipe
router.post('/', protect, submitSwipe);

module.exports = router;
