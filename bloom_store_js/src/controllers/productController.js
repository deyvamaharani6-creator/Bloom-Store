const db = require("../config/db");

const SELECT_PRODUCT = `
  SELECT p.*, c.name AS categoryName
  FROM products p
  JOIN categories c ON c.id = p.categoryId
`;

// Validasi field produk. partial = true untuk update (field boleh tidak dikirim)
function validate(body, partial) {
  const errors = [];
  const has = (k) => body[k] !== undefined;

  if (!partial || has("name")) {
    if (typeof body.name !== "string" || body.name.trim() === "") {
      errors.push("name wajib diisi");
    } else if (body.name.length > 150) {
      errors.push("name maksimal 150 karakter");
    }
  }
  if (!partial || has("price")) {
    const price = Number(body.price);
    if (body.price === undefined || body.price === null || body.price === "" || !Number.isFinite(price) || price < 0) {
      errors.push("price wajib berupa angka >= 0");
    }
  }
  if (has("stock")) {
    const stock = Number(body.stock);
    if (!Number.isInteger(stock) || stock < 0) {
      errors.push("stock harus bilangan bulat >= 0");
    }
  }
  if (!partial || has("categoryId")) {
    const cid = Number(body.categoryId);
    if (!Number.isInteger(cid) || cid <= 0) {
      errors.push("categoryId wajib berupa angka yang valid");
    }
  }
  if (has("imageUrl") && body.imageUrl !== null && typeof body.imageUrl !== "string") {
    errors.push("imageUrl harus berupa teks atau null");
  }
  return errors;
}

// GET /api/products?categoryId=1&occasionId=2&search=mawar&page=1&limit=10
exports.getAll = async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
  const offset = (page - 1) * limit;

  const where = [];
  const params = [];
  if (req.query.categoryId) {
    where.push("p.categoryId = ?");
    params.push(Number(req.query.categoryId));
  }
  if (req.query.occasionId) {
    where.push(
      "EXISTS (SELECT 1 FROM product_occasions po WHERE po.productId = p.id AND po.occasionId = ?)"
    );
    params.push(Number(req.query.occasionId));
  }
  if (req.query.search) {
    where.push("p.name LIKE ?");
    params.push(`%${req.query.search}%`);
  }
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const [rows] = await db.query(
    `${SELECT_PRODUCT} ${whereSql} ORDER BY p.createdAt DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );
  const [[{ total }]] = await db.query(
    `SELECT COUNT(*) AS total FROM products p ${whereSql}`,
    params
  );

  res.json({
    data: rows,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
};

// GET /api/products/:id
exports.getById = async (req, res) => {
  const [rows] = await db.query(`${SELECT_PRODUCT} WHERE p.id = ?`, [
    req.params.id,
  ]);
  if (rows.length === 0) {
    return res.status(404).json({ message: "Produk tidak ditemukan" });
  }
  res.json({ data: rows[0] });
};

// POST /api/products
exports.create = async (req, res) => {
  const errors = validate(req.body, false);
  if (errors.length) return res.status(400).json({ message: "Data tidak valid", errors });

  const {
    name,
    description = null,
    price,
    stock = 0,
    categoryId,
    imageUrl = null,
  } = req.body;

  const [result] = await db.query(
    `INSERT INTO products (name, description, price, stock, categoryId, imageUrl)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [name.trim(), description, Number(price), Number(stock), Number(categoryId), imageUrl]
  );
  const [rows] = await db.query(`${SELECT_PRODUCT} WHERE p.id = ?`, [
    result.insertId,
  ]);
  res.status(201).json({ message: "Produk berhasil dibuat", data: rows[0] });
};

// PUT /api/products/:id  (boleh kirim sebagian field saja)
exports.update = async (req, res) => {
  const errors = validate(req.body, true);
  if (errors.length) return res.status(400).json({ message: "Data tidak valid", errors });

  const allowed = ["name", "description", "price", "stock", "categoryId", "imageUrl"];
  const fields = [];
  const values = [];
  for (const key of allowed) {
    if (req.body[key] !== undefined) {
      fields.push(`${key} = ?`);
      const v = req.body[key];
      values.push(["price", "stock", "categoryId"].includes(key) ? Number(v) : key === "name" ? v.trim() : v);
    }
  }
  if (fields.length === 0) {
    return res.status(400).json({ message: "Tidak ada data yang diubah" });
  }

  const [result] = await db.query(
    `UPDATE products SET ${fields.join(", ")} WHERE id = ?`,
    [...values, req.params.id]
  );
  if (result.affectedRows === 0) {
    return res.status(404).json({ message: "Produk tidak ditemukan" });
  }
  const [rows] = await db.query(`${SELECT_PRODUCT} WHERE p.id = ?`, [
    req.params.id,
  ]);
  res.json({ message: "Produk berhasil diubah", data: rows[0] });
};

// DELETE /api/products/:id
// Gagal dengan 409 kalau produk sudah pernah dipesan (order_items ON DELETE RESTRICT)
exports.remove = async (req, res) => {
  const [result] = await db.query("DELETE FROM products WHERE id = ?", [
    req.params.id,
  ]);
  if (result.affectedRows === 0) {
    return res.status(404).json({ message: "Produk tidak ditemukan" });
  }
  res.json({ message: "Produk berhasil dihapus" });
};
