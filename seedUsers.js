// seedUsers.js
require('dotenv').config({ path: __dirname + '/../.env' });
const mongoose = require("mongoose");
const User = require("./models/User"); // adjust path if needed
const bcrypt = require("bcryptjs");

const MONGO_URI = process.env.MONGO_URI;

const mockUsers = [
  {
    name: "Aarav Sharma",
    email: "aaravsharma@example.com",
    password: "Password123",
    bio: "Tech enthusiast, coder & gamer. Love meeting new people.",
    interests: ["Technology", "Coding", "Gaming", "AI"],
    profilePictureUrl: "https://randomuser.me/api/portraits/men/51.jpg",
  },
  {
    name: "Prachi Verma",
    email: "prachiverma@example.com",
    password: "Password123",
    bio: "Coffee lover • Bookworm • Into workout sessions.",
    interests: ["Fitness", "Books", "Yoga", "Cooking"],
    profilePictureUrl: "https://randomuser.me/api/portraits/women/65.jpg",
  },
  {
    name: "Rohan Singh",
    email: "rohansingh@example.com",
    password: "Password123",
    bio: "Football player • Gym freak • Travel explorer.",
    interests: ["Football", "Gym", "Travel", "Cycling"],
    profilePictureUrl: "https://randomuser.me/api/portraits/men/23.jpg",
  },
  {
    name: "Simran Kaur",
    email: "simrankaur@example.com",
    password: "Password123",
    bio: "Love dancing, exploring cafes & new friendships 💛",
    interests: ["Dance", "Cafes", "Fashion", "Photography"],
    profilePictureUrl: "https://randomuser.me/api/portraits/women/12.jpg",
  },
  {
    name: "Aditya Mehta",
    email: "adityamehta@example.com",
    password: "Password123",
    bio: "Sports • Coding • Late-night study sessions 📚",
    interests: ["Basketball", "Coding", "Study", "Anime"],
    profilePictureUrl: "https://randomuser.me/api/portraits/men/71.jpg",
  }
];

const seedUsers = async () => {
  try {
    await mongoose.connect(MONGO_URI);

    console.log("Connected to MongoDB (Atlas)");

    await User.deleteMany();
    console.log("Cleared existing users");

    for (let user of mockUsers) {
      const hashedPass = await bcrypt.hash(user.password, 10);
      user.password = hashedPass;
      await User.create(user);
    }

    console.log("5 Mock users inserted!");
    process.exit(0);

  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedUsers();
