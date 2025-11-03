const express = require('express');
const router = express.Router();
const attCtrl = require('../controller/attendanceController');

// Clock in/out endpoints (staff)
router.post('/:staffId/clock-in', attCtrl.clockIn);
router.post('/:staffId/clock-out', attCtrl.clockOut);

// Admin/manual
router.post('/:staffId', attCtrl.createOrUpdateAttendance);
router.get('/', attCtrl.getAttendance);

module.exports = router;
