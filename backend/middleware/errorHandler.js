function notFoundHandler(req, res) {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

function errorHandler(err, req, res, _next) {
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      message: messages.join(" "),
    });
  }

  if (err.name === "CastError") {
    return res.status(400).json({
      message: "Invalid resource identifier.",
    });
  }

  console.error("Unhandled server error:", err);
  res.status(err.status || 500).json({
    message: err.message || "Internal server error.",
  });
}

module.exports = { notFoundHandler, errorHandler };
