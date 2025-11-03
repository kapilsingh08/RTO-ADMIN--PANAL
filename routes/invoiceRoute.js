const express = require('express');
const router = express.Router();
const invoiceController = require('../controller/invoiceController');

router.post('/', invoiceController.createInvoice);
router.get('/:id', invoiceController.getInvoice);
router.post('/:id/pay', invoiceController.addPayment);
router.put('/:id/discount', invoiceController.applyDiscount);

module.exports = router;