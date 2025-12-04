const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET;

// Check if token is present otherwise throw unathorized message
const authenticateToken = async (req, res, next) => {
     try {
          const token = req.headers["authorization"]?.split(" ")[1];
          if (!token) return res.status(401).json({ message: "Unauthorized" });
          req.user = jwt.verify(token, JWT_SECRET);
          next();
     } catch (err) {
          //   console.log("JWT Error:", err.message);
          return res.status(401).json({ message: "Unauthorized" });
     }
};

module.exports = authenticateToken;
