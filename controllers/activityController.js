// const Activity = require('../models/Activity');

// const ChatRoom = require('../models/ChatRoom');



// // @desc    Create a new activity

// // @route   POST /api/activities

// // @access  Private

// exports.createActivity = async (req, res) => {

//   try {

//     const { title, description, tag, time, location, locationName, imageUrl } = req.body;

   

//     const newChatRoom = await ChatRoom.create({

//       participants: [req.user._id],

//     });



//     const activity = await Activity.create({

//       title, description, tag, time, location, locationName, imageUrl,

//       creator: req.user._id,

//       members: [req.user._id],

//       chatRoomID: newChatRoom._id,

//     });



//     newChatRoom.activityId = activity._id;

//     await newChatRoom.save();



//     res.status(201).json(activity);

//   } catch (error) {

//     res.status(500).json({ message: 'Server Error', error: error.message });

//   }

// };



// // @desc    Get all upcoming activities near a location

// // @route   GET /api/activities

// // @access  Public

// exports.getActivities = async (req, res) => {

//   try {

//     const { lng, lat } = req.query;

//     if (!lng || !lat) {

//       return res.status(400).json({ message: 'Please provide longitude and latitude' });

//     }

//     const activities = await Activity.find({

//       status: 'upcoming',

//       location: {

//         $near: {

//           $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },

//           $maxDistance: 10000

//         }

//       }

//     }).populate('creator', 'name profilePictureUrl');

//     res.json(activities);

//   } catch (error) {

//     res.status(500).json({ message: 'Server Error', error: error.message });

//   }

// };



// // @desc    Get ALL activities, regardless of location

// // @route   GET /api/activities/all

// // @access  Public

// exports.getAllActivities = async (req, res) => {

//   try {

//     const activities = await Activity.find({})

//       .sort({ createdAt: -1 })

//       .populate('creator', 'name profilePictureUrl')

//       .populate('members', 'name');

//     res.json(activities);

//   } catch (error) {

//     res.status(500).json({ message: 'Server Error', error: error.message });

//   }

// };



// // @desc    Get a single activity by its ID

// // @route   GET /api/activities/:id

// // @access  Public

// exports.getActivityById = async (req, res) => {

//   try {

//     const activity = await Activity.findById(req.params.id).populate('creator', 'name profilePictureUrl').populate('members', 'name profilePictureUrl');

//     if (!activity) {

//       return res.status(404).json({ message: 'Activity not found' });

//     }

//     res.json(activity);

//   } catch (error) {

//     res.status(500).json({ message: 'Server Error', error: error.message });

//   }

// };



// // @desc    Join an activity

// // @route   POST /api/activities/:id/join

// // @access  Private

// exports.joinActivity = async (req, res) => {

//   try {

//     const activity = await Activity.findById(req.params.id);

//     if (!activity) {

//       return res.status(404).json({ message: 'Activity not found' });

//     }

//     if (activity.members.includes(req.user._id)) {

//       return res.status(400).json({ message: 'Already a member' });

//     }

//     activity.members.push(req.user._id);

//     await ChatRoom.findByIdAndUpdate(activity.chatRoomID, {

//       $addToSet: { participants: req.user._id }

//     });

//     await activity.save();

//     res.json(activity);

//   } catch (error) {

//     res.status(500).json({ message: 'Server Error', error: error.message });

//   }

// };



// // @desc    Leave an activity

// // @route   POST /api/activities/:id/leave

// // @access  Private

// exports.leaveActivity = async (req, res) => {

//   try {

//     const activity = await Activity.findById(req.params.id);

//     if (!activity) {

//       return res.status(404).json({ message: 'Activity not found' });

//     }

//     activity.members = activity.members.filter(

//       (memberId) => memberId.toString() !== req.user._id.toString()

//     );

//     await ChatRoom.findByIdAndUpdate(activity.chatRoomID, {

//       $pull: { participants: req.user._id }

//     });

//     await activity.save();

//     res.json(activity);

//   } catch (error) {

//     res.status(500).json({ message: 'Server Error', error: error.message });

//   }

// };



// // @desc    Mark an activity as complete

// // @route   PUT /api/activities/:id/complete

// // @access  Private (Creator only)

// exports.completeActivity = async (req, res) => {

//   try {

