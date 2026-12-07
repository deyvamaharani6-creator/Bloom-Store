const db = require("../config/db");
const withTransaction = require("../utils/transaction");
const HttpError = require("../utils/HttpError");
const { isPositiveInt } = require("../utils/helpers");

const METHODS = ["bank_transfer", "e_wallet"];
const TRANSITIONS = { pending: ["paid", "failed"], paid: ["refunded"], failed: [], refunded: [] };

// POST /api/payments  body: { orderId, paymentMethod, transactionReference? }  (customer)
exports.create = async (req, res) => {
  const { orderId, paymentMethod, transactionReference = null } = req.body;
  if (!isPositiveInt(orderId)) throw new HttpError(400, "orderId wajib diisi");
  if (!METHODS.includes(paymentMethod)) {
    throw new HttpError(400, `paymentMethod harus salah satu dari: ${METHODS.join(", ")}`);
  }

  const [orders] = await db.query("SELECT id, userId, status, totalAmount FROM orders WHERE id = ?", [orderId]);
  if (!orders.length || orders[0].userId !== req.user.id) throw new HttpError(404, "Pesanan tidak ditemukan");
  if (orders[0].status !== "pending") throw new HttpError(409, "Pesanan ini tidak bisa dibayar (status bukan pending)");

  const [active] = await db.query(
    "SELECT id FROM payments WHERE orderId = ? AND status IN ('pending', 'paid')",
    [orderId]
  );
  if (active.length) throw new HttpError(409, "Pesanan ini sudah punya pembayaran yang aktif");

  const [result] = await db.query(
    "INSERT INTO payments (orderId, paymentMethod, amount, transactionReference) VALUES (?, ?, ?, ?)",
    [orderId, paymentMethod, orders[0].totalAmount, transactionReference]
  );
  const [rows] = await db.query("SELECT * FROM payments WHERE id = ?", [result.insertId]);
  res.status(201).json({ message: "Pembayaran dicatat, menunggu verifikasi admin", data: rows[0] });
};

// PUT /api/payments/:id/status  body: { status: paid|failed|refunded }  (admin)
exports.updateStatus = async (req, res) => {
  const { status } = req.body;
  if (!["paid", "failed", "refunded"].includes(status)) {
    throw new HttpError(400, "status harus paid, failed, atau refunded");
  }

  await withTransaction(async (conn) => {
    const [rows] = await conn.query("SELECT orderId, status FROM payments WHERE id = ? FOR UPDATE", [req.params.id]);
    if (!rows.length) throw new HttpError(404, "Pembayaran tidak ditemukan");
    if (!TRANSITIONS[rows[0].status].includes(status)) {
      throw new HttpError(409, `Status tidak bisa diubah dari ${rows[0].status} ke ${status}`);
    }
    if (status === "paid") {
      await conn.query("UPDATE payments SET status = 'paid', paidAt = NOW() WHERE id = ?", [req.params.id]);
      // Pembayaran terverifikasi -> pesanan otomatis dikonfirmasi
      await conn.query("UPDATE orders SET status = 'confirmed' WHERE id = ? AND status = 'pending'", [rows[0].orderId]);
    } else {
      await conn.query("UPDATE payments SET status = ? WHERE id = ?", [status, req.params.id]);
    }
  });
  const [rows] = await db.query("SELECT * FROM payments WHERE id = ?", [req.params.id]);
  res.json({ message: "Status pembayaran diubah", data: rows[0] });
};
