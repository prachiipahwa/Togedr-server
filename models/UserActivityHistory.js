const mongoose = require('mongoose');

const UserActivityHistorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },

  activityId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Activity',
    required: true,
  },

  joinedAt: {
    type: Date,
    default: Date.now,
  },

  completed: {
    type: Boolean,
    default: false,
  },

  swipesGiven: {
    type: Number,
    default: 0,
  },

  likedTags: [
    {
      type: String,
    }
  ],

}, { timestamps: true });

// Optional: prevent duplicate history entries
UserActivityHistorySchema.index(
  { userId: 1, activityId: 1 },
  { unique: true }
);

module.exports = mongoose.model('UserActivityHistory', UserActivityHistorySchema);
