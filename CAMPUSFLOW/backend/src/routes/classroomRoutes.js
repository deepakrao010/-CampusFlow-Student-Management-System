
const express = require("express");
const router = express.Router();
const { pool } = require("../config/db");

// GET all classrooms
router.get("/", async (req, res) => {
  try {
    const [data] = await pool.query(
      "SELECT * FROM classrooms ORDER BY id DESC"
    );

    res.json({
      success: true,
      data
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
});

// ADD classroom
router.post("/", async (req, res) => {
  try {
    const { room_name, building, capacity, room_type, status } = req.body;

    if (!room_name || !building || !capacity || !room_type) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields"
      });
    }

    const [result] = await pool.query(
      `INSERT INTO classrooms
      (room_name, building, capacity, room_type, status)
      VALUES (?, ?, ?, ?, ?)`,
      [room_name, building, capacity, room_type, status || "Available"]
    );

    res.status(201).json({
      success: true,
      message: "Classroom added successfully",
      id: result.insertId
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
});

// UPDATE classroom
router.put("/:id", async (req, res) => {
  try {
    const { room_name, building, capacity, room_type, status } = req.body;

    const [result] = await pool.query(
      `UPDATE classrooms
      SET room_name = ?, building = ?, capacity = ?, room_type = ?, status = ?
      WHERE id = ?`,
      [room_name, building, capacity, room_type, status, req.params.id]
    );

    res.json({
      success: true,
      message: "Classroom updated successfully",
      affectedRows: result.affectedRows
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
});

// DELETE classroom
router.delete("/:id", async (req, res) => {
  try {
    const [result] = await pool.query(
      "DELETE FROM classrooms WHERE id = ?",
      [req.params.id]
    );

    res.json({
      success: true,
      message: "Classroom deleted successfully",
      affectedRows: result.affectedRows
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
});

module.exports = router;
