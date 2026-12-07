// 404 untuk route yang tidak ada
exports.notFound = (req, res) => {
  res.status(404).json({ message: `Route ${req.method} ${req.originalUrl} tidak ditemukan` });
};

// Penanganan error terpusat (Express 5 otomatis meneruskan error dari fungsi async)
exports.errorHandler = (err, _req, res, _next) => {
  if (err.statusCode) {
    return res.status(err.statusCode).json({ message: err.message });
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Body JSON tidak valid" });
  }

  switch (err.code) {
    case "ER_DUP_ENTRY":
      return res.status(409).json({ message: "Data sudah ada (nilai duplikat)" });
    case "ER_NO_REFERENCED_ROW_2":
      return res.status(400).json({ message: "Data referensi (mis. productId/categoryId) tidak ditemukan" });
    case "ER_ROW_IS_REFERENCED_2":
      return res.status(409).json({ message: "Data tidak bisa dihapus karena masih dipakai data lain" });
    case "ER_DATA_TOO_LONG":
    case "ER_TRUNCATED_WRONG_VALUE_FOR_FIELD":
    case "ER_WARN_DATA_OUT_OF_RANGE":
      return res.status(400).json({ message: "Nilai salah satu field tidak valid" });
  }

  console.error(err);
  res.status(500).json({ message: "Terjadi kesalahan pada server" });
};
