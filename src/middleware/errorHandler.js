// ============================================================
//  middleware/errorHandler.js  –  Centralized error handler
// ============================================================

const errorHandler = (err, req, res, _next) => {
  console.error("🔴 Error:", err.message);

  // PostgreSQL known error codes
  const pgErrors = {
    "23502": { status: 400, message: "Required field is missing"          },
    "23503": { status: 400, message: "Foreign key constraint violation"   },
    "23505": { status: 409, message: "Record already exists (duplicate)"  },
    "22P02": { status: 400, message: "Invalid data format"                },
    "42P01": { status: 500, message: "Database table does not exist"      },
  };

  if (err.code && pgErrors[err.code]) {
    const { status, message } = pgErrors[err.code];
    return res.status(status).json({ error: message });
  }

  // Validation errors
  if (err.name === "ValidationError") {
    return res.status(400).json({ error: err.message });
  }

  // Generic server error
  res.status(err.status || 500).json({
    error  : err.message || "Internal server error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
};

module.exports = errorHandler;