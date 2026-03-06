// ============================================================
//  routes/productRoutes.js  –  Products endpoints
// ============================================================

const router     = require("express").Router();
const controller = require("../controllers/productController");

// GET    /api/products          → list all (pagination + filters)
// POST   /api/products          → create new
router.route("/")
  .get(controller.getAll)
  .post(controller.create);

// GET    /api/products/:id      → get one
// PUT    /api/products/:id      → full replace
// PATCH  /api/products/:id      → partial update
// DELETE /api/products/:id      → delete
router.route("/:id")
  .get(controller.getById)
  .put(controller.update)
  .patch(controller.patch)
  .delete(controller.remove);

module.exports = router;