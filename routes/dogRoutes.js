const express = require("express");
const router = express.Router();
const Dog = require("../models/Dog");
const authenticateToken = require("../middlewares/authMiddleware");
const dogController = require("../controllers/dogController");

// ALL ROUTES RELATED TO DOG DATA
// NEED TO COMMENT THIS BACK LATER, FOR TESTING NO AUTH
router.use(authenticateToken);

//POST register/create new dog with this user as the
router.post("/register", dogController.registerDog);

//GET find all registered dogs for user
router.get("/all-dogs", dogController.listAllDogs);

//GET find all adopted dogs for user
router.get("/adopted-dogs", dogController.listAdoptedDogs);

//PATCH adopt a dog update the currentOwner & flip the adoption status
router.patch("/adopt", dogController.adoptDog);

//DELETE remove a dog listing, must not be adoption status true and currentOwner must be user
router.delete("/remove", dogController.removeDog);

module.exports = router;
