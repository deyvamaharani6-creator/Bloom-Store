const crypto = require("crypto");
const db = require("../config/db");
const withTransaction = require("../utils/transaction");
const HttpError = require("../utils/HttpError");
const { isPositiveInt } = require("../utils/helpers");

// Alur status yang diizinkan
const TRANSITIONS = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["processing", "cancelled"],
  processing: ["shipped"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

function makeOrderCode() {
  const d = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `BLM-${d}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

async function getOrderDetail(orderId) {
  const [orders] = await db.query(
    `SELECT o.*, u.name AS customerName FROM orders o JOIN users u ON u.id = o.userId WHERE o.id = ?`,
    [orderId]
  );
  if (!orders.length) return null;
  const order = orders[0];
  const [items] = await db.query("SELECT * FROM order_items WHERE orderId = ? ORDER BY id ASC", [orderId]);
  const [payments] = await db.query("SELECT * FROM payments WHERE orderId = ? ORDER BY createdAt DESC", [orderId]);
  let address = null;
  if (order.addressId) {
    const [addr] = await db.query("SELECT * FROM addresses WHERE id = ?", [order.addressId]);
    address = addr[0] || null;
  }
  return { ...order, address, items, payments };
}

// Batalkan pesanan di dalam transaksi: kembalikan stok & sesuaikan pembayaran
async function cancelInTransaction(conn, orderId) {
  const [items] = await conn.query("SELECT productId, quantity FROM order_items WHERE orderId = ?", [orderId]);
  for (const it of items) {
    await conn.query("UPDATE products SET stock = stock + ? WHERE id = ?", [it.quantity, it.productId]);
  }
  await conn.query("UPDATE payments SET status = 'failed' WHERE orderId = ? AND status = 'pending'", [orderId]);
  await conn.query("UPDATE payments SET status = 'refunded' WHERE orderId = ? AND status = 'paid'", [orderId]);
  await conn.query("UPDATE orders SET status = 'cancelled' WHERE id = ?", [orderId]);
}

// POST /api/orders  body: { addressId, notes? }  -> checkout dari keranjang
exports.checkout = async (req, res) => {
  const { addressId, notes = null } = req.body;
  if (!isPositiveInt(addressId)) throw new HttpError(400, "addressId wajib diisi");

  const orderId = await withTransaction(async (conn) => {
    const [addr] = await conn.query("SELECT id FROM addresses WHERE id = ? AND userId = ?", [addressId, req.user.id]);
    if (!addr.length) throw new HttpError(400, "Alamat tidak ditemukan");

    const [carts] = await conn.query("SELECT id FROM carts WHERE userId = ?", [req.user.id]);
    if (!carts.length) throw new HttpError(400, "Keranjang kosong");

    // Kunci baris produk supaya stok tidak berubah selama checkout
    const [items] = await conn.query(
      `SELECT ci.productId, ci.quantity, p.name, p.price, p.stock
       FROM cart_items ci JOIN products p ON p.id = ci.productId
       WHERE ci.cartId = ? FOR UPDATE`,
      [carts[0].id]
    );
    if (!items.length) throw new HttpError(400, "Keranjang kosong");

    for (const it of items) {
      if (it.quantity > it.stock) {
        throw new HttpError(400, `Stok "${it.name}" tidak cukup (tersisa ${it.stock})`);
      }
    }
    const total = Math.round(items.reduce((s, i) => s + i.price * i.quantity, 0) * 100) / 100;

    const [order] = await conn.query(
      "INSERT INTO orders (userId, addressId, orderCode, totalAmount, notes) VALUES (?, ?, ?, ?, ?)",
      [req.user.id, addressId, makeOrderCode(), total, notes]
    );
    for (const it of items) {
      await conn.query(
        `INSERT INTO order_items (orderId, productId, productName, quantity, price, subtotal)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [order.insertId, it.productId, it.name, it.quantity, it.price, Math.round(it.price * it.quantity * 100) / 100]
      );
      await conn.query("UPDATE products SET stock = stock - ? WHERE id = ?", [it.quantity, it.productId]);
    }
    await conn.query("DELETE FROM cart_items WHERE cartId = ?", [carts[0].id]);
    return order.insertId;
  });

  res.status(201).json({ message: "Pesanan berhasil dibuat", data: await getOrderDetail(orderId) });
};

// GET /api/orders?status=pending  (customer: miliknya, admin: semua)
exports.getAll = async (req, res) => {
  const where = [];
  const params = [];
  if (req.user.role !== "admin") {
    where.push("o.userId = ?");
    params.push(req.user.id);
  }
  if (req.query.status) {
    where.push("o.status = ?");
    params.push(req.query.status);
  }
  const [rows] = await db.query(
    `SELECT o.*, u.name AS customerName FROM orders o JOIN users u ON u.id = o.userId
     ${where.length ? "WHERE " + where.join(" AND ") : ""}
     ORDER BY o.createdAt DESC`,
    params
  );
  res.json({ data: rows });
};

// GET /api/orders/:id
exports.getById = async (req, res) => {
  const order = await getOrderDetail(req.params.id);
  if (!order || (req.user.role !== "admin" && order.userId !== req.user.id)) {
    throw new HttpError(404, "Pesanan tidak ditemukan");
  }
  res.json({ data: order });
};

// POST /api/orders/:id/cancel  (customer, hanya saat status pending)
exports.cancel = async (req, res) => {
  await withTransaction(async (conn) => {
    const [rows] = await conn.query("SELECT userId, status FROM orders WHERE id = ? FOR UPDATE", [req.params.id]);
    if (!rows.length || (req.user.role !== "admin" && rows[0].userId !== req.user.id)) {
      throw new HttpError(404, "Pesanan tidak ditemukan");
    }
    if (rows[0].status !== "pending") {
      throw new HttpError(409, "Hanya pesanan berstatus pending yang bisa dibatalkan");
    }
    await cancelInTransaction(conn, req.params.id);
  });
  res.json({ message: "Pesanan dibatalkan", data: await getOrderDetail(req.params.id) });
};

// PUT /api/orders/:id/status  body: { status }  (admin)
exports.updateStatus = async (req, res) => {
  const { status } = req.body;
  if (!Object.keys(TRANSITIONS).includes(status)) throw new HttpError(400, "status tidak valid");

  await withTransaction(async (conn) => {
    const [rows] = await conn.query("SELECT status FROM orders WHERE id = ? FOR UPDATE", [req.params.id]);
    if (!rows.length) throw new HttpError(404, "Pesanan tidak ditemukan");
    if (!TRANSITIONS[rows[0].status].includes(status)) {
      throw new HttpError(409, `Status tidak bisa diubah dari ${rows[0].status} ke ${status}`);
    }
    if (status === "cancelled") {
      await cancelInTransaction(conn, req.params.id);
    } else {
      await conn.query("UPDATE orders SET status = ? WHERE id = ?", [status, req.params.id]);
    }
  });
  res.json({ message: "Status pesanan diubah", data: await getOrderDetail(req.params.id) });
};
