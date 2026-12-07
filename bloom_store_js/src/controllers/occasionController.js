const db = require("../config/db");
const { isPositiveInt } = require("../utils/helpers");

// GET /api/occasions  (publik, hanya yang aktif)
exports.getAll = async (_req, res) => {
  const [rows] = await db.query("SELECT * FROM occasions WHERE isActive = TRUE ORDER BY name ASC");
  res.json({ data: rows });
};

// GET /api/occasions/:id
exports.getById = async (req, res) => {
  const [rows] = await db.query("SELECT * FROM occasions WHERE id = ?", [req.params.id]);
  if (!rows.length) return res.status(404).json({ message: "Occasion tidak ditemukan" });
  res.json({ data: rows[0] });
};

// POST /api/occasions (admin)
exports.create = async (req, res) => {
  const { name, description = null, imageUrl = null, isActive = true } = req.body;
  if (typeof name !== "string" || name.trim() === "" || name.length > 100) {
    return res.status(400).json({ message: "name wajib diisi (maks 100 karakter)" });
  }
  const [result] = await db.query(
    "INSERT INTO occasions (name, description, imageUrl, isActive) VALUES (?, ?, ?, ?)",
    [name.trim(), description, imageUrl, Boolean(isActive)]
  );
  const [rows] = await db.query("SELECT * FROM occasions WHERE id = ?", [result.insertId]);
  res.status(201).json({ message: "Occasion berhasil dibuat", data: rows[0] });
};

// PUT /api/occasions/:id (admin)
exports.update = async (req, res) => {
  const fields = [];
  const values = [];
  if (req.body.name !== undefined) {
    if (typeof req.body.name !== "string" || req.body.name.trim() === "" || req.body.name.length > 100) {
      return res.status(400).json({ message: "name tidak valid" });
    }
    fields.push("name = ?");
    values.push(req.body.name.trim());
  }
  for (const k of ["description", "imageUrl"]) {
    if (req.body[k] !== undefined) {
      fields.push(`${k} = ?`);
      values.push(req.body[k]);
    }
  }
  if (req.body.isActive !== undefined) {
    fields.push("isActive = ?");
    values.push(Boolean(req.body.isActive));
  }
  if (!fields.length) return res.status(400).json({ message: "Tidak ada data yang diubah" });

  const [result] = await db.query(`UPDATE occasions SET ${fields.join(", ")} WHERE id = ?`, [...values, req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ message: "Occasion tidak ditemukan" });
  const [rows] = await db.query("SELECT * FROM occasions WHERE id = ?", [req.params.id]);
  res.json({ message: "Occasion berhasil diubah", data: rows[0] });
};

// DELETE /api/occasions/:id (admin)
exports.remove = async (req, res) => {
  const [result] = await db.query("DELETE FROM occasions WHERE id = ?", [req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ message: "Occasion tidak ditemukan" });
  res.json({ message: "Occasion berhasil dihapus" });
};

// ---- relasi produk <-> occasion ----

// GET /api/products/:id/occasions
exports.listForProduct = async (req, res) => {
  const [rows] = await db.query(
    `SELECT o.* FROM occasions o
     JOIN product_occasions po ON po.occasionId = o.id
     WHERE po.productId = ? ORDER BY o.name ASC`,
    [req.params.id]
  );
  res.json({ data: rows });
};

// POST /api/products/:id/occasions  body: { occasionId }  (admin)
exports.attach = async (req, res) => {
  if (!isPositiveInt(req.body.occasionId)) return res.status(400).json({ message: "occasionId wajib diisi" });
  await db.query("INSERT INTO product_occasions (productId, occasionId) VALUES (?, ?)", [
    req.params.id,
    Number(req.body.occasionId),
  ]);
  res.status(201).json({ message: "Occasion berhasil dikaitkan ke produk" });
};

// DELETE /api/products/:id/occasions/:occasionId  (admin)
exports.detach = async (req, res) => {
  const [result] = await db.query("DELETE FROM product_occasions WHERE productId = ? AND occasionId = ?", [
    req.params.id,
    req.params.occasionId,
  ]);
  if (!result.affectedRows) return res.status(404).json({ message: "Relasi tidak ditemukan" });
  res.json({ message: "Relasi berhasil dihapus" });
};
