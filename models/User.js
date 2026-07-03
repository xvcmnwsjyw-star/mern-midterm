const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  userName: {
    type: String,
    required: [true, "userName là bắt buộc"],
  },
  email: {
    type: String,
    required: [true, "email là bắt buộc"],
    unique: true,
    trim: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: [true, "password là bắt buộc"], // stored as a bcrypt hash
  },
  // Holds the CURRENT valid apiKey for this user.
  // Every new login overwrites this value, which automatically
  // invalidates any apiKey issued by a previous login.
  apiKey: {
    type: String,
    default: null,
  },
});

module.exports = mongoose.model("User", userSchema);
