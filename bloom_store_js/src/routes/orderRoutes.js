const express = require("express");
const controller = require("../controllers/orderController");
const { authenticate, requireAdmin } = require("../middlewares/auth");

const router = express.Router();
router.use(authenticate);

router.post("/", controller.checkout);
router.get("/", controller.getAll);
router.get("/:id", controller.getById);
router.post("/:id/cancel", controller.cancel);
router.put("/:id/status", requireAdmin, controller.updateStatus);

module.exports = router;
