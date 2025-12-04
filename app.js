require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./db");
const userRoutes = require("./routes/userRoutes");
const dogRoutes = require("./routes/dogRoutes");
const errorHandler = require("./middlewares/errorHandler");

// Define port using .env file port
const PORT = process.env.PORT || 3000;

// App definition & middleware
const app = express();
app.use(cors());
app.use(express.json());

// Call connect to db
connectDB();

// Use the following routes
app.use("/api/users", userRoutes);
app.use("/api/dogs", dogRoutes);

// Add error handler
app.use(errorHandler);

// Start server
if (process.env.NODE_ENV !== "test") {
     app.listen(PORT, () => {
          console.log(`Server running on port ${PORT}`);
     });
}

module.exports = app;
