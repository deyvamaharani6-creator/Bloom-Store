const express = require("express");
const controller = require("../controllers/productController");
const occasionController = require("../controllers/occasionController");
const { authenticate, requireAdmin } = require("../middlewares/auth");

const router = express.Router();

router.get("/", controller.getAll);
router.get("/:id/occasions", occasionController.listForProduct);
router.get("/:id", controller.getById);
router.post("/", authenticate, requireAdmin, controller.create);
router.put("/:id", authenticate, requireAdmin, controller.update);
router.delete("/:id", authenticate, requireAdmin, controller.remove);
router.post("/:id/occasions", authenticate, requireAdmin, occasionController.attach);
router.delete("/:id/occasions/:occasionId", authenticate, requireAdmin, occasionController.detach);

module.exports = router;
