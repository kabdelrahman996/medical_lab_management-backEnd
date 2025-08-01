class AppError extends Error {
  constructor(message, statusCode) {
    super(message); // sets the message property
    this.statusCode = statusCode;
    this.isOperational = true; // to distinguish handled vs. programming errors

    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
