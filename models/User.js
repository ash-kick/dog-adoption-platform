const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
     userName: {
          type: String,
          required: true,
          unique: true,
     },
     password: {
          type: String,
          required: true,
     },
     createdAt: {
          type: Date,
          default: Date.now,
     },
});

// adding export of mongoose user model so we can create find etc users

module.exports = mongoose.model("User", userSchema);
