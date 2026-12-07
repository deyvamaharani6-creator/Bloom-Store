const db = require("../config/db");
const withTransaction = require("../utils/transaction");

const REQUIRED = ["recipientName", "phone", "province", "city", "fullAddress"];
const OPTIONAL = ["district", "postalCode"];

function validate(body, partial) {
  const errors = [];
  for (const k of REQUIRED) {
    if (!partial || body[k] !== undefined) {
      if (typeof body[k] !== "string" || body[k].trim() === "") errors.push(`${k} wajib diisi`);
    }
  }
  const max = { recipientName: 150, phone: 20, province: 100, city: 100, district: 100, postalCode: 10 };
  for (const [k, m] of Object.entries(max)) {
    if (typeof body[k] === "string" && body[k].length > m) errors.push(`${k} maksimal ${m} karakter`);
  }
  return errors;
}

// GET /api/addresses
exports.getAll = async (req, res) => {
  const [rows] = await db.query(
    "SELECT * FROM addresses WHERE userId = ? ORDER BY isDefault DESC, createdAt DESC",
    [req.user.id]
  );
  res.json({ data: rows });
};

// GET /api/addresses/:id
exports.getById = async (req, res) => {
  const [rows] = await db.query("SELECT * FROM addresses WHERE id = ? AND userId = ?", [req.params.id, req.user.id]);
  if (!rows.length) return res.status(404).json({ message: "Alamat tidak ditemukan" });
  res.json({ data: rows[0] });
};

// POST /api/addresses  (alamat pertama otomatis jadi default)
exports.create = async (req, res) => {
  const errors = validate(req.body, false);
  if (errors.length) return res.status(400).json({ message: "Data tidak valid", errors });

  const b = req.body;
  const id = await withTransaction(async (conn) => {
    const [[{ total }]] = await conn.query("SELECT COUNT(*) AS total FROM addresses WHERE userId = ?", [req.user.id]);
    const makeDefault = total === 0 || b.isDefault === true || b.isDefault === 1;
    if (makeDefault) await conn.query("UPDATE addresses SET isDefault = FALSE WHERE userId = ?", [req.user.id]);
    const [result] = await conn.query(
      `INSERT INTO addresses (userId, recipientName, phone, province, city, district, postalCode, fullAddress, isDefault)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, b.recipientName.trim(), b.phone.trim(), b.province.trim(), b.city.trim(),
       b.district ?? null, b.postalCode ?? null, b.fullAddress.trim(), makeDefault]
    );
    return result.insertId;
  });
  const [rows] = await db.query("SELECT * FROM addresses WHERE id = ?", [id]);
  res.status(201).json({ message: "Alamat berhasil dibuat", data: rows[0] });
};

// PUT /api/addresses/:id
exports.update = async (req, res) => {
  const errors = validate(req.body, true);
  if (errors.length) return res.status(400).json({ message: "Data tidak valid", errors });

  const fields = [];
  const values = [];
  for (const k of [...REQUIRED, ...OPTIONAL]) {
    if (req.body[k] !== undefined) {
      fields.push(`${k} = ?`);
      values.push(typeof req.body[k] === "string" ? req.body[k].trim() : req.body[k]);
    }
  }
  const wantsDefault = req.body.isDefault === true || req.body.isDefault === 1;
  if (!fields.length && !wantsDefault) return res.status(400).json({ message: "Tidak ada data yang diubah" });

  const found = await withTransaction(async (conn) => {
    const [own] = await conn.query("SELECT id FROM addresses WHERE id = ? AND userId = ?", [req.params.id, req.user.id]);
    if (!own.length) return false;
    if (wantsDefault) {
      await conn.query("UPDATE addresses SET isDefault = FALSE WHERE userId = ?", [req.user.id]);
      fields.push("isDefault = TRUE");
    }
    await conn.query(`UPDATE addresses SET ${fields.join(", ")} WHERE id = ?`, [...values, req.params.id]);
    return true;
  });
  if (!found) return res.status(404).json({ message: "Alamat tidak ditemukan" });

  const [rows] = await db.query("SELECT * FROM addresses WHERE id = ?", [req.params.id]);
  res.json({ message: "Alamat berhasil diubah", data: rows[0] });
};

// DELETE /api/addresses/:id
exports.remove = async (req, res) => {
  const [result] = await db.query("DELETE FROM addresses WHERE id = ? AND userId = ?", [req.params.id, req.user.id]);
  if (!result.affectedRows) return res.status(404).json({ message: "Alamat tidak ditemukan" });
  res.json({ message: "Alamat berhasil dihapus" });
};
