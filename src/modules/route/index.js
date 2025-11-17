// src/modules/route/index.js
const express = require('express');
const router = express.Router();

// === CONTROLLERS ===
const attendanceController = require('../attendance/controller/attendance.controller');
const holidayController = require('../holiday/controller/holiday.controller');
const leaveRequestController = require('../leave-request/controller/leave-request.controller');
const userController = require('../user/controller/user.controller');
const authController = require('../auth/controller/auth.controller');
const activityLogService = require('../activity-log/service/activity-log.service');

// === MIDDLEWARE ===
const { auth } = require('../../middleware/auth.middleware');
const { activityLog } = require('../../middleware/activity-log.middleware'); // AUTO LOG!

// ========================================
// PUBLIC ROUTES (TANPA AUTH)
// ========================================
router.post('/register', activityLog, authController.register);
router.post('/login', activityLog, authController.login);

// ========================================
// PROTECTED ROUTES (PAKAI AUTH + AUTO LOG)
// ========================================

// ATTENDANCE — otomatis log clock in/out
router.post('/attendance/clock-in', auth, activityLog, attendanceController.clockIn);
router.post('/attendance/clock-out', auth, activityLog, attendanceController.clockOut);
router.get('/attendance/today', auth, attendanceController.getToday);
router.get('/attendance/history', auth, attendanceController.getHistory);

// HOLIDAY
router.post('/holiday', auth, holidayController.create);
router.get('/holiday', auth, holidayController.getAll);
router.get('/holiday/upcoming', auth, holidayController.getUpcoming);

// LEAVE REQUEST — otomatis log pengajuan + approve/reject
router.post('/leave-request', auth, activityLog, leaveRequestController.create);
router.get('/leave-request/my', auth, leaveRequestController.getMy);
router.get('/leave-request', auth, leaveRequestController.getAll);

// APPROVE & REJECT — HANYA ADMIN + AUTO LOG!
router.patch('/leave-request/:id/approve', auth, activityLog, leaveRequestController.approve);
router.patch('/leave-request/:id/reject', auth, activityLog, leaveRequestController.reject);

// USER PROFILE
router.get('/user/profile', auth, activityLog, userController.getProfile);
router.patch('/user/profile', auth, activityLog, userController.updateProfile);

// ACTIVITY LOG — hanya admin yang boleh lihat (bisa ditambah role check nanti)
router.get('/activity-log', auth, activityLogService.getLogs);

module.exports = router;