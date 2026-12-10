const { pool } = require("../config/db");

const BRANCH_OPTIONS = ["B.TECH", "B.E"];

function validStudent(body) {
  const { name, email, department, year } = body;
  const branch = body.branch || "B.TECH";

  if (!name || !email || !department || year === undefined) {
    return false;
  }

  if (!BRANCH_OPTIONS.includes(branch)) {
    return false;
  }

  if (!Number.isInteger(Number(year)) || Number(year) < 1 || Number(year) > 4) {
    return false;
  }

  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function createStudent(req, res, next) {
  try {
    if (!validStudent(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Provide name, valid email, branch (B.TECH or B.E), department and year (1 to 4)."
      });
    }

    const { name, email, department, year } = req.body;
    const branch = req.body.branch || "B.TECH";

    const [result] = await pool.execute(
      "INSERT INTO students (name, email, branch, department, year) VALUES (?, ?, ?, ?, ?)",
      [
        name.trim(),
        email.trim().toLowerCase(),
        branch,
        department.trim(),
        Number(year)
      ]
    );

    const [rows] = await pool.execute(
      "SELECT * FROM students WHERE id = ?",
      [result.insertId]
    );

    return res.status(201).json({
      success: true,
      message: "Student registered",
      data: rows[0]
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "Email already exists."
      });
    }

    next(error);
  }
}

async function getAllStudents(req, res, next) {
  try {
    const [rows] = await pool.execute(
      "SELECT * FROM students ORDER BY id DESC"
    );

    res.json({
      success: true,
      count: rows.length,
      data: rows
    });
  } catch (error) {
    next(error);
  }
}

async function getStudentById(req, res, next) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID."
      });
    }

    const [rows] = await pool.execute(
      "SELECT * FROM students WHERE id = ?",
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Student not found."
      });
    }

    res.json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    next(error);
  }
}

async function updateStudent(req, res, next) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID."
      });
    }

    if (!validStudent(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Provide name, valid email, branch (B.TECH or B.E), department and year (1 to 4)."
      });
    }

    const { name, email, department, year } = req.body;
    const branch = req.body.branch || "B.TECH";

    const [result] = await pool.execute(
      "UPDATE students SET name = ?, email = ?, branch = ?, department = ?, year = ? WHERE id = ?",
      [
        name.trim(),
        email.trim().toLowerCase(),
        branch,
        department.trim(),
        Number(year),
        id
      ]
    );

    if (result.affectedRows === 0) {
      const [check] = await pool.execute(
        "SELECT id FROM students WHERE id = ?",
        [id]
      );

      if (check.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Student not found."
        });
      }
    }

    const [rows] = await pool.execute(
      "SELECT * FROM students WHERE id = ?",
      [id]
    );

    res.json({
      success: true,
      message: "Student updated",
      data: rows[0]
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "Email already exists."
      });
    }

    next(error);
  }
}

async function deleteStudent(req, res, next) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID."
      });
    }

    const [result] = await pool.execute(
      "DELETE FROM students WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Student not found."
      });
    }

    res.json({
      success: true,
      message: "Student deleted successfully."
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent
};
