const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");
const { JWT_SECRET, JWT_EXPIRES_IN } = require("../config/jwt");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function signToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

function publicUser(u) {
  return { id: u.id, name: u.name, email: u.email, phone: u.phone, role: u.role, createdAt: u.createdAt };
}

// POST /api/auth/register  (role selalu 'customer')
exports.register = async (req, res) => {
  const { name, email, password, phone = null } = req.body;
  const errors = [];
  if (typeof name !== "string" || name.trim() === "") errors.push("name wajib diisi");
  if (typeof email !== "string" || !EMAIL_RE.test(email)) errors.push("email tidak valid");
  if (typeof password !== "string" || password.length < 6) errors.push("password minimal 6 karakter");
  if (phone !== null && (typeof phone !== "string" || phone.length > 20)) errors.push("phone maksimal 20 karakter");
  if (errors.length) return res.status(400).json({ message: "Data tidak valid", errors });

  const cleanEmail = email.trim().toLowerCase();
  const [exists] = await db.query("SELECT id FROM users WHERE email = ?", [cleanEmail]);
  if (exists.length) return res.status(409).json({ message: "Email sudah terdaftar" });

  const hash = await bcrypt.hash(password, 10);
  const [result] = await db.query(
    "INSERT INTO users (name, email, password, phone) VALUES (?, ?, ?, ?)",
    [name.trim(), cleanEmail, hash, phone]
  );
  const [rows] = await db.query("SELECT * FROM users WHERE id = ?", [result.insertId]);
  res.status(201).json({
    message: "Registrasi berhasil",
    data: { user: publicUser(rows[0]), token: signToken(rows[0]) },
  });
};

// POST /api/auth/login
exports.login = async (req, res) => {
  const { email, password } = req.body;
  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ message: "email dan password wajib diisi" });
  }
  const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [email.trim().toLowerCase()]);
  const user = rows[0];
  const ok = user && (await bcrypt.compare(password, user.password));
  if (!ok) return res.status(401).json({ message: "Email atau password salah" });

  res.json({ message: "Login berhasil", data: { user: publicUser(user), token: signToken(user) } });
};

// GET /api/auth/me
exports.me = async (req, res) => {
  const [rows] = await db.query("SELECT * FROM users WHERE id = ?", [req.user.id]);
  if (!rows.length) return res.status(404).json({ message: "User tidak ditemukan" });
  res.json({ data: publicUser(rows[0]) });
};
