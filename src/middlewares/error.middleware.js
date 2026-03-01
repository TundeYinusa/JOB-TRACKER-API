
export function errorHandler(err, req, res, next) {
  const status = err.statusCode || 500;
  const message = err.message || "Server error";

  // Mongoose duplicate key
  if (err.code === 11000) {
    return res.status(409).json({ message: "Duplicate value", details: err.keyValue });
  }

  // Zod validation
  if (err.name === "ZodError") {
    return res.status(400).json({ message: "Validation error", issues: err.issues });
  }

  res.status(status).json({ message });
}