//     const activity = await Activity.findById(req.params.id);

//     if (!activity) {

//       return res.status(404).json({ message: 'Activity not found' });

//     }

//     if (activity.creator.toString() !== req.user._id.toString()) {

//       return res.status(401).json({ message: 'User not authorized' });

//     }

//     activity.status = 'completed';

//     await activity.save();

//     res.json(activity);

//   } catch (error) {

//     res.status(500).json({ message: 'Server Error' });

//   }

// };



// // @desc    Cancel an activity

// // @route   PUT /api/activities/:id/cancel

// // @access  Private (Creator only)

// exports.cancelActivity = async (req, res) => {

//   try {

//     const activity = await Activity.findById(req.params.id);

//     if (!activity) {

//       return res.status(404).json({ message: 'Activity not found' });

//     }

//     if (activity.creator.toString() !== req.user._id.toString()) {

//       return res.status(401).json({ message: 'User not authorized' });

//     }

//     activity.status = 'cancelled';

//     await activity.save();

//     res.json(activity);

//   } catch (error) {

//     res.status(500).json({ message: 'Server Error' });

//   }

// };



// // @desc    Get recommended activities based on user interests

// // @route   GET /api/activities/foryou

// // @access  Private

// exports.getForYouActivities = async (req, res) => {

//   try {

//     const user = req.user;

//     if (!user.interests || user.interests.length === 0) {

//       return res.json([]);

//     }

//     const recommendedActivities = await Activity.find({

//       status: 'upcoming',

//       tag: { $in: user.interests },

//       creator: { $ne: user._id }

//     })

//     .sort({ createdAt: -1 })

//     .populate('creator', 'name profilePictureUrl');

//     res.json(recommendedActivities);

//   } catch (error) {

//     res.status(500).json({ message: 'Server Error', error: error.message });

//   }

// };



// // @desc    Update an activity

// // @route   PUT /api/activities/:id

// // @access  Private (Creator only)

// exports.updateActivity = async (req, res) => {

//   try {

//     const activity = await Activity.findById(req.params.id);



//     if (!activity) {

//       return res.status(404).json({ message: 'Activity not found' });

//     }



//     // Check if the user is the creator

//     if (activity.creator.toString() !== req.user.id) {

//       return res.status(401).json({ message: 'User not authorized' });

//     }



//     const { title, description, tag, time, location, locationName, imageUrl } = req.body;

   

//     activity.title = title || activity.title;

//     activity.description = description || activity.description;

//     activity.tag = tag || activity.tag;

//     activity.time = time || activity.time;

//     activity.location = location || activity.location;

//     activity.locationName = locationName || activity.locationName;

//     activity.imageUrl = imageUrl || activity.imageUrl;



//     const updatedActivity = await activity.save();

//     res.json(updatedActivity);

//   } catch (error) {

//     res.status(500).json({ message: 'Server Error' });

//   }

// };



// // @desc    Delete an activity

// // @route   DELETE /api/activities/:id

// // @access  Private (Creator only)

// exports.deleteActivity = async (req, res) => {

//   try {

//     const activity = await Activity.findById(req.params.id);



//     if (!activity) {

//       return res.status(404).json({ message: 'Activity not found' });

//     }



//     if (activity.creator.toString() !== req.user.id) {

//       return res.status(401).json({ message: 'User not authorized' });

//     }



//     await activity.deleteOne();

//     res.json({ message: 'Activity removed' });

//   } catch (error) {

//     res.status(500).json({ message: 'Server Error' });

//   }

// };

// // @desc Invite a user to activity
// // @route POST /api/activities/:id/invite
// // @access Private (creator only)
// exports.inviteUser = async (req, res) => {
//   try {
//     const activity = await Activity.findById(req.params.id);
//     if (!activity) return res.status(404).json({ message: 'Activity not found' });

//     if (activity.creator.toString() !== req.user._id.toString()) {
//       return res.status(403).json({ message: 'Only the creator can invite' });
//     }

//     const { userId } = req.body;
//     if (!userId) return res.status(400).json({ message: 'userId required' });

//     if (!activity.invitedUsers.includes(userId)) {
//       activity.invitedUsers.push(userId);
//       await activity.save();
//     }
// res.json({ success: true, message: 'User invited', activity });

