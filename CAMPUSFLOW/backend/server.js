
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const studentRoutes = require("./src/routes/studentRoutes");
const noticeRoutes = require("./src/routes/noticeRoutes");
const examRoutes = require("./src/routes/examRoutes");
const classroomRoutes = require("./src/routes/classroomRoutes");
const resultRoutes = require("./src/routes/resultRoutes");
const attendanceRoutes = require("./src/routes/attendanceRoutes");

const { testConnection } = require("./src/config/db");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "CampusFlow Student Management API is running",
    endpoints: [
      "/api/students",
      "/api/notices",
      "/api/exams",
      "/api/classrooms",
      "/api/results"
    ]
  });
});

// API Routes
app.use("/api/students", studentRoutes);
app.use("/api/notices", noticeRoutes);
app.use("/api/exams", examRoutes);
app.use("/api/classrooms", classroomRoutes);
app.use("/api/results", resultRoutes);
app.use("/api/attendance", attendanceRoutes);
// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found"
  });
});

// Error Handler
app.use((err, req, res, next) => {
  console.error(err);

  res.status(500).json({
    success: false,
    message: "Internal server error"
  });
});

async function startServer() {
  console.log("DB_HOST received:", JSON.stringify(process.env.DB_HOST));
  console.log("DB_PORT received:", process.env.DB_PORT);
  try {
    await testConnection();

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error(
      "Could not start server. Check your MySQL settings.",
      error.message
    );

    process.exit(1);
  }
}

startServer();
