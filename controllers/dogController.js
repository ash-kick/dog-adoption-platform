const Dog = require("../models/Dog");

// register/create a dog
exports.registerDog = async (req, res, next) => {
     const userId = req.user.id;
     try {
          const newDog = new Dog({
               ...req.body,
               originalOwner: userId,
               currentOwner: userId,
          });
          const savedDog = await newDog.save();
          res.status(201).json(savedDog);
     } catch (err) {
          next(err);
     }
};

// list all dogs for the current user
exports.listAllDogs = async (req, res, next) => {
     const userId = req.user.id;
     try {
          const dogs = await Dog.find({ currentOwner: userId });
          res.status(200).json(dogs);
     } catch (err) {
          next(err);
     }
};

// list all adopted dogs by current user
exports.listAdoptedDogs = async (req, res, next) => {
     const userId = req.user.id;
     try {
          const adoptedDogs = await Dog.find({
               currentOwner: userId,
               adopted: true,
          });
          res.status(200).json(adoptedDogs);
     } catch (err) {
          next(err);
     }
};

// adopt a dog by id, updates current owner user id and adoption status
exports.adoptDog = async (req, res, next) => {
     const userId = req.user.id;
     const dogToAdoptId = req.body._id;
     const thankYouMessage = req.body.thankYouMessage;
     try {
          const dogToAdopt = await Dog.findById(dogToAdoptId);
          if (!dogToAdopt) {
               return res.status(404).json({ message: "Dog not found" });
          }
          if (dogToAdopt.adopted) {
               return res.status(400).json({ message: "Dog already adopted, so sorry!" });
          }
          if (dogToAdopt.originalOwner === userId) {
               return res.status(400).json({ message: "You cannot adopt a dog you registered" });
          }
          dogToAdopt.currentOwner = userId;
          dogToAdopt.adopted = true;
          dogToAdopt.thankYouMessage = thankYouMessage;
          await dogToAdopt.save();
          res.status(200).json(dogToAdopt);
     } catch (err) {
          next(err);
     }
};

// remove a previously regisered dog
exports.removeDog = async (req, res, next) => {
     const userId = req.user.id;
     const dogToRemoveId = req.body._id;
     try {
          const dogToRemove = await Dog.findById(dogToRemoveId);
          if (!dogToRemove) {
               return res.status(404).json({ message: "Dog not found" });
          }
          if (dogToRemove.adopted) {
               return res.status(400).json({ message: "You cannot remove an adopted dog" });
          }
          if (dogToRemove.originalOwner !== userId) {
               return res.status(400).json({ message: "You cannot remove a dog you didn't registered" });
          }
          await dogToRemove.deleteOne();
          res.status(200).json({ message: "Dog removed successfully" });
     } catch (err) {
          next(err);
     }
};
