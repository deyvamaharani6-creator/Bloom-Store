const express = require("express");
const controller = require("../controllers/paymentController");
const { authenticate, requireAdmin } = require("../middlewares/auth");

const router = express.Router();
router.use(authenticate);

router.post("/", controller.create);
router.put("/:id/status", requireAdmin, controller.updateStatus);

module.exports = router;
