const express = require("express");
const router = express.Router();
const User = require("../models/User");
const userController = require("../controllers/userController");

// ALL ROUTES RELATED TO USER DATA

//POST create an account (user)
router.post("/register", userController.registerUser);

//POST log in to already created user account using username and password
router.post("/login", userController.loginUser);

module.exports = router;
