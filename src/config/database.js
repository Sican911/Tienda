// ============================================================
//  config/database.js  –  Neon PostgreSQL connection pool
// ============================================================

const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false, // Required for Neon
  },
});

// Test the connection on startup
pool.connect((err, client, release) => {
  if (err) {
    console.error("❌  Database connection error:", err.message);
    return;
  }
  console.log("✅  Connected to Neon PostgreSQL");
  release();
});

module.exports = pool;