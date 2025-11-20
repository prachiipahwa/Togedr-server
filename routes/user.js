// server/routes/user.js

const express = require('express');

const router = express.Router();

const { getUserProfile, updateUserProfile, getPublicUserProfile} = require('../controllers/userController');
const { getUserMatches, getUserTopTags } = require('../controllers/userController');

const { protect } = require('../middleware/authMiddleware');
const User = require('../models/User');   // <-- ADD THIS

router.get('/search', protect, async (req, res) => {
  try {
    const q = req.query.q;

    if (!q || q.trim() === "") {
      return res.json([]);
    }

    const users = await User.find({
      name: { $regex: q, $options: "i" }
    }).select("_id name profilePictureUrl");

    res.json(users);

  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
});
router.get('/matches', protect, getUserMatches);
router.get('/analytics/tags', protect, getUserTopTags);


router.route('/profile')

  .get(protect, getUserProfile)

  .put(protect, updateUserProfile);



router.route('/:id')

  .get(getPublicUserProfile);

 

module.exports = router; 