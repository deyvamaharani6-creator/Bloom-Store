// Error dengan status HTTP, dipakai di dalam controller/transaksi
class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}
module.exports = HttpError;
