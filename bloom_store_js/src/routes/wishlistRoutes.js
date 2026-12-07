const express = require("express");
const controller = require("../controllers/wishlistController");
const { authenticate } = require("../middlewares/auth");

const router = express.Router();
router.use(authenticate);

router.get("/", controller.getAll);
router.post("/", controller.add);
router.delete("/:productId", controller.remove);

module.exports = router;
