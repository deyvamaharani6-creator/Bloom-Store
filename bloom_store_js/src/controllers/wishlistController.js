const db = require("../config/db");
const HttpError = require("../utils/HttpError");
const { isPositiveInt } = require("../utils/helpers");

// GET /api/wishlist
exports.getAll = async (req, res) => {
  const [rows] = await db.query(
    `SELECT w.id, w.productId, w.createdAt, p.name, p.price, p.stock, p.imageUrl
     FROM wishlists w JOIN products p ON p.id = w.productId
     WHERE w.userId = ? ORDER BY w.createdAt DESC`,
    [req.user.id]
  );
  res.json({ data: rows });
};

// POST /api/wishlist  body: { productId }
exports.add = async (req, res) => {
  if (!isPositiveInt(req.body.productId)) throw new HttpError(400, "productId wajib diisi");
  const [products] = await db.query("SELECT id FROM products WHERE id = ?", [req.body.productId]);
  if (!products.length) throw new HttpError(404, "Produk tidak ditemukan");

  const [exists] = await db.query("SELECT id FROM wishlists WHERE userId = ? AND productId = ?", [
    req.user.id,
    req.body.productId,
  ]);
  if (exists.length) throw new HttpError(409, "Produk sudah ada di wishlist");

  await db.query("INSERT INTO wishlists (userId, productId) VALUES (?, ?)", [req.user.id, req.body.productId]);
  res.status(201).json({ message: "Produk ditambahkan ke wishlist" });
};

// DELETE /api/wishlist/:productId
exports.remove = async (req, res) => {
  const [result] = await db.query("DELETE FROM wishlists WHERE userId = ? AND productId = ?", [
    req.user.id,
    req.params.productId,
  ]);
  if (!result.affectedRows) throw new HttpError(404, "Produk tidak ada di wishlist");
  res.json({ message: "Produk dihapus dari wishlist" });
};
