const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../config/jwt");

// Wajib login: header "Authorization: Bearer <token>"
exports.authenticate = (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Token tidak ditemukan. Silakan login." });
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = { id: payload.id, role: payload.role };
    next();
  } catch {
    return res.status(401).json({ message: "Token tidak valid atau sudah kedaluwarsa" });
  }
};

// Dipakai setelah authenticate
exports.requireAdmin = (req, res, next) => {
  if (req.user && req.user.role === "admin") return next();
  return res.status(403).json({ message: "Hanya admin yang boleh mengakses ini" });
};
