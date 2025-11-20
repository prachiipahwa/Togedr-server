// const Swipe = require('../models/Swipe');

// const Activity = require('../models/Activity');

// const ChatRoom = require('../models/ChatRoom');



// // @desc    Submit a swipe decision and check for a match

// // @route   POST /api/swipes

// // @access  Private

// exports.submitSwipe = async (req, res) => {

//   const { activityId, swipedId, decision } = req.body;

//   const swiperId = req.user._id;



//   try {

//     // --- Validation Steps ---

//     const activity = await Activity.findById(activityId);

//     if (!activity) {

//       return res.status(404).json({ message: 'Activity not found' });

//     }

//     if (activity.status !== 'completed') {

//       return res.status(400).json({ message: 'Swiping is only allowed for completed activities' });

//     }

//     // Ensure both users were in the activity

//     if (!activity.members.includes(swiperId) || !activity.members.includes(swipedId)) {

//       return res.status(403).json({ message: 'Both users must be members of the activity' });

//     }



//     // --- Logic ---

//     // 1. Record the user's swipe

//     const swipe = await Swipe.create({

//       activityId,

//       swiperId,

//       swipedId,

//       decision,

//     });



//     // 2. If it was a 'yes', check if the other person also swiped 'yes'

//     if (decision === 'yes') {

//       const reverseSwipe = await Swipe.findOne({

//         activityId: activityId,

//         swiperId: swipedId,   // The other person

//         swipedId: swiperId,   // Swiping on you

//         decision: 'yes',

//       });



//       // 3. If the reverse swipe exists, IT'S A MATCH!

//       if (reverseSwipe) {

//         // Create a private chat room for the two matched users

//         const newChatRoom = await ChatRoom.create({

//           participants: [swiperId, swipedId],

//         });

//         return res.json({ match: true, chatRoomId: newChatRoom._id });

//       }

//     }



//     // If no match, just confirm the swipe was recorded

//     res.json({ match: false });



//   } catch (error) {

//     // Handle cases where a swipe already exists (due to unique index)

//     if (error.code === 11000) {

//       return res.status(400).json({ message: 'You have already swiped on this user for this activity' });

//     }

//     res.status(500).json({ message: 'Server Error', error: error.message });

//   }

// };
const Swipe = require('../models/Swipe');
const Activity = require('../models/Activity');
const ChatRoom = require('../models/ChatRoom');
const UserActivityHistory = require('../models/UserActivityHistory');

// ---------------------------------------
// ✔ New Endpoint: Check If User Can Swipe
// ---------------------------------------
exports.shouldSwipe = async (req, res) => {
  try {
    const { activityId } = req.params;
    const userId = req.user._id;

    const activity = await Activity.findById(activityId);
    if (!activity) {
      return res.status(404).json({ message: 'Activity not found' });
    }

    // 1) Activity must be completed
    if (activity.status !== 'completed') {
      return res.json({ allowed: false, reason: "Activity is not completed yet" });
    }

    // 2) User must be part of members
    if (!activity.members.includes(userId)) {
      return res.json({ allowed: false, reason: "You are not a participant of this activity" });
    }

    // 3) Count how many members exist (excluding self)
    const totalOthers = activity.members.filter(
      id => id.toString() !== userId.toString()
    ).length;

    // 4) Count how many swipes the user has made in this activity
    const swipeCount = await Swipe.countDocuments({
      activityId,
      swiperId: userId
    });

    if (swipeCount >= totalOthers) {
      return res.json({ allowed: false, reason: "You have swiped on all participants already" });
    }

    // If passed all checks
    res.json({ allowed: true });

  } catch (error) {
    res.status(500).json({ allowed: false, message: 'Server Error', error: error.message });
  }
};

// ----------------------------------------------------------
// ✔ Existing swipe logic (unchanged)
// ----------------------------------------------------------
exports.submitSwipe = async (req, res) => {
  const { activityId, swipedId, decision } = req.body;
  const swiperId = req.user._id;

  try {
    const activity = await Activity.findById(activityId);
    if (!activity) {
      return res.status(404).json({ message: 'Activity not found' });
    }

    if (activity.status !== 'completed') {
      return res.status(400).json({ message: 'Swiping is only allowed for completed activities' });
    }

    if (!activity.members.includes(swiperId) || !activity.members.includes(swipedId)) {
      return res.status(403).json({ message: 'Both users must be members of the activity' });
    }

    const swipe = await Swipe.create({
      activityId,
      swiperId,
      swipedId,
      decision,
    });
    // Track swipe count
await UserActivityHistory.updateOne(
  { userId: swiperId, activityId },
  { $inc: { swipesGiven: 1 } }
);

// Track liked tags for better recommendations
if (decision === 'yes') {
  const activityData = await Activity.findById(activityId).select('tag');
  await UserActivityHistory.updateOne(
    { userId: swiperId, activityId },
    { $addToSet: { likedTags: activityData.tag } }
  );
}

    // If "yes" → check for reverse "yes"
    if (decision === 'yes') {
      const reverseSwipe = await Swipe.findOne({
        activityId,
        swiperId: swipedId,
        swipedId: swiperId,
        decision: 'yes',
      });

      if (reverseSwipe) {
        const newChatRoom = await ChatRoom.create({
          participants: [swiperId, swipedId],
        });

        return res.json({ match: true, chatRoomId: newChatRoom._id });
      }
    }

    res.json({ match: false });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'You have already swiped on this user for this activity' });
    }
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};
