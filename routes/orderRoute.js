const express = require('express');
const router = express.Router();
const orderController=require("../controller/orderController");

router.post('/', orderController.createOrder);
router.get('/:id', orderController.getOrder);
router.put('/:id/status', orderController.updateOrderStatus);

module.exports = router;