//   } catch (error) {
//     res.status(500).json({ message: 'Server Error', error: error.message });
//   }
// };


// // @desc Accept an invite
// // @route POST /api/activities/:id/accept
// // @access Private
// exports.acceptInvite = async (req, res) => {
//   try {
//     const activity = await Activity.findById(req.params.id);
//     if (!activity) return res.status(404).json({ message: 'Activity not found' });

//     const userId = req.user._id;

//     const isInvited =
//       activity.invitedUsers.includes(userId) ||
//       activity.allowedUsers.includes(userId) ||
//       activity.creator.toString() === userId.toString();
//       if (!isInvited) {
//       return res.status(403).json({ message: 'You are not invited' });
//     }

//     if (!activity.members.includes(userId)) {
//       activity.members.push(userId);
//     }

//     activity.invitedUsers = activity.invitedUsers.filter(
//       (id) => id.toString() !== userId.toString()
//     );

//     await activity.save();

//     res.json({ success: true, message: 'Invite accepted', activity });

//   } catch (error) {
//     res.status(500).json({ message: 'Server Error', error: error.message });
//   }
// };
const Activity = require('../models/Activity');
const ChatRoom = require('../models/ChatRoom');
const User = require('../models/User');
const UserActivityHistory = require('../models/UserActivityHistory');

