const db = require("../config/db");
const HttpError = require("../utils/HttpError");
const { isPositiveInt } = require("../utils/helpers");

async function getOrCreateCartId(userId) {
  await db.query("INSERT IGNORE INTO carts (userId) VALUES (?)", [userId]);
  const [rows] = await db.query("SELECT id FROM carts WHERE userId = ?", [userId]);
  return rows[0].id;
}

async function buildCart(userId) {
  const cartId = await getOrCreateCartId(userId);
  const [items] = await db.query(
    `SELECT ci.id, ci.productId, ci.quantity, p.name, p.price, p.stock, p.imageUrl,
            (p.price * ci.quantity) AS subtotal
     FROM cart_items ci
     JOIN products p ON p.id = ci.productId
     WHERE ci.cartId = ?
     ORDER BY ci.createdAt ASC`,
    [cartId]
  );
  const total = Math.round(items.reduce((sum, i) => sum + Number(i.subtotal), 0) * 100) / 100;
  return { cartId, items, totalItems: items.length, total };
}

// GET /api/cart
exports.getCart = async (req, res) => {
  res.json({ data: await buildCart(req.user.id) });
};

// POST /api/cart/items  body: { productId, quantity? }
exports.addItem = async (req, res) => {
  const { productId } = req.body;
  const quantity = req.body.quantity === undefined ? 1 : Number(req.body.quantity);
  if (!isPositiveInt(productId)) throw new HttpError(400, "productId wajib diisi");
  if (!Number.isInteger(quantity) || quantity < 1) throw new HttpError(400, "quantity harus bilangan bulat >= 1");

  const [products] = await db.query("SELECT id, name, stock FROM products WHERE id = ?", [productId]);
  if (!products.length) throw new HttpError(404, "Produk tidak ditemukan");

  const cartId = await getOrCreateCartId(req.user.id);
  const [existing] = await db.query("SELECT quantity FROM cart_items WHERE cartId = ? AND productId = ?", [
    cartId,
    productId,
  ]);
  const newQty = (existing.length ? existing[0].quantity : 0) + quantity;
  if (newQty > products[0].stock) {
    throw new HttpError(400, `Stok "${products[0].name}" tidak cukup (tersisa ${products[0].stock})`);
  }

  await db.query(
    `INSERT INTO cart_items (cartId, productId, quantity) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE quantity = VALUES(quantity)`,
    [cartId, productId, newQty]
  );
  res.status(201).json({ message: "Produk ditambahkan ke keranjang", data: await buildCart(req.user.id) });
};

// PUT /api/cart/items/:itemId  body: { quantity }
exports.updateItem = async (req, res) => {
  const quantity = Number(req.body.quantity);
  if (!Number.isInteger(quantity) || quantity < 1) throw new HttpError(400, "quantity harus bilangan bulat >= 1");

  const [rows] = await db.query(
    `SELECT ci.id, p.name, p.stock FROM cart_items ci
     JOIN carts c ON c.id = ci.cartId
     JOIN products p ON p.id = ci.productId
     WHERE ci.id = ? AND c.userId = ?`,
    [req.params.itemId, req.user.id]
  );
  if (!rows.length) throw new HttpError(404, "Item keranjang tidak ditemukan");
  if (quantity > rows[0].stock) {
    throw new HttpError(400, `Stok "${rows[0].name}" tidak cukup (tersisa ${rows[0].stock})`);
  }

  await db.query("UPDATE cart_items SET quantity = ? WHERE id = ?", [quantity, req.params.itemId]);
  res.json({ message: "Jumlah item diubah", data: await buildCart(req.user.id) });
};

// DELETE /api/cart/items/:itemId
exports.removeItem = async (req, res) => {
  const [result] = await db.query(
    `DELETE ci FROM cart_items ci
     JOIN carts c ON c.id = ci.cartId
     WHERE ci.id = ? AND c.userId = ?`,
    [req.params.itemId, req.user.id]
  );
  if (!result.affectedRows) throw new HttpError(404, "Item keranjang tidak ditemukan");
  res.json({ message: "Item dihapus dari keranjang", data: await buildCart(req.user.id) });
};

// DELETE /api/cart  (kosongkan keranjang)
exports.clear = async (req, res) => {
  await db.query(
    `DELETE ci FROM cart_items ci
     JOIN carts c ON c.id = ci.cartId
     WHERE c.userId = ?`,
    [req.user.id]
  );
  res.json({ message: "Keranjang dikosongkan" });
};
