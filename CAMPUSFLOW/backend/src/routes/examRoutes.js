
const express = require("express");
const router = express.Router();
const { pool } = require("../config/db");

// Get all exams
router.get("/", async (req, res) => {
  try {
    const [exams] = await pool.query(
      "SELECT * FROM exams ORDER BY exam_date ASC"
    );

    res.json({ success: true, data: exams });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// Add exam
router.post("/", async (req, res) => {
  try {
    const { subject, exam_date, exam_time, room } = req.body;

    const [result] = await pool.query(
      "INSERT INTO exams (subject, exam_date, exam_time, room) VALUES (?, ?, ?, ?)",
      [subject, exam_date, exam_time, room]
    );

    res.json({ success: true, id: result.insertId });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// Update exam
router.put("/:id", async (req, res) => {
  try {
    const { subject, exam_date, exam_time, room } = req.body;

    await pool.query(
      "UPDATE exams SET subject=?, exam_date=?, exam_time=?, room=? WHERE id=?",
      [subject, exam_date, exam_time, room, req.params.id]
    );

    res.json({ success: true, message: "Exam updated" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// Delete exam
router.delete("/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM exams WHERE id=?", [req.params.id]);

    res.json({ success: true, message: "Exam deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