// @desc    Create a new activity
// @route   POST /api/activities
// @access  Private
exports.createActivity = async (req, res) => {
  try {
    const { title, description, tag, time, location, locationName, imageUrl, isPrivate } = req.body;

    const newChatRoom = await ChatRoom.create({
      participants: [req.user._id],
    });

    const activity = await Activity.create({
      title,
      description,
      tag,
      time,
      location,
      locationName,
      imageUrl,
      isPrivate: isPrivate || false,
      creator: req.user._id,
      members: [req.user._id],
      chatRoomID: newChatRoom._id,
    });

    newChatRoom.activityId = activity._id;
    await newChatRoom.save();

    res.status(201).json(activity);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get activities near location
exports.getActivities = async (req, res) => {
  try {
    const { lng, lat } = req.query;

    if (!lng || !lat) {
      return res.status(400).json({ message: 'Please provide longitude and latitude' });
    }

    const activities = await Activity.find({
      status: 'upcoming',
      isPrivate: false, // private activities hidden (Option A)
      location: {
        $near: {
          $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: 10000
        }
      }
    }).populate('creator', 'name profilePictureUrl');

    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get ALL activities (Admin/Explore)
exports.getAllActivities = async (req, res) => {
  try {
    const activities = await Activity.find({})
      .sort({ createdAt: -1 })
      .populate('creator', 'name profilePictureUrl')
      .populate('members', 'name');

    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get activity by ID
exports.getActivityById = async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id)
      .populate('creator', 'name profilePictureUrl')
      .populate('members', 'name profilePictureUrl')
      .populate('invitedUsers', 'name')
      .populate('allowedUsers', 'name');

    if (!activity) {
      return res.status(404).json({ message: 'Activity not found' });
    }

    res.json(activity);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Join activity
exports.joinActivity = async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id);

    if (!activity) return res.status(404).json({ message: 'Activity not found' });

    // Private activity check (Option A)
    if (activity.isPrivate) {
      if (
        !activity.allowedUsers.includes(req.user._id) &&
        !activity.invitedUsers.includes(req.user._id)
      ) {
        return res.status(403).json({ message: 'Not invited to this private activity' });
      }
    }

    if (activity.members.includes(req.user._id)) {
      return res.status(400).json({ message: 'Already a member' });
    }

    activity.members.push(req.user._id);
    // Create history if not exists
await UserActivityHistory.updateOne(
  { userId: req.user._id, activityId: activity._id },
  { $setOnInsert: { joinedAt: new Date() } },
  { upsert: true }
);


    await ChatRoom.findByIdAndUpdate(activity.chatRoomID, {
      $addToSet: { participants: req.user._id }
    });

    await activity.save();

    res.json(activity);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Leave activity
exports.leaveActivity = async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id);

    if (!activity) return res.status(404).json({ message: 'Activity not found' });

    activity.members = activity.members.filter(
      (memberId) => memberId.toString() !== req.user._id.toString()
    );

    await ChatRoom.findByIdAndUpdate(activity.chatRoomID, {
      $pull: { participants: req.user._id }
    });

    await activity.save();

    res.json(activity);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Mark complete
exports.completeActivity = async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id);

    if (!activity) return res.status(404).json({ message: 'Activity not found' });

    if (activity.creator.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    activity.status = 'completed';

    await activity.save();
    // Mark history as completed
await UserActivityHistory.updateMany(
  { activityId: activity._id },
  { $set: { completed: true } }
);

    res.json(activity);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc Cancel activity
exports.cancelActivity = async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id);

    if (!activity) return res.status(404).json({ message: 'Activity not found' });

    if (activity.creator.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    activity.status = 'cancelled';

    await activity.save();
    res.json(activity);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// ---------------------------------------------------
// ⭐ NEW FEATURE: PRIVATE ACTIVITY INVITATION
// ---------------------------------------------------

// @desc Creator invites a user
exports.inviteUser = async (req, res) => {
  try {
    const activityId = req.params.id;
    const { userId } = req.body;
    const requesterId = req.user._id;

    const activity = await Activity.findById(activityId);
    if (!activity) {
      return res.status(404).json({ message: "Activity not found" });
    }

    // Only creator can invite
    if (activity.creator.toString() !== requesterId.toString()) {
      return res.status(403).json({ message: "Only the host can invite users" });
    }

    // Prevent duplicate invites
    if (activity.invitedUsers.includes(userId)) {
      return res.status(400).json({ message: "User already invited" });
    }

    // Add to invitedUsers
    activity.invitedUsers.push(userId);
    await activity.save();

    res.json({ message: "Invite sent successfully", invitedUsers: activity.invitedUsers });

  } catch (error) {
    console.error("Invite ERROR:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};


// @desc User accepts invite
exports.acceptInvite = async (req, res) => {
  try {
    const activityId = req.params.id;
    const userId = req.user._id;

    const activity = await Activity.findById(activityId);
    if (!activity) {
      return res.status(404).json({ message: "Activity not found" });
    }

    // Check if user was invited
    if (!activity.invitedUsers.includes(userId)) {
      return res.status(400).json({ message: "You are not invited to this activity" });
    }

    // Add user to members if not already added
    if (!activity.members.includes(userId)) {
      activity.members.push(userId);
    }

    // Move user from invitedUsers → allowedUsers
    activity.invitedUsers = activity.invitedUsers.filter(
      (id) => id.toString() !== userId.toString()
    );

    activity.allowedUsers.push(userId);

    await activity.save();

    res.json({
      message: "Invite accepted successfully",
      members: activity.members,
      allowedUsers: activity.allowedUsers
    });

  } catch (error) {
    console.error("Accept Invite ERROR:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};


// ---------------------------------------------------
// Existing ForYou + Update/Delete kept unchanged
// ---------------------------------------------------

exports.getForYouActivities = async (req, res) => {
  try {
    const user = req.user;

    if (!user.interests || user.interests.length === 0) {
      return res.json([]);
    }

    const recommendedActivities = await Activity.find({
      status: 'upcoming',
      isPrivate: false,
      tag: { $in: user.interests },
      creator: { $ne: user._id }
    })
      .sort({ createdAt: -1 })
      .populate('creator', 'name profilePictureUrl');

    res.json(recommendedActivities);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

exports.updateActivity = async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id);

    if (!activity) return res.status(404).json({ message: 'Activity not found' });

    if (activity.creator.toString() !== req.user.id) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    const { title, description, tag, time, location, locationName, imageUrl, isPrivate } = req.body;

    activity.title = title || activity.title;
    activity.description = description || activity.description;
    activity.tag = tag || activity.tag;
    activity.time = time || activity.time;
    activity.location = location || activity.location;
    activity.locationName = locationName || activity.locationName;
    activity.imageUrl = imageUrl || activity.imageUrl;

    if (isPrivate !== undefined) {
      activity.isPrivate = isPrivate;
    }

    const updatedActivity = await activity.save();
    res.json(updatedActivity);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.deleteActivity = async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id);

    if (!activity) return res.status(404).json({ message: 'Activity not found' });

    if (activity.creator.toString() !== req.user.id) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    await activity.deleteOne();
    res.json({ message: 'Activity removed' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};
