const request = require("supertest");
const app = require("../app");
const mongoose = require("mongoose");
const Dog = require("../models/Dog");
const User = require("../models/User");

// all user related tests
describe("Testing user related API endpoints", () => {
     let userId;
     describe("POST /users", () => {
          const newUserData = {
               userName: "testuser2",
               password: "testpass234",
          };
          // testing user registration
          test("should return 201 status code and new user's data", async () => {
               const response = await request(app).post("/api/users/register").send(newUserData).expect(201);
               userId = response.body._id;
               expect(response.body).toHaveProperty("_id");
               expect(response.body).toHaveProperty("userName", "testuser2");
          });
          // testing user login
          test("should return 200 status code and token and user_id", async () => {
               const response = await request(app).post("/api/users/login").send(newUserData).expect(200);
               expect(response.body).toHaveProperty("user");
               expect(response.body).toHaveProperty("token");
               expect(response.body.token.length).toBeGreaterThan(0);
          });
          // test duplicate user registration
          test("should return 400 for duplicate username", async () => {
               await request(app).post("/api/users/register").send(newUserData).expect(400);
          });
          // test bad password log in attempt
          test("should return 401 for invalid credentials", async () => {
               await request(app)
                    .post("/api/users/login")
                    .send({
                         userName: "testuser2",
                         password: "wrongpassword",
                    })
                    .expect(401);
          });
     });

     // clean up after user tests
     afterAll(async () => {
          await User.deleteOne({ _id: userId });
          await mongoose.connection.close();
     });
});
