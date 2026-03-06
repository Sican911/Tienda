// ============================================================
//  server.js  –  Entry point
//  Node.js + Express REST API
// ============================================================

require("dotenv").config();
const express = require("express");
const cors    = require("cors");

const productRoutes = require("./routes/productRoutes");
const errorHandler  = require("./middleware/errorHandler");

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ───────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Health-check ─────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({
    status : "OK",
    message: "API running successfully",
    version: "1.0.0",
  });
});

// ── Routes ───────────────────────────────────────────────────
app.use("/api/products", productRoutes);

// ── 404 handler ──────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// ── Global error handler ─────────────────────────────────────
app.use(errorHandler);

// ── Start server ─────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅  Server running on port ${PORT}`);
  console.log(`📡  Environment: ${process.env.NODE_ENV || "development"}`);
});

module.exports = app;