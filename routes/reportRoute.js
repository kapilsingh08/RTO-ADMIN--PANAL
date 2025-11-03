const express = require("express");
const router = express.Router();
const reportController = require("../controller/reportController");

router.get("/daily-sales", reportController.getDailySales);
router.get("/top-items", reportController.getTopItems);
router.get("/export", reportController.exportOrders);

module.exports = router;
