const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET;

// register a new user
exports.registerUser = async (req, res, next) => {
     try {
          const { userName, password } = req.body;
          const encryptedPassword = await bcrypt.hash(password, 10);
          const newUser = new User({
               userName: userName,
               password: encryptedPassword,
          });
          const savedUser = await newUser.save();
          res.status(201).json({
               _id: savedUser._id,
               userName: savedUser.userName,
               createdAt: savedUser.createdAt,
          });
     } catch (err) {
          console.log("Register unsuccessful");
          next(err);
     }
};

// jwt token generation consts
const maxAge = 1 * 24 * 60 * 60;
const createToken = (id) => {
     return jwt.sign({ id }, JWT_SECRET, {
          expiresIn: maxAge,
     });
};

// log in user and generate token
exports.loginUser = async (req, res, next) => {
     try {
          const user = await User.findOne({ userName: req.body.userName });
          if (!user) {
               return res.status(401).json({ message: "Invalid credentials" });
          }
          const passwordMatch = await bcrypt.compare(req.body.password, user.password);
          if (passwordMatch) {
               console.log("Log in successful!");
               // genearte jwt token on successful password match
               const token = createToken(user._id);
               // respond with the user id and token
               res.status(200).json({
                    user: user._id,
                    token: token,
               });
          } else return res.status(401).json({ message: "Invalid credentials" });
     } catch (err) {
          console.log("Log in unsuccessful");
          next(err);
     }
};
