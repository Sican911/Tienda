// ============================================================
//  controllers/productController.js  –  CRUD logic
// ============================================================

const pool = require("../config/database");

// ── GET /api/products  (with optional filters & pagination) ──
const getAll = async (req, res, next) => {
  try {
    const { category, active, page = 1, limit = 10 } = req.query;

    const offset    = (page - 1) * limit;
    const conditions = [];
    const values     = [];
    let   idx        = 1;

    if (category) { conditions.push(`category = $${idx++}`); values.push(category); }
    if (active !== undefined) { conditions.push(`active = $${idx++}`); values.push(active === "true"); }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

    const dataQuery  = `SELECT * FROM products ${where} ORDER BY created_at DESC LIMIT $${idx++} OFFSET $${idx++}`;
    const countQuery = `SELECT COUNT(*) FROM products ${where}`;

    values.push(Number(limit), Number(offset));

    const [data, count] = await Promise.all([
      pool.query(dataQuery, values),
      pool.query(countQuery, values.slice(0, conditions.length)),
    ]);

    res.json({
      data      : data.rows,
      pagination: {
        total    : Number(count.rows[0].count),
        page     : Number(page),
        limit    : Number(limit),
        totalPages: Math.ceil(count.rows[0].count / limit),
      },
    });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/products/:id ────────────────────────────────────
const getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query("SELECT * FROM products WHERE id = $1", [id]);

    if (!result.rows.length) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

// ── POST /api/products ───────────────────────────────────────
const create = async (req, res, next) => {
  try {
    const { name, description, price, stock, category, image_url } = req.body;

    if (!name || price === undefined) {
      return res.status(400).json({ error: "Fields 'name' and 'price' are required" });
    }

    const result = await pool.query(
      `INSERT INTO products (name, description, price, stock, category, image_url)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [name, description, Number(price), Number(stock) || 0, category, image_url]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

// ── PUT /api/products/:id  (full update) ─────────────────────
const update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, price, stock, category, image_url, active } = req.body;

    const existing = await pool.query("SELECT id FROM products WHERE id = $1", [id]);
    if (!existing.rows.length) {
      return res.status(404).json({ error: "Product not found" });
    }

    const result = await pool.query(
      `UPDATE products
       SET name=$1, description=$2, price=$3, stock=$4, category=$5, image_url=$6, active=$7
       WHERE id=$8
       RETURNING *`,
      [name, description, Number(price), Number(stock), category, image_url, active ?? true, id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

// ── PATCH /api/products/:id  (partial update) ────────────────
const patch = async (req, res, next) => {
  try {
    const { id } = req.params;
    const fields  = req.body;

    const allowed = ["name","description","price","stock","category","image_url","active"];
    const sets    = [];
    const values  = [];
    let   idx     = 1;

    for (const [key, val] of Object.entries(fields)) {
      if (allowed.includes(key)) {
        sets.push(`${key} = $${idx++}`);
        values.push(val);
      }
    }

    if (!sets.length) {
      return res.status(400).json({ error: "No valid fields to update" });
    }

    values.push(id);
    const result = await pool.query(
      `UPDATE products SET ${sets.join(", ")} WHERE id = $${idx} RETURNING *`,
      values
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

// ── DELETE /api/products/:id ─────────────────────────────────
const remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query("DELETE FROM products WHERE id = $1 RETURNING id", [id]);

    if (!result.rows.length) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json({ message: "Product deleted successfully", id: result.rows[0].id });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getById, create, update, patch, remove };