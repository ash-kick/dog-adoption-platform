const mongoose = require("mongoose");

// this is what dog documents will look like in mongodb cloud

const dogSchema = new mongoose.Schema({
     dogName: {
          type: String,
          required: true,
          unique: true,
     },
     dogDescription: {
          type: String,
          required: true,
     },
     currentOwner: {
          type: String,
          required: true,
     },
     adopted: {
          type: Boolean,
          required: true,
          default: false,
     },
     originalOwner: {
          type: String,
          required: true,
     },
     thankYouMessage: {
          type: String,
     },
     createdAt: {
          type: Date,
          default: Date.now,
     },
});

// adding export of mongoose dog model so we can create find etc dogs

module.exports = mongoose.model("Dog", dogSchema);
