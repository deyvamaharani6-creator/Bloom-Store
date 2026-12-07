const express = require("express");
const controller = require("../controllers/cartController");
const { authenticate } = require("../middlewares/auth");

const router = express.Router();
router.use(authenticate);

router.get("/", controller.getCart);
router.delete("/", controller.clear);
router.post("/items", controller.addItem);
router.put("/items/:itemId", controller.updateItem);
router.delete("/items/:itemId", controller.removeItem);

module.exports = router;
