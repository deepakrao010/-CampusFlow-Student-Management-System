
const express = require("express");
const router = express.Router();
const { pool } = require("../config/db");

// Get all notices
router.get("/", async (req, res) => {
  try {
    const [results] = await pool.query(
      "SELECT * FROM notices ORDER BY id DESC"
    );

    res.json({ success: true, data: results });
  } catch (err) {
    console.error("Get notices error:", err);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

// Add a notice
router.post("/", async (req, res) => {
  try {
    const { title, message } = req.body;

    if (!title || !message) {
      return res.status(400).json({
        success: false,
        message: "Title and message are required",
      });
    }

    const [result] = await pool.query(
      "INSERT INTO notices (title, message) VALUES (?, ?)",
      [title, message]
    );

    res.status(201).json({
      success: true,
      message: "Notice added successfully",
      id: result.insertId,
    });
  } catch (err) {
    console.error("Add notice error:", err);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

// Delete a notice
router.delete("/:id", async (req, res) => {
  try {
    const [result] = await pool.query(
      "DELETE FROM notices WHERE id = ?",
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Notice not found",
      });
    }

    res.json({
      success: true,
      message: "Notice deleted successfully",
    });
  } catch (err) {
    console.error("Delete notice error:", err);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

module.exports = router;
