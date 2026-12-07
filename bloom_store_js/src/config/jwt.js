require("dotenv").config();

if (!process.env.JWT_SECRET) {
  throw new Error("Environment variable belum diisi: JWT_SECRET");
}

module.exports = {
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
};
