// for token and validation errors

const errorHandler = (err, req, res, next) => {
     let statusCode = err.statusCode || 500;
     let message = err.message || "Internal Server Error";

     if (err.name === "ValidationError") {
          statusCode = 400;
          message = Object.values(err.errors)
               .map((e) => e.message)
               .join(", ");
     }

     if (err.code === 11000) {
          statusCode = 400;
          const field = Object.keys(err.keyPattern)[0].toLowerCase();
          message = `${field} already exists`;
     }

     if (err.name === "JsonWebTokenError") {
          statusCode = 401;
          message = "Invalid token";
     }

     if (err.name === "TokenExpiredError") {
          statusCode = 401;
          message = "Token expired";
     }

     if (err.name === "CastError") {
          statusCode = 400;
          message = "Invalid ID format";
     }

     res.status(statusCode).json({
          success: false,
          message: message,
     });
};

module.exports = errorHandler;
