// ============================================================
//  config/migrate.js  –  Database migration (run once)
//  Command: npm run db:migrate
// ============================================================

require("dotenv").config();
const pool = require("./database");

const createTables = async () => {
  const query = `
    -- Products table (used later with Stripe)
    CREATE TABLE IF NOT EXISTS products (
      id          SERIAL        PRIMARY KEY,
      name        VARCHAR(255)  NOT NULL,
      description TEXT,
      price       DECIMAL(10,2) NOT NULL CHECK (price >= 0),
      stock       INTEGER       NOT NULL DEFAULT 0 CHECK (stock >= 0),
      category    VARCHAR(100),
      image_url   TEXT,
      active      BOOLEAN       NOT NULL DEFAULT true,
      created_at  TIMESTAMP     NOT NULL DEFAULT NOW(),
      updated_at  TIMESTAMP     NOT NULL DEFAULT NOW()
    );

    -- Auto-update updated_at on every UPDATE
    CREATE OR REPLACE FUNCTION update_updated_at_column()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.updated_at = NOW();
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;

    DROP TRIGGER IF EXISTS set_updated_at ON products;
    CREATE TRIGGER set_updated_at
      BEFORE UPDATE ON products
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();
  `;

  try {
    await pool.query(query);
    console.log("✅  Tables created / verified successfully");
    process.exit(0);
  } catch (err) {
    console.error("❌  Migration error:", err.message);
    process.exit(1);
  }
};

createTables();