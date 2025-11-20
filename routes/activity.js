const express = require('express');
const router = express.Router();

const {
  createActivity,
  getActivities,
  getActivityById,
  joinActivity,
  leaveActivity,
  completeActivity,
  cancelActivity,
  getAllActivities,
  getForYouActivities,
  updateActivity,
  deleteActivity,

  // NEW
  inviteUser,
  acceptInvite
} = require('../controllers/activityController');

const { protect } = require('../middleware/authMiddleware');

// Public + Create
router.route('/')
  .get(getActivities)
  .post(protect, createActivity);

// All activities
router.route('/all')
  .get(getAllActivities);

// For You recommendations
router.route('/foryou')
  .get(protect, getForYouActivities);

// Single activity
router.route('/:id')
  .get(getActivityById)
  .put(protect, updateActivity)
  .delete(protect, deleteActivity);

// Join / Leave
router.route('/:id/join').post(protect, joinActivity);
router.route('/:id/leave').post(protect, leaveActivity);

// Complete / Cancel
router.route('/:id/complete').put(protect, completeActivity);
router.route('/:id/cancel').put(protect, cancelActivity);

// -------------------------
// NEW PRIVATE FEATURES
// -------------------------
router.route('/:id/invite').post(protect, inviteUser);   // creator invites
router.route('/:id/accept').post(protect, acceptInvite); // invited user accepts

module.exports = router;
