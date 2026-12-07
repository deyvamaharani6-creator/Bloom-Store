const db = require("../config/db");

// GET /api/categories
exports.getAll = async (_req, res) => {
  const [rows] = await db.query("SELECT * FROM categories ORDER BY name ASC");
  res.json({ data: rows });
};

// GET /api/categories/:id
exports.getById = async (req, res) => {
  const [rows] = await db.query("SELECT * FROM categories WHERE id = ?", [
    req.params.id,
  ]);
  if (rows.length === 0) {
    return res.status(404).json({ message: "Kategori tidak ditemukan" });
  }
  res.json({ data: rows[0] });
};

// POST /api/categories
exports.create = async (req, res) => {
  const { name, description = null } = req.body;

  if (typeof name !== "string" || name.trim() === "") {
    return res.status(400).json({ message: "name wajib diisi" });
  }
  if (name.length > 100) {
    return res.status(400).json({ message: "name maksimal 100 karakter" });
  }

  const [result] = await db.query(
    "INSERT INTO categories (name, description) VALUES (?, ?)",
    [name.trim(), description]
  );
  const [rows] = await db.query("SELECT * FROM categories WHERE id = ?", [
    result.insertId,
  ]);
  res.status(201).json({ message: "Kategori berhasil dibuat", data: rows[0] });
};

// PUT /api/categories/:id
exports.update = async (req, res) => {
  const fields = [];
  const values = [];

  if (req.body.name !== undefined) {
    if (typeof req.body.name !== "string" || req.body.name.trim() === "") {
      return res.status(400).json({ message: "name tidak boleh kosong" });
    }
    if (req.body.name.length > 100) {
      return res.status(400).json({ message: "name maksimal 100 karakter" });
    }
    fields.push("name = ?");
    values.push(req.body.name.trim());
  }
  if (req.body.description !== undefined) {
    fields.push("description = ?");
    values.push(req.body.description);
  }
  if (fields.length === 0) {
    return res.status(400).json({ message: "Tidak ada data yang diubah" });
  }

  const [result] = await db.query(
    `UPDATE categories SET ${fields.join(", ")} WHERE id = ?`,
    [...values, req.params.id]
  );
  if (result.affectedRows === 0) {
    return res.status(404).json({ message: "Kategori tidak ditemukan" });
  }
  const [rows] = await db.query("SELECT * FROM categories WHERE id = ?", [
    req.params.id,
  ]);
  res.json({ message: "Kategori berhasil diubah", data: rows[0] });
};

// DELETE /api/categories/:id
// Gagal dengan 409 kalau masih ada produk di kategori ini (ON DELETE RESTRICT)
exports.remove = async (req, res) => {
  const [result] = await db.query("DELETE FROM categories WHERE id = ?", [
    req.params.id,
  ]);
  if (result.affectedRows === 0) {
    return res.status(404).json({ message: "Kategori tidak ditemukan" });
  }
  res.json({ message: "Kategori berhasil dihapus" });
};
