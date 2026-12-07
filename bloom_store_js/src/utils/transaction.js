const db = require("../config/db");

// Jalankan fn(conn) di dalam transaksi. Commit kalau sukses, rollback kalau error.
module.exports = async function withTransaction(fn) {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};
