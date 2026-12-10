
const { pool: db } = require("../config/db");

const BRANCH_OPTIONS = ["B.TECH", "B.E"];
const DEPARTMENT_OPTIONS = ["AI&DS", "CSE", "IT", "FT", "AIML", "Cyber", "RA"];
const YEAR_OPTIONS = [1, 2, 3, 4];
const STATUS_OPTIONS = ["Present", "Absent", "Late"];

// Get all attendance records with dates formatted consistently
exports.getAllAttendance = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        id,
        student_id,
        student_name,
        branch,
        department,
        year,
        DATE_FORMAT(attendance_date, '%Y-%m-%d') AS attendance_date,
        status
      FROM attendance
      ORDER BY attendance_date DESC
    `);

    res.json({
      success: true,
      count: rows.length,
      data: rows
    });
  } catch (error) {
    console.error("Attendance Fetch Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch attendance",
      error: error.message
    });
  }
};

// Mark attendance or update the student's status for the selected date
exports.markAttendance = async (req, res) => {
  try {
    const {
      student_id,
      student_name,
      branch = "B.TECH",
      department,
      year = 1,
      attendance_date,
      status
    } = req.body;

    if (
      !student_id ||
      !student_name ||
      !branch ||
      !department ||
      !attendance_date ||
      !status
    ) {
      return res.status(400).json({
        success: false,
        message: "All attendance fields are required"
      });
    }

    // Validate date format and actual calendar date
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(attendance_date) ||
      new Date(`${attendance_date}T00:00:00Z`).toISOString().slice(0, 10) !== attendance_date
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance date. Use YYYY-MM-DD."
      });
    }

    if (!BRANCH_OPTIONS.includes(branch)) {
      return res.status(400).json({
        success: false,
        message: "Invalid branch"
      });
    }

    if (!DEPARTMENT_OPTIONS.includes(department)) {
      return res.status(400).json({
        success: false,
        message: "Invalid department"
      });
    }

    if (!YEAR_OPTIONS.includes(Number(year))) {
      return res.status(400).json({
        success: false,
        message: "Year must be 1, 2, 3 or 4"
      });
    }

    if (!STATUS_OPTIONS.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance status"
      });
    }

    // Check for an existing record for this student on this exact date
    const [existing] = await db.query(
      `SELECT id
       FROM attendance
       WHERE student_id = ?
       AND DATE(attendance_date) = ?`,
      [student_id, attendance_date]
    );

    if (existing.length > 0) {
      await db.query(
        `UPDATE attendance
         SET student_name = ?,
             branch = ?,
             department = ?,
             year = ?,
             status = ?
         WHERE student_id = ?
         AND DATE(attendance_date) = ?`,
        [
          student_name,
          branch,
          department,
          Number(year),
          status,
          student_id,
          attendance_date
        ]
      );

      return res.json({
        success: true,
        message: "Attendance updated for selected date",
        id: existing[0].id,
        attendance_date
      });
    }

    // Insert a separate record for a new date
    const [result] = await db.query(
      `INSERT INTO attendance
       (student_id, student_name, branch, department, year, attendance_date, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        student_id,
        student_name,
        branch,
        department,
        Number(year),
        attendance_date,
        status
      ]
    );

    res.status(201).json({
      success: true,
      message: "Attendance saved for selected date",
      id: result.insertId,
      attendance_date
    });
  } catch (error) {
    console.error("Attendance Mark Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to mark or update attendance",
      error: error.message
    });
  }
};

// Update an attendance record by ID
exports.updateAttendance = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!STATUS_OPTIONS.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance status"
      });
    }

    const [result] = await db.query(
      "UPDATE attendance SET status = ? WHERE id = ?",
      [status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Attendance record not found"
      });
    }

    res.json({
      success: true,
      message: "Attendance updated successfully"
    });
  } catch (error) {
    console.error("Attendance Update Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update attendance",
      error: error.message
    });
  }
};

// Delete an attendance record
exports.deleteAttendance = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      "DELETE FROM attendance WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Attendance record not found"
      });
    }

    res.json({
      success: true,
      message: "Attendance deleted successfully"
    });
  } catch (error) {
    console.error("Attendance Delete Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete attendance",
      error: error.message
    });
  }
};
