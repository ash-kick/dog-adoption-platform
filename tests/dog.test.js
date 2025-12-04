const request = require("supertest");
const app = require("../app");
const mongoose = require("mongoose");
const Dog = require("../models/Dog");
const User = require("../models/User");

describe("Testing dog related API endpoints with valid credentials", () => {
     let authToken;
     let userId;
     let prevDogId;
     let adoptDogId;
     let adoptUserId;
     let adoptAuthToken;
     let badDogId = "notarealid";
     let dogIdNoLongerExists = "6930a54916d6f83425c896fe";

     beforeAll(async () => {
          // register first test user
          const registerResponse = await request(app).post("/api/users/register").send({
               userName: "testuser1",
               password: "testpass123",
          });

          userId = registerResponse.body._id;

          // log in first test user
          const loginResponse = await request(app).post("/api/users/login").send({
               userName: "testuser1",
               password: "testpass123",
          });

          authToken = loginResponse.body.token;

          // create previously registered dog
          const previouslySetDog = await request(app).post("/api/dogs/register").set("Authorization", `Bearer ${authToken}`).send({
               dogName: "prevTestDog",
               dogDescription: "the previously set test dog",
          });

          prevDogId = previouslySetDog.body._id;

          // create test dog for adoption scenarios
          const dogToBeAdopted = await request(app).post("/api/dogs/register").set("Authorization", `Bearer ${authToken}`).send({
               dogName: "adoptTestDog",
               dogDescription: "dog that should be adopted as a test",
          });
          adoptDogId = dogToBeAdopted.body._id;

          // create second user for adoption
          const adoptRegisterResponse = await request(app).post("/api/users/register").send({
               userName: "testuser3",
               password: "testpass423",
          });
          adoptUserId = adoptRegisterResponse.body._id;

          // log in test user for adoption
          const adoptLoginResponse = await request(app).post("/api/users/login").send({
               userName: "testuser3",
               password: "testpass423",
          });
          adoptAuthToken = adoptLoginResponse.body.token;
     });

     //register/create new dog in db
     describe("POST /dogs", () => {
          const newDogData = {
               dogName: "testDog1",
               dogDescription: "the first test dog",
          };
          test("should return new dog's data and a 201 status code", async () => {
               const response = await request(app).post("/api/dogs/register").set("Authorization", `Bearer ${authToken}`).send(newDogData).expect(201);
               expect(response.body).toHaveProperty("_id");
               expect(response.body).toHaveProperty("dogName", "testDog1");
          });
     });

     // get list of dogs for particular user
     describe("GET /dogs registered", () => {
          test("should return dogs as an array and a 200 status code and include the original previous test dog", async () => {
               const response = await request(app).get("/api/dogs/all-dogs").set("Authorization", `Bearer ${authToken}`).expect(200);
               expect(response.body).toBeInstanceOf(Array);
               expect(response.body.length).toBeGreaterThanOrEqual(1);

               const foundDog = response.body.find((dog) => dog._id === prevDogId);
               expect(foundDog.dogName).toBe("prevTestDog");
          });
     });

     // remove a dog listing
     describe("DELETE /dogs", () => {
          test("should return 400 and a message saying invalid id if a bad id is given", async () => {
               const response = await request(app).delete("/api/dogs/remove").set("Authorization", `Bearer ${authToken}`).send({ _id: badDogId }).expect(400);
               expect(response.body).toHaveProperty("message");
               expect(response.body.message).toBe("Invalid ID format");
          });
          test("should return 404 and a message saying the dog not found when missing id is given", async () => {
               const response = await request(app).delete("/api/dogs/remove").set("Authorization", `Bearer ${authToken}`).send({ _id: dogIdNoLongerExists }).expect(404);
               expect(response.body).toHaveProperty("message");
               expect(response.body.message).toBe("Dog not found");
          });
          // remove a dog same user registered previously that hasn't been adopted yet
          test("should return 200 and be able to remove a dog you registered that has not been adopted", async () => {
               const response = await request(app).delete("/api/dogs/remove").set("Authorization", `Bearer ${authToken}`).send({ _id: prevDogId }).expect(200);
               expect(response.body).toHaveProperty("message");
               expect(response.body.message).toBe("Dog removed successfully");
          });
     });
     // adopt a dog
     describe("PATCH /dogs", () => {
          // adopt with bad id
          test("should return 400 and a message saying invalid id if a bad id is given", async () => {
               const response = await request(app).patch("/api/dogs/adopt").set("Authorization", `Bearer ${authToken}`).send({ _id: badDogId }).expect(400);
               expect(response.body).toHaveProperty("message");
               expect(response.body.message).toBe("Invalid ID format");
          });
          // adopt with valid id but doesn't exist
          test("should return 404 and a message saying the dog not found when missing id is given", async () => {
               const response = await request(app).patch("/api/dogs/adopt").set("Authorization", `Bearer ${authToken}`).send({ _id: dogIdNoLongerExists }).expect(404);
               expect(response.body).toHaveProperty("message");
               expect(response.body.message).toBe("Dog not found");
          });
          // adopt with dog previously registered by same user
          test("should return 400 and not be able to adopt a dog you registered originally", async () => {
               const response = await request(app).patch("/api/dogs/adopt").set("Authorization", `Bearer ${authToken}`).send({ _id: adoptDogId, thankYouMessage: "Thanks so much!" }).expect(400);
               expect(response.body).toHaveProperty("message");
               expect(response.body.message).toBe("You cannot adopt a dog you registered");
          });

          // adopt adoptable dog with new user
          test("should return 200 and be able to adopt a dog the user didn't originally register", async () => {
               const response = await request(app)
                    .patch("/api/dogs/adopt")
                    .set("Authorization", `Bearer ${adoptAuthToken}`)
                    .send({ _id: adoptDogId, thankYouMessage: "Thank you I love my new dog!" })
                    .expect(200);
               expect(response.body).toHaveProperty("adopted");
               expect(response.body.adopted).toBe(true);
               expect(response.body.currentOwner).toBe(adoptUserId);
          });
     });
     // get all adopted dogs for a user
     describe("GET /dogs adopted", () => {
          test("should return dogs as an array and a 200 status code and include the recently adopted dog", async () => {
               const response = await request(app).get("/api/dogs/adopted-dogs").set("Authorization", `Bearer ${adoptAuthToken}`).expect(200);
               expect(response.body).toBeInstanceOf(Array);
               expect(response.body.length).toBeGreaterThanOrEqual(1);

               const foundAdoptedDog = response.body.find((dog) => dog._id === adoptDogId);
               expect(foundAdoptedDog.dogName).toBe("adoptTestDog");
          });
     });

     // clean up after all tests
     afterAll(async () => {
          // get rid of test data at the end so it's not in the db
          await Dog.deleteMany({ originalOwner: userId });
          await User.deleteOne({ _id: userId });
          await User.deleteOne({ _id: adoptUserId });
          // NEED TO ADD DELETE SECOND USER/OTHER DOGS

          await mongoose.connection.close();
     });
});
