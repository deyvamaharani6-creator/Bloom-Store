const express = require("express");
const { notFound, errorHandler } = require("./middlewares/errorHandler");

const app = express();

// Izinkan Flutter Web yang berjalan di localhost mengakses API lokal.
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  }
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

app.use(express.json());
// Express 5: req.body bernilai undefined kalau request tanpa body
app.use((req, _res, next) => {
  if (req.body === undefined) req.body = {};
  next();
});

app.get("/", (_req, res) => {
  res.json({ message: "Bloom Store API berjalan" });
});

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/categories", require("./routes/categoryRoutes"));
app.use("/api/products", require("./routes/productRoutes"));
app.use("/api/occasions", require("./routes/occasionRoutes"));
app.use("/api/addresses", require("./routes/addressRoutes"));
app.use("/api/cart", require("./routes/cartRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));
app.use("/api/payments", require("./routes/paymentRoutes"));
app.use("/api/wishlist", require("./routes/wishlistRoutes"));

app.use(notFound);
app.use(errorHandler);

// Listen hanya saat jalan lokal, bukan di Vercel
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`Server jalan di port ${PORT}`));
}

module.exports = app;
