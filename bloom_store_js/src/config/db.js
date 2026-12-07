const mysql = require("mysql2/promise");
const dotenv = require("dotenv");
const fs = require("fs");
const path = require("path");

dotenv.config();

const required = ["DB_HOST", "DB_PORT", "DB_USER", "DB_PASSWORD", "DB_NAME"];
const missing = required.filter((key) => !process.env[key]);
if (missing.length > 0) {
  throw new Error(`Environment variable belum diisi: ${missing.join(", ")}`);
}

// Ambil sertifikat CA: dari env DB_CA (untuk Vercel), atau dari file ca.pem (lokal)
function loadCA() {
  if (process.env.DB_CA) {
    return process.env.DB_CA.replace(/\\n/g, "\n");
  }
  const caPath = path.join(process.cwd(), "ca.pem");
  if (!fs.existsSync(caPath)) {
    throw new Error(
      "Sertifikat CA tidak ditemukan. Taruh ca.pem di folder utama atau isi env DB_CA."
    );
  }
  return fs.readFileSync(caPath, "utf8");
}

const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: { ca: loadCA() },
  waitForConnections: true,
  connectionLimit: 5,
  queueLimit: 0,
  decimalNumbers: true, // DECIMAL (price, totalAmount, dll) jadi number, bukan string
});

module.exports = db;
