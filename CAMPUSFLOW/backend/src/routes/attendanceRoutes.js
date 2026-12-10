
const express = require("express");
const router = express.Router();

const attendanceController = require("../controllers/attendanceController");

// Get all attendance
router.get("/", attendanceController.getAllAttendance);

// Mark attendance
router.post("/", attendanceController.markAttendance);

// Update attendance
router.put("/:id", attendanceController.updateAttendance);

// Delete attendance
router.delete("/:id", attendanceController.deleteAttendance);

module.exports = router;
