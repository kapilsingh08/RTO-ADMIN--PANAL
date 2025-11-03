const express = require('express');
const router = express.Router();
const tableController = require('../controller/tableController');

router.post('/', tableController.createTable); // POST /tables

module.exports = router;