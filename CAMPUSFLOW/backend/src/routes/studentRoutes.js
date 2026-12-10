const express = require("express");
const router = express.Router();
const {
  createStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent
} = require("../controllers/studentController");

router.post("/", createStudent);          // Register student
router.get("/", getAllStudents);          // Retrieve all students
router.get("/:id", getStudentById);       // Retrieve one student
router.put("/:id", updateStudent);        // Update student
router.delete("/:id", deleteStudent);     // Delete student

module.exports = router;