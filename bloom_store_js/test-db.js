const db = require("./src/config/db");

async function testConnection() {
  try {
    const connection = await db.getConnection();

    console.log("Berhasil terhubung ke database Aiven!");

    connection.release();
    await db.end();
  } catch (error) {
    console.error("Gagal terhubung ke database:", error);
  }
}

testConnection();
