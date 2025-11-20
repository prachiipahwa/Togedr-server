// seedActivities.js
require('dotenv').config({ path: __dirname + '/../.env' });
const mongoose = require("mongoose");
const Activity = require("./models/Activity");
const User = require("./models/User");

const MONGO_URI = process.env.MONGO_URI;

const mockActivities = [
  {
    title: "Morning Yoga Session",
    description: "Start your day with a refreshing yoga class.",
    tag: "Fitness",
    location: {
      type: "Point",
      coordinates: [77.2295, 28.6129],
      address: "College Lawn, Near India Gate, New Delhi"
    }
  },
  {
    title: "AI & ML Study Meetup",
    description: "Group study + doubt session for ML coders.",
    tag: "Technology",
    location: {
      type: "Point",
      coordinates: [76.8188, 30.7410],
      address: "Library Room 304, Sukhna Lake Area, Chandigarh"
    }
  },
  {
    title: "Chess Tournament",
    description: "Friendly chess competition — beginners welcome!",
    tag: "Games",
    location: {
      type: "Point",
      coordinates: [77.5950, 12.9763],
      address: "Community Hall, Cubbon Park, Bengaluru"
    }
  },
  {
    title: "Photography Walk",
    description: "Explore campus and capture aesthetic shots.",
    tag: "Photography",
    location: {
      type: "Point",
      coordinates: [72.8258, 18.9432],
      address: "Campus Grounds, Marine Drive, Mumbai"
    }
  },
  {
    title: "Badminton Evening",
    description: "Casual badminton meetup — bring energy!",
    tag: "Sports",
    location: {
      type: "Point",
      coordinates: [73.9144, 18.5679],
      address: "Sports Complex, Viman Nagar, Pune"
    }
  },
  {
    title: "Coding Hack Night",
    description: "Work on mini projects overnight.",
    tag: "Coding",
    location: {
      type: "Point",
      coordinates: [78.4747, 17.3616],
      address: "Lab Block C2, Charminar Area, Hyderabad"
    }
  },
  {
    title: "Weekend Cycling Ride",
    description: "Ride around the city with fellow cyclists.",
    tag: "Outdoors",
    location: {
      type: "Point",
      coordinates: [73.7517, 15.5630],
      address: "City Park, Baga Beach, Goa"
    }
  },
  {
    title: "Cafe Hangout + Book Talk",
    description: "Discuss your favorite novels at the campus cafe.",
    tag: "Books",
    location: {
      type: "Point",
      coordinates: [88.3426, 22.5462],
      address: "Campus Cafe, Victoria Memorial Area, Kolkata"
    }
  },
  {
    title: "Study Marathon",
    description: "Silent study session for 3 hours.",
    tag: "Study",
    location: {
      type: "Point",
      coordinates: [80.2824, 13.0499],
      address: "Library Hall, Marina Beach Road, Chennai"
    }
  },
  {
    title: "Dance Jam Session",
    description: "Express yourself — open dance meetup!",
    tag: "Dance",
    location: {
      type: "Point",
      coordinates: [75.8267, 26.9239],
      address: "Auditorium, Hawa Mahal Road, Jaipur"
    }
  }
];

const seedActivities = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB (Atlas)");

    const users = await User.find();
    if (users.length === 0) {
      console.log("No users found — first run seedUsers.js");
      process.exit(1);
    }

    await Activity.deleteMany();
    console.log("Cleared existing activities");

    for (let activity of mockActivities) {
      const creator = users[Math.floor(Math.random() * users.length)];

      await Activity.create({
        ...activity,
        creator: creator._id,
        members: [creator._id],
        isPrivate: false,
        time: new Date(Date.now() + Math.random() * 7 * 24 * 60 * 60 * 1000)
      });
    }

    console.log("10 mock activities inserted!");
    process.exit(0);

  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedActivities();
