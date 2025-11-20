const Activity = require('../models/Activity');
const UserActivityHistory = require('../models/UserActivityHistory');

exports.getSmartRecommendations = async (req, res) => {
  try {
    const user = req.user;

    // If user has no interests, skip this part
    const interestTags = user.interests || [];

    // Fetch user activity history
    const history = await UserActivityHistory.find({ userId: user._id });

    // Extract tags user engaged with or liked
    let behaviorTags = [];

    history.forEach(h => {
      if (h.likedTags && h.likedTags.length > 0) {
        behaviorTags.push(...h.likedTags);
      }
    });

    // Create dynamic weight scores
    const tagScores = {};

    // Add interest tags weight
    interestTags.forEach(tag => {
      tagScores[tag] = (tagScores[tag] || 0) + 2; 
    });

    // Add behavior history weight
    behaviorTags.forEach(tag => {
      tagScores[tag] = (tagScores[tag] || 0) + 3;
    });

    // Collect final top tags
    const finalTags = Object.keys(tagScores);

    // If still no tags, return empty
    if (finalTags.length === 0) {
      return res.json([]);
    }

    // Fetch upcoming, non-private activities based on these tags
    const recommended = await Activity.find({
      status: 'upcoming',
      isPrivate: false,
      tag: { $in: finalTags },
      creator: { $ne: user._id }
    })
      .populate("creator", "name profilePictureUrl")
      .sort({ createdAt: -1 });

    res.json(recommended);

  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};
