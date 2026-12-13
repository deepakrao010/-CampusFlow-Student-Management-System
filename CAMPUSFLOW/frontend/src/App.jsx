
import React, { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  DoorOpen,
  ClipboardList,
  ClipboardCheck,
  MessageSquare,
  GraduationCap,
  Bell,
  Settings,
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Menu,
  Download,
  BookOpen,
  Clock,
  UserRound,
  LogOut,
  Send,
  CheckCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import "./styles.css";

const API = "https://campusflow-student-management-system-g8y3.onrender.com/api/students";
const NOTICE_API = "https://campusflow-student-management-system-g8y3.onrender.com/api/notices";
const EXAM_API = "https://campusflow-student-management-system-g8y3.onrender.com/api/exams";
const CLASSROOM_API = "https://campusflow-student-management-system-g8y3.onrender.com/api/classrooms";
const ATTENDANCE_API = "https://campusflow-student-management-system-g8y3.onrender.com/api/attendance";
const RESULTS_API = "https://campusflow-student-management-system-g8y3.onrender.com/api/results";

const BRANCH_OPTIONS = ["B.TECH", "B.E"];
const DEPARTMENT_OPTIONS = ["AI&DS", "CSE", "IT", "FT", "Cyber", "AIML", "RA"];

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Students", icon: Users },
  { name: "Attendance", icon: ClipboardCheck },
  { name: "Exam Date", icon: CalendarDays },
  { name: "Class Room", icon: DoorOpen },
  { name: "Notice Board", icon: ClipboardList },
  { name: "Messages", icon: MessageSquare },
  { name: "Results", icon: GraduationCap },
  { name: "Notifications", icon: Bell },
  { name: "Settings", icon: Settings },
];

const emptyStudent = {
  name: "",
  email: "",
  branch: "B.TECH",
  department: "AI&DS",
  year: "1",
};


const classes = [
  { subject: "Artificial Intelligence", teacher: "Faculty 1", room: "Room 201", time: "09:00 AM" },
  { subject: "Data Science", teacher: "Faculty 2", room: "Room 202", time: "11:00 AM" },
  { subject: "Web Development", teacher: "Faculty 3", room: "Lab 1", time: "02:00 PM" },
];

const initialNotices = [
  { title: "Semester Examination Schedule", description: "Check the upcoming examination dates.", date: "Dec 09, 2026" },
  { title: "Project Submission", description: "Submit project reports to your department.", date: "Dec 12, 2026" },
  { title: "College Announcement", description: "Check the notice board for new announcements.", date: "Dec 15, 2026" },
];

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [form, setForm] = useState(emptyStudent);
  const [mobileSidebar, setMobileSidebar] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [notices, setNotices] = useState([]);
  const [noticeLoading, setNoticeLoading] = useState(false);
  const [exams, setExams] = useState([]);
  const [examLoading, setExamLoading] = useState(false);
  const [classrooms, setClassrooms] = useState([]);
const [classroomLoading, setClassroomLoading] = useState(false);
const [editingClassroom, setEditingClassroom] = useState(null);
const [results, setResults] = useState([]);
const [resultForm, setResultForm] = useState({
  student_id: "",
  subject: "",
  marks_obtained: "",
  total_marks: "100",
  grade: ""
});
const [loadingResults, setLoadingResults] = useState(false);
const [resultsError, setResultsError] = useState("");
const [attendance, setAttendance] = useState([]);
const [attendanceLoading, setAttendanceLoading] = useState(false);
const [attendanceBranch, setAttendanceBranch] = useState("B.TECH");
const [attendanceDepartment, setAttendanceDepartment] = useState("AI&DS");
const [attendanceYear, setAttendanceYear] = useState("2");
const [attendanceDate, setAttendanceDate] = useState(new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }));
const [attendanceStatus, setAttendanceStatus] = useState("Present");

const [classroomForm, setClassroomForm] = useState({
  room_name: "",
  building: "",
  capacity: "",
  room_type: "Classroom",
  status: "Available",
});
  const [examForm, setExamForm] = useState({
    subject: "",
    exam_date: "",
    exam_time: "",
    room: "",
  });
  const [editingExam, setEditingExam] = useState(null);
  const [noticeForm, setNoticeForm] = useState({ title: "", description: "" });
  const [messageText, setMessageText] = useState("");
  const [messages, setMessages] = useState([]);
  const [settings, setSettings] = useState({
    institution: "STUDY Institute",
    adminName: "Administrator",
    email: "admin@study.edu",
    emailNotifications: true,
    darkMode: true,
  });

  const showToast = (text) => {
    setToast(text);
    setTimeout(() => setToast(""), 3000);
  };

  const loadStudents = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(API);
      if (!response.ok) throw new Error("Unable to fetch students from the backend.");

      const result = await response.json();
      setStudents(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.message || "Backend connection failed.");
    } finally {
      setLoading(false);
    }
  };

  const loadAttendance = async () => {
    setAttendanceLoading(true);
    try {
      const response = await fetch(ATTENDANCE_API);
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to fetch attendance.");
      }
      setAttendance(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      showToast(err.message || "Attendance API connection failed.");
    } finally {
      setAttendanceLoading(false);
    }
  };

  const markStudentAttendance = async (student, status) => {
    try {
      const response = await fetch(ATTENDANCE_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student_id: Number(student.id),
          student_name: student.name,
          department: attendanceDepartment,
          branch: attendanceBranch,
          year: Number(attendanceYear),
          attendance_date: attendanceDate,
          status
        })
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to mark attendance.");
      }
      await loadAttendance();
      showToast(`${student.name}: ${status} saved.`);
    } catch (err) {
      showToast(err.message || "Attendance save failed. This student may already have attendance for this date.");
    }
  };

  const updateAttendanceStatus = async (record, status) => {
    try {
      const response = await fetch(`${ATTENDANCE_API}/${record.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Unable to update attendance.");
      await loadAttendance();
      showToast("Attendance updated.");
    } catch (err) {
      showToast(err.message || "Attendance update failed.");
    }
  };

  const deleteAttendanceRecord = async (record) => {
    if (!window.confirm(`Delete attendance for ${record.student_name}?`)) return;
    try {
      const response = await fetch(`${ATTENDANCE_API}/${record.id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Unable to delete attendance.");
      await loadAttendance();
      showToast("Attendance record deleted.");
    } catch (err) {
      showToast(err.message || "Attendance delete failed.");
    }
  };

  const loadExams = async () => {
    setExamLoading(true);
    try {
      const response = await fetch(EXAM_API);
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to fetch exams.");
      }
      setExams(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      showToast(err.message || "Exam API connection failed.");
    } finally {
      setExamLoading(false);
    }
  };
  const loadClassrooms = async () => {
  setClassroomLoading(true);

  try {
    const response = await fetch(CLASSROOM_API);
    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Unable to load classrooms.");
    }

    setClassrooms(Array.isArray(result.data) ? result.data : []);
  } catch (err) {
    showToast(err.message || "Classroom API connection failed.");
  } finally {
    setClassroomLoading(false);
  }
};

const resetClassroomForm = () => {
  setClassroomForm({
    room_name: "",
    building: "",
    capacity: "",
    room_type: "Classroom",
    status: "Available",
  });

  setEditingClassroom(null);
};

const openEditClassroom = (room) => {
  setEditingClassroom(room);

  setClassroomForm({
    room_name: room.room_name || "",
    building: room.building || "",
    capacity: String(room.capacity || ""),
    room_type: room.room_type || "Classroom",
    status: room.status || "Available",
  });
};

const saveClassroom = async (event) => {
  event.preventDefault();

  if (
    !classroomForm.room_name.trim() ||
    !classroomForm.building.trim() ||
    !classroomForm.capacity ||
    !classroomForm.room_type
  ) {
    showToast("Please fill in all classroom details.");
    return;
  }

  const payload = {
    room_name: classroomForm.room_name.trim(),
    building: classroomForm.building.trim(),
    capacity: Number(classroomForm.capacity),
    room_type: classroomForm.room_type,
    status: classroomForm.status,
  };

  try {
    const response = await fetch(
      editingClassroom
        ? `${CLASSROOM_API}/${editingClassroom.id}`
        : CLASSROOM_API,
      {
        method: editingClassroom ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Unable to save classroom.");
    }

    resetClassroomForm();
    await loadClassrooms();

    showToast(
      editingClassroom
        ? "Classroom updated successfully."
        : "Classroom saved to MySQL."
    );
  } catch (err) {
    showToast(err.message || "Failed to save classroom.");
  }
};

const deleteClassroom = async (room) => {
  const confirmed = window.confirm(
    `Delete classroom ${room.room_name}?`
  );

  if (!confirmed) return;

  try {
    const response = await fetch(
      `${CLASSROOM_API}/${room.id}`,
      {
        method: "DELETE",
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Unable to delete classroom.");
    }

    await loadClassrooms();
    showToast("Classroom deleted successfully.");
  } catch (err) {
    showToast(err.message || "Failed to delete classroom.");
  }
};

  const loadNotices = async () => {
    setNoticeLoading(true);

    try {
      const response = await fetch(NOTICE_API);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error("Unable to fetch notices.");
      }

      setNotices(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      showToast(err.message || "Notice API connection failed.");
    } finally {
      setNoticeLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
    loadNotices();
    loadExams();
    loadClassrooms();
    loadAttendance();
  }, []);

  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const searchValue = search.toLowerCase();
      const matchesSearch =
        String(student.name || "").toLowerCase().includes(searchValue) ||
        String(student.email || "").toLowerCase().includes(searchValue) ||
        String(student.branch || "B.TECH").toLowerCase().includes(searchValue) ||
        String(student.department || "").toLowerCase().includes(searchValue) ||
        String(student.id || "").includes(searchValue);

      const matchesDepartment =
        departmentFilter === "All" ||
        student.department === departmentFilter;

      return matchesSearch && matchesDepartment;
    });
  }, [students, search, departmentFilter]);

  const openAddModal = () => {
    setEditingStudent(null);
    setForm(emptyStudent);
    setModalOpen(true);
  };

  const openEditModal = (student) => {
    setEditingStudent(student);
    setForm({
      name: student.name || "",
      email: student.email || "",
      branch: student.branch || "B.TECH",
      department: student.department || "AI&DS",
      year: String(student.year || 1),
    });
    setModalOpen(true);
  };

  const saveStudent = async (event) => {
    event.preventDefault();

    if (!form.name.trim() || !form.email.trim()) {
      showToast("Please enter the student's name and email.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      branch: form.branch,
      department: form.department,
      year: Number(form.year),
    };

    try {
      const url = editingStudent
        ? `${API}/${editingStudent.id}`
        : API;

      const response = await fetch(url, {
        method: editingStudent ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || "Unable to save student.");
      }

      setModalOpen(false);
      setForm(emptyStudent);
      setEditingStudent(null);
      await loadStudents();
      showToast(editingStudent ? "Student updated successfully." : "Student added successfully.");
    } catch (err) {
      showToast(err.message || "Could not save student. Check backend.");
    }
  };

  const deleteStudent = async (student) => {
    const confirmed = window.confirm(`Delete ${student.name} from the database?`);
    if (!confirmed) return;

    try {
      const response = await fetch(`${API}/${student.id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || "Unable to delete student.");
      }

      await loadStudents();
      showToast("Student deleted successfully.");
    } catch (err) {
      showToast(err.message || "Could not delete student.");
    }
  };

  const exportStudents = () => {
    if (!students.length) {
      showToast("There are no student records to export.");
      return;
    }

    const header = ["ID", "Name", "Email", "Branch", "Department", "Year"];
    const rows = students.map((student) => [
      student.id,
      student.name,
      student.email,
      student.branch || "B.TECH",
      student.department,
      student.year,
    ]);

    const csv = [header, ...rows]
      .map((row) => row.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "students.csv";
    link.click();
    URL.revokeObjectURL(url);
    showToast("Student CSV exported.");
  };

  const addNotice = async (event) => {
    event.preventDefault();

    if (!noticeForm.title.trim() || !noticeForm.description.trim()) {
      showToast("Enter the notice title and description.");
      return;
    }

    try {
      const response = await fetch(NOTICE_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: noticeForm.title.trim(),
          message: noticeForm.description.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to add notice.");
      }

      setNoticeForm({ title: "", description: "" });
      await loadNotices();
      showToast("Notice saved to MySQL successfully.");
    } catch (err) {
      showToast(err.message || "Failed to save notice.");
    }
  };

  const deleteNotice = async (notice) => {
    const confirmed = window.confirm(`Delete notice "${notice.title}"?`);
    if (!confirmed) return;

    try {
      const response = await fetch(`${NOTICE_API}/${notice.id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to delete notice.");
      }

      await loadNotices();
      showToast("Notice deleted successfully.");
    } catch (err) {
      showToast(err.message || "Failed to delete notice.");
    }
  };

  const resetExamForm = () => {
    setExamForm({ subject: "", exam_date: "", exam_time: "", room: "" });
    setEditingExam(null);
  };

  const openEditExam = (exam) => {
    // MySQL DATE values arrive as UTC timestamps; convert them to India local date for the form.
    const dateValue = new Date(exam.exam_date).toLocaleDateString("en-CA", {
      timeZone: "Asia/Kolkata",
    });
    setEditingExam(exam);
    setExamForm({
      subject: exam.subject || "",
      exam_date: dateValue,
      exam_time: String(exam.exam_time || "").slice(0, 5),
      room: exam.room || "",
    });
  };

  const saveExam = async (event) => {
    event.preventDefault();
    if (!examForm.subject.trim() || !examForm.exam_date || !examForm.exam_time || !examForm.room.trim()) {
      showToast("Please fill in all exam details.");
      return;
    }

    try {
      const response = await fetch(editingExam ? `${EXAM_API}/${editingExam.id}` : EXAM_API, {
        method: editingExam ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: examForm.subject.trim(),
          exam_date: examForm.exam_date,
          exam_time: examForm.exam_time,
          room: examForm.room.trim(),
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to save exam.");
      }
      resetExamForm();
      await loadExams();
      showToast(editingExam ? "Exam updated in MySQL." : "Exam saved to MySQL.");
    } catch (err) {
      showToast(err.message || "Failed to save exam.");
    }
  };

  const deleteExam = async (exam) => {
    if (!window.confirm(`Delete the ${exam.subject} exam from the database?`)) return;
    try {
      const response = await fetch(`${EXAM_API}/${exam.id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to delete exam.");
      }
      await loadExams();
      showToast("Exam deleted successfully.");
    } catch (err) {
      showToast(err.message || "Failed to delete exam.");
    }
  };

  const examDateParts = (examDate) => {
    const date = new Date(examDate);
    return {
      day: date.toLocaleDateString("en-IN", { day: "2-digit", timeZone: "Asia/Kolkata" }),
      month: date.toLocaleDateString("en-IN", { month: "short", timeZone: "Asia/Kolkata" }),
    };
  };

  const sendMessage = (event) => {
    event.preventDefault();
    if (!messageText.trim()) return;

    setMessages([
      { text: messageText, time: new Date().toLocaleString() },
      ...messages,
    ]);
    setMessageText("");
    showToast("Message added to your message list.");
  };

  const pageTitle = activePage === "Dashboard" ? "Dashboard Overview" : activePage;

  const PageHeading = ({ title, subtitle }) => (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
    </div>
  );

  const StatCard = ({ title, value, note, icon: Icon }) => (
    <div className="stat-card">
      <div className="stat-card-top">
        <span>{title}</span>
        <div className="stat-icon"><Icon size={20} /></div>
      </div>
      <h2>{value}</h2>
      <p>{note}</p>
    </div>
  );

const fetchResults = async () => {
  try {
    setLoadingResults(true);
    setResultsError("");

    const response = await fetch("http://localhost:5000/api/results");
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch results");
    }

    setResults(data.data || []);
  } catch (error) {
    setResultsError(error.message);
  } finally {
    setLoadingResults(false);
  }
};

useEffect(() => {
  fetchResults();
}, []);

const handleAddResult = async (e) => {
  e.preventDefault();

  try {
    const response = await fetch("http://localhost:5000/api/results", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        ...resultForm,
        student_id: Number(resultForm.student_id),
        marks_obtained: Number(resultForm.marks_obtained),
        total_marks: Number(resultForm.total_marks)
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to add result");
    }

    alert("Result added successfully!");

    setResultForm({
      student_id: "",
      subject: "",
      marks_obtained: "",
      total_marks: "100",
      grade: ""
    });

    fetchResults();
  } catch (error) {
    alert(error.message);
  }
};

const handleDeleteResult = async (id) => {
  if (!window.confirm("Are you sure you want to delete this result?")) {
    return;
  }

  try {
    const response = await fetch(
      `http://localhost:5000/api/results/${id}`,
      { method: "DELETE" }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to delete result");
    }

    fetchResults();
  } catch (error) {
    alert(error.message);
  }
};


  const renderDashboard = () => (
    <>
      <PageHeading
        title="Dashboard Overview"
        subtitle="Welcome back. Here is your institution's overview."
      />

      <div className="stats-grid">
        <StatCard title="Total Students" value={students.length} note="Live database count" icon={Users} />
        <StatCard title="Departments" value={new Set(students.map((s) => s.department)).size} note="From student records" icon={BookOpen} />
        <StatCard title="Exam Schedule" value={exams.length} note="Live MySQL exam records" icon={CalendarDays} />
        <StatCard
  title="Class Rooms"
  value={classrooms.length}
  note="Live MySQL classroom records"
  icon={DoorOpen}
/>
      </div>

      <div className="dashboard-grid">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h2>Student Statistics</h2>
              <p>Student count by academic year</p>
            </div>
          </div>

          <div className="bar-chart">
            {[1, 2, 3, 4].map((year) => {
              const count = students.filter((s) => Number(s.year) === year).length;
              const maxCount = Math.max(1, ...[1, 2, 3, 4].map((y) => students.filter((s) => Number(s.year) === y).length));
              return (
                <div className="chart-column" key={year}>
                  <span className="chart-value">{count}</span>
                  <div className="chart-bar-wrap">
                    <div className="chart-bar" style={{ height: `${Math.max(8, (count / maxCount) * 100)}%` }} />
                  </div>
                  <span className="chart-label">Year {year}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <h2>Notice Board</h2>
              <p>Latest announcements</p>
            </div>
            <button className="text-button" onClick={() => setActivePage("Notice Board")}>View all</button>
          </div>
          {notices.slice(0, 3).map((notice, index) => (
            <div className="notice-item" key={index}>
              <div className="notice-dot" />
              <div>
                <h3>{notice.title}</h3>
                <p>{notice.message || notice.description}</p>
                <small>{notice.date}</small>
              </div>
            </div>
          ))}
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <h2>Class Rooms</h2>
              <p>Live classroom information</p>
            </div>
            <button className="text-button" onClick={() => setActivePage("Class Room")}>
              View all
            </button>
          </div>

          {classrooms.slice(0, 3).map((room) => (
            <div className="schedule-item" key={room.id}>
              <div className="schedule-time">
                <DoorOpen size={16} />
                {room.status}
              </div>
              <div>
                <h3>{room.room_name}</h3>
                <p>{room.building} · Capacity {room.capacity}</p>
              </div>
            </div>
          ))}

          {classrooms.length === 0 && (
            <p className="empty-state">No classrooms added yet.</p>
          )}
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <h2>Exam Schedule</h2>
              <p>Upcoming examinations</p>
            </div>
            <button className="text-button" onClick={() => setActivePage("Exam Date")}>View all</button>
          </div>
          {exams.slice(0, 3).map((exam) => {
            const dateParts = examDateParts(exam.exam_date);
            return (
              <div className="exam-item" key={exam.id}>
                <div className="exam-date-box">
                  <strong>{dateParts.day}</strong>
                  <span>{dateParts.month}</span>
                </div>
                <div>
                  <h3>{exam.subject}</h3>
                  <p>{String(exam.exam_time).slice(0, 5)} · {exam.room}</p>
                </div>
              </div>
            );
          })}
          {exams.length === 0 && <p className="empty-state">No exams added yet.</p>}
        </div>
      </div>

      <div className="panel recent-panel">
        <div className="panel-heading">
          <div>
            <h2>Recent Student Records</h2>
            <p>Students retrieved from your MySQL database</p>
          </div>
          <button className="primary-button" onClick={() => setActivePage("Students")}>Manage Students</button>
        </div>
        <StudentTable rows={students.slice(0, 5)} compact />
      </div>
    </>
  );

  const StudentTable = ({ rows, compact = false }) => (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Student</th>
            <th>Email</th>
            <th>Branch</th>
            <th>Department</th>
            <th>Year</th>
            {!compact && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((student) => (
            <tr key={student.id}>
              <td>
                <div className="student-cell">
                  <div className="student-avatar">{String(student.name || "S").charAt(0).toUpperCase()}</div>
                  <div>
                    <strong>{student.name}</strong>
                    <small>ID: {student.id}</small>
                  </div>
                </div>
              </td>
              <td>{student.email}</td>
              <td><span className="department-badge">{student.branch || "B.TECH"}</span></td>
              <td><span className="department-badge">{student.department}</span></td>
              <td>Year {student.year}</td>
              {!compact && (
                <td>
                  <div className="action-buttons">
                    <button className="icon-button edit-button" title="Edit student" onClick={() => openEditModal(student)}><Pencil size={16} /></button>
                    <button className="icon-button delete-button" title="Delete student" onClick={() => deleteStudent(student)}><Trash2 size={16} /></button>
                  </div>
                </td>
              )}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr><td colSpan={compact ? 4 : 5} className="empty-table">No student records found.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );

  const renderAttendance = () => {
    const departmentStudents = students.filter((student) => (student.branch || "B.TECH") === attendanceBranch && student.department === attendanceDepartment && String(student.year || student.study_year || "1") === attendanceYear);
    const filteredAttendance = attendance.filter((record) =>
      (record.branch || attendanceBranch) === attendanceBranch &&
      record.department === attendanceDepartment &&
      String(record.attendance_date).slice(0, 10) === attendanceDate
    );
    const presentCount = filteredAttendance.filter((record) => record.status === "Present").length;
    const absentCount = filteredAttendance.filter((record) => record.status === "Absent").length;
    const lateCount = filteredAttendance.filter((record) => record.status === "Late").length;

    return (
      <>
        <PageHeading title="Attendance Management" subtitle="Choose branch, department and date, then record student attendance in MySQL." />
        <div className="stats-grid">
          <StatCard title="Present" value={presentCount} note="Selected department and date" icon={CheckCircle} />
          <StatCard title="Absent" value={absentCount} note="Selected department and date" icon={AlertCircle} />
          <StatCard title="Late" value={lateCount} note="Selected department and date" icon={Clock} />
          <StatCard title="Students" value={departmentStudents.length} note="From student database" icon={Users} />
        </div>
        <div className="panel">
          <div className="student-toolbar">
            <label>Branch
              <select value={attendanceBranch} onChange={(e) => setAttendanceBranch(e.target.value)}>
                {BRANCH_OPTIONS.map((branch) => <option key={branch} value={branch}>{branch}</option>)}
              </select>
            </label>
            <label>Department
              <select value={attendanceDepartment} onChange={(e) => setAttendanceDepartment(e.target.value)}>
                {DEPARTMENT_OPTIONS.map((dept) => <option key={dept} value={dept}>{dept}</option>)}
              </select>
            </label>
            <label>Year
              <select value={attendanceYear} onChange={(e) => setAttendanceYear(e.target.value)}>
                <option value="1">1st Year</option>
                <option value="2">2nd Year</option>
                <option value="3">3rd Year</option>
                <option value="4">4th Year</option>
              </select>
            </label>
            <label>Attendance Date
              <input type="date" value={attendanceDate} onChange={(e) => setAttendanceDate(e.target.value)} />
            </label>
            <button className="secondary-button" onClick={loadAttendance}><RefreshCw size={16} /> Refresh</button>
          </div>
          <p className="helper-text">Choose branch, department, year and date to list students. Student records are filtered by branch, department and academic year.</p>
        </div>
        <div className="notice-layout">
          <div className="panel">
            <div className="panel-heading"><div><h2>Mark Student Attendance</h2><p>{attendanceBranch} · {attendanceDepartment} · Year {attendanceYear} · {attendanceDate}</p></div></div>
            {departmentStudents.length === 0 ? <p className="empty-state">No students found for {attendanceBranch} · {attendanceDepartment} · Year {attendanceYear}. Add matching students in Student Management first.</p> : departmentStudents.map((student) => {
              const existing = filteredAttendance.find((record) => Number(record.student_id) === Number(student.id));
              return (
                <div className="schedule-item full-item" key={student.id}>
                  <div className="student-cell"><div className="student-avatar">{String(student.name || "S").charAt(0).toUpperCase()}</div><div><h3>{student.name}</h3><p>ID: {student.id} · {student.department}</p></div></div>
                  {existing ? <span className="department-badge">Recorded: {existing.status}</span> : <span className="time-pill">Not marked</span>}
                  <div className="action-buttons">
                    <button className="primary-button" onClick={() => existing ? updateAttendanceStatus(existing, "Present") : markStudentAttendance(student, "Present")}>Present</button>
                    <button className="secondary-button" onClick={() => existing ? updateAttendanceStatus(existing, "Absent") : markStudentAttendance(student, "Absent")}>Absent</button>
                    <button className="secondary-button" onClick={() => existing ? updateAttendanceStatus(existing, "Late") : markStudentAttendance(student, "Late")}>Late</button>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="panel">
            <div className="panel-heading"><div><h2>Attendance Records</h2><p>Records from MySQL for selected branch, department and date</p></div></div>
            {attendanceLoading ? <div className="loading-state"><RefreshCw className="spin" /> Loading attendance...</div> : filteredAttendance.length === 0 ? <p className="empty-state">No attendance records for this branch, department and date.</p> : filteredAttendance.map((record) => (
              <div className="schedule-item full-item" key={record.id}>
                <div className="item-main"><h3>{record.student_name}</h3><p>ID: {record.student_id} · {record.department} · {String(record.attendance_date).slice(0, 10)}</p></div>
                <select value={record.status} onChange={(e) => updateAttendanceStatus(record, e.target.value)}><option>Present</option><option>Absent</option><option>Late</option></select>
                <button className="icon-button delete-button" title="Delete attendance" onClick={() => deleteAttendanceRecord(record)}><Trash2 size={16} /></button>
              </div>
            ))}
          </div>
        </div>
      </>
    );
  };

  const renderStudents = () => (
    <>
      <PageHeading title="Student Management" subtitle="Manage student records stored in your MySQL database." />
      <div className="panel">
        <div className="student-toolbar">
          <div className="search-box">
            <Search size={18} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, email, department or ID..." />
          </div>
          <select value={departmentFilter} onChange={(e) => setDepartmentFilter(e.target.value)}>
            <option value="All">All Departments</option>
            {DEPARTMENT_OPTIONS.map((dept) => <option key={dept} value={dept}>{dept}</option>)}
          </select>
          <button className="secondary-button" onClick={exportStudents}><Download size={16} /> Export CSV</button>
          <button className="primary-button" onClick={openAddModal}><Plus size={17} /> Add Student</button>
        </div>

        {error && <div className="error-banner"><AlertCircle size={18} /> {error} <button onClick={loadStudents}><RefreshCw size={15} /> Retry</button></div>}
        {loading ? <div className="loading-state"><RefreshCw className="spin" /> Loading students from API...</div> : (
          <StudentTable rows={filteredStudents} />
        )}
      </div>
    </>
  );

  const renderExamDate = () => (
    <>
      <PageHeading title="Exam Date" subtitle="Manage examination dates stored in your MySQL database." />
      <div className="notice-layout">
        <div className="panel">
          <div className="panel-heading">
            <div><h2>Examination Schedule</h2><p>Live exam records from MySQL</p></div>
            <button className="secondary-button" onClick={loadExams}><RefreshCw size={16} /> Refresh</button>
          </div>
          {examLoading ? (
            <div className="loading-state"><RefreshCw className="spin" /> Loading exams...</div>
          ) : exams.map((exam) => {
            const dateParts = examDateParts(exam.exam_date);
            return (
              <div className="exam-item full-item" key={exam.id}>
                <div className="exam-date-box">
                  <strong>{dateParts.day}</strong>
                  <span>{dateParts.month}</span>
                </div>
                <div className="item-main">
                  <h3>{exam.subject}</h3>
                  <p>{exam.room} · {dateParts.month} {dateParts.day}</p>
                </div>
                <span className="time-pill"><Clock size={15} /> {String(exam.exam_time).slice(0, 5)}</span>
                <div className="action-buttons">
                  <button className="icon-button edit-button" title="Edit exam" onClick={() => openEditExam(exam)}><Pencil size={16} /></button>
                  <button className="icon-button delete-button" title="Delete exam" onClick={() => deleteExam(exam)}><Trash2 size={16} /></button>
                </div>
              </div>
            );
          })}
          {!examLoading && exams.length === 0 && <p className="empty-state">No exams yet. Add an exam using the form.</p>}
        </div>
        <div className="panel">
          <div className="panel-heading">
            <div><h2>{editingExam ? "Edit Exam" : "Add Exam"}</h2><p>{editingExam ? "Update the selected exam details" : "Create a new exam schedule"}</p></div>
          </div>
          <form className="form-stack" onSubmit={saveExam}>
            <label>Subject<input required value={examForm.subject} onChange={(e) => setExamForm({ ...examForm, subject: e.target.value })} placeholder="Enter subject name" /></label>
            <label>Exam Date<input required type="date" value={examForm.exam_date} onChange={(e) => setExamForm({ ...examForm, exam_date: e.target.value })} /></label>
            <label>Exam Time<input required type="time" value={examForm.exam_time} onChange={(e) => setExamForm({ ...examForm, exam_time: e.target.value })} /></label>
            <label>Room<input required value={examForm.room} onChange={(e) => setExamForm({ ...examForm, room: e.target.value })} placeholder="e.g. Room 101" /></label>
            <button className="primary-button" type="submit"><Plus size={16} /> {editingExam ? "Update Exam" : "Add Exam"}</button>
            {editingExam && <button className="secondary-button" type="button" onClick={resetExamForm}>Cancel Edit</button>}
          </form>
          <p className="helper-text">Exam details are saved in your MySQL database and remain after refresh.</p>
        </div>
      </div>
    </>
  );

  
const renderClassRoom = () => (
  <>
    <PageHeading
      title="Class Room Management"
      subtitle="Manage classrooms and facilities stored in your MySQL database."
    />

    <div className="stats-grid">
      <StatCard
        title="Total Rooms"
        value={classrooms.length}
        note="Live database count"
        icon={DoorOpen}
      />

      <StatCard
        title="Available Rooms"
        value={classrooms.filter((r) => r.status === "Available").length}
        note="Ready for use"
        icon={CheckCircle}
      />

      <StatCard
        title="Total Capacity"
        value={classrooms.reduce((total, r) => total + Number(r.capacity || 0), 0)}
        note="Combined room capacity"
        icon={Users}
      />

      <StatCard
        title="Labs"
        value={classrooms.filter((r) => r.room_type === "Laboratory").length}
        note="Laboratory rooms"
        icon={BookOpen}
      />
    </div>

    <div className="notice-layout">
      <div className="panel">
        <div className="panel-heading">
          <div>
            <h2>Classroom Directory</h2>
            <p>Classrooms saved in MySQL</p>
          </div>

          <button
            className="secondary-button"
            onClick={loadClassrooms}
          >
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        {classroomLoading ? (
          <div className="loading-state">
            <RefreshCw className="spin" /> Loading classrooms...
          </div>
        ) : (
          classrooms.map((room) => (
            <div className="schedule-item full-item" key={room.id}>
              <div className="schedule-time">
                <DoorOpen size={16} />
                {room.room_name}
              </div>

              <div className="item-main">
                <h3>{room.building}</h3>
                <p>
                  {room.room_type} · Capacity {room.capacity}
                </p>
              </div>

              <span className="department-badge">
                {room.status}
              </span>

              <div className="action-buttons">
                <button
                  className="icon-button edit-button"
                  title="Edit classroom"
                  onClick={() => openEditClassroom(room)}
                >
                  <Pencil size={16} />
                </button>

                <button
                  className="icon-button delete-button"
                  title="Delete classroom"
                  onClick={() => deleteClassroom(room)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        )}

        {!classroomLoading && classrooms.length === 0 && (
          <p className="empty-state">
            No classrooms found. Add a classroom using the form.
          </p>
        )}
      </div>

      <div className="panel">
        <div className="panel-heading">
          <div>
            <h2>{editingClassroom ? "Edit Classroom" : "Add Classroom"}</h2>
            <p>
              {editingClassroom
                ? "Update classroom details"
                : "Register a new classroom"}
            </p>
          </div>
        </div>

        <form className="form-stack" onSubmit={saveClassroom}>
          <label>
            Room Name
            <input
              required
              value={classroomForm.room_name}
              onChange={(e) =>
                setClassroomForm({
                  ...classroomForm,
                  room_name: e.target.value,
                })
              }
              placeholder="e.g. Room 101"
            />
          </label>

          <label>
            Building
            <input
              required
              value={classroomForm.building}
              onChange={(e) =>
                setClassroomForm({
                  ...classroomForm,
                  building: e.target.value,
                })
              }
              placeholder="e.g. Main Block"
            />
          </label>

          <label>
            Capacity
            <input
              required
              type="number"
              min="1"
              value={classroomForm.capacity}
              onChange={(e) =>
                setClassroomForm({
                  ...classroomForm,
                  capacity: e.target.value,
                })
              }
              placeholder="Enter seating capacity"
            />
          </label>

          <label>
            Room Type
            <select
              value={classroomForm.room_type}
              onChange={(e) =>
                setClassroomForm({
                  ...classroomForm,
                  room_type: e.target.value,
                })
              }
            >
              <option value="Classroom">Classroom</option>
              <option value="Laboratory">Laboratory</option>
              <option value="Seminar Hall">Seminar Hall</option>
              <option value="Auditorium">Auditorium</option>
            </select>
          </label>

          <label>
            Status
            <select
              value={classroomForm.status}
              onChange={(e) =>
                setClassroomForm({
                  ...classroomForm,
                  status: e.target.value,
                })
              }
            >
              <option value="Available">Available</option>
              <option value="Occupied">Occupied</option>
              <option value="Maintenance">Maintenance</option>
            </select>
          </label>

          <button className="primary-button" type="submit">
            <Plus size={16} />
            {editingClassroom ? "Update Classroom" : "Add Classroom"}
          </button>

          {editingClassroom && (
            <button
              className="secondary-button"
              type="button"
              onClick={resetClassroomForm}
            >
              Cancel Edit
            </button>
          )}
        </form>

        <p className="helper-text">
          Classroom records are saved in MySQL and remain after refresh.
        </p>
      </div>
    </div>
  </>
);


  const renderNoticeBoard = () => (
    <>
      <PageHeading title="Notice Board" subtitle="Announcements and institution updates." />
      <div className="notice-layout">
        <div className="panel">
          <div className="panel-heading"><div><h2>Published Notices</h2><p>Current dashboard notices</p></div></div>
          {notices.map((notice, index) => (
            <div className="notice-item large-notice" key={index}>
              <div className="notice-dot" />
              <div><h3>{notice.title}</h3><p>{notice.message || notice.description}</p><small>{notice.date}</small></div>
              <button className="icon-button delete-button" title="Remove notice" onClick={() => setNotices(notices.filter((_, i) => i !== index))}><Trash2 size={16} /></button>
            </div>
          ))}
        </div>
        <div className="panel">
          <div className="panel-heading"><div><h2>Add Notice</h2><p>Publish a notice to the database</p></div></div>
          <form className="form-stack" onSubmit={addNotice}>
            <label>Notice Title<input value={noticeForm.title} onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })} placeholder="Enter notice title" /></label>
            <label>Description<textarea value={noticeForm.description} onChange={(e) => setNoticeForm({ ...noticeForm, description: e.target.value })} placeholder="Enter notice details" rows="4" /></label>
            <button className="primary-button" type="submit"><Plus size={16} /> Add Notice</button>
          </form>
          <p className="helper-text">Notices are stored in your MySQL database.</p>
        </div>
      </div>
    </>
  );

  const renderMessages = () => (
    <>
      <PageHeading title="Messages" subtitle="Write and manage dashboard messages." />
      <div className="panel message-panel">
        <div className="panel-heading"><div><h2>New Message</h2><p>Write a message in the dashboard</p></div></div>
        <form className="form-stack" onSubmit={sendMessage}>
          <label>Message<textarea rows="4" value={messageText} onChange={(e) => setMessageText(e.target.value)} placeholder="Type your message here..." /></label>
          <button className="primary-button" type="submit"><Send size={16} /> Send Message</button>
        </form>
        <div className="panel-heading message-heading"><div><h2>Message History</h2><p>Messages added during this session</p></div></div>
        {messages.length === 0 ? <p className="empty-state">No messages yet. Write a message above.</p> : messages.map((message, index) => (
          <div className="message-item" key={index}><MessageSquare size={18} /><div><p>{message.text}</p><small>{message.time}</small></div></div>
        ))}
        <p className="helper-text">Messages are temporary frontend content and are not sent to other users or saved in MySQL.</p>
      </div>
    </>
  );

  
const renderResults = () => (
  <>
    <PageHeading
      title="Results"
      subtitle="Manage student academic results stored in your MySQL database."
    />

    <div className="stats-grid">
      <StatCard
        title="Total Results"
        value={results.length}
        note="Live database records"
        icon={GraduationCap}
      />
    </div>

    <div className="panel">
      <div className="panel-heading">
        <div>
          <h2>Add Academic Result</h2>
          <p>Enter student marks and academic details.</p>
        </div>
      </div>

      <form onSubmit={handleAddResult}>
        <div className="form-grid">
          <div className="form-group">
            <label>Student ID</label>
            <input
              type="number"
              value={resultForm.student_id}
              onChange={(e) =>
                setResultForm({
                  ...resultForm,
                  student_id: e.target.value
                })
              }
              required
            />
          </div>

          <div className="form-group">
            <label>Subject</label>
            <input
              type="text"
              value={resultForm.subject}
              onChange={(e) =>
                setResultForm({
                  ...resultForm,
                  subject: e.target.value
                })
              }
              required
            />
          </div>

          <div className="form-group">
            <label>Marks Obtained</label>
            <input
              type="number"
              min="0"
              max={resultForm.total_marks || 100}
              value={resultForm.marks_obtained}
              onChange={(e) =>
                setResultForm({
                  ...resultForm,
                  marks_obtained: e.target.value
                })
              }
              required
            />
          </div>

          <div className="form-group">
            <label>Total Marks</label>
            <input
              type="number"
              min="1"
              value={resultForm.total_marks}
              onChange={(e) =>
                setResultForm({
                  ...resultForm,
                  total_marks: e.target.value
                })
              }
              required
            />
          </div>

          <div className="form-group">
            <label>Grade</label>
            <input
              type="text"
              value={resultForm.grade}
              onChange={(e) =>
                setResultForm({
                  ...resultForm,
                  grade: e.target.value
                })
              }
            />
          </div>
        </div>

        <button type="submit" className="primary-button">
          Add Result
        </button>
      </form>
    </div>

    <div className="panel">
      <div className="panel-heading">
        <div>
          <h2>Academic Results</h2>
          <p>Results retrieved from MySQL database.</p>
        </div>

        <button
          className="secondary-button"
          onClick={fetchResults}
        >
          Refresh
        </button>
      </div>

      {loadingResults && <p>Loading results...</p>}

      {resultsError && (
        <p className="error-text">{resultsError}</p>
      )}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Student ID</th>
              <th>Subject</th>
              <th>Marks</th>
              <th>Total</th>
              <th>Grade</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {results.map((result) => (
              <tr key={result.id}>
                <td>{result.id}</td>
                <td>{result.student_id}</td>
                <td>{result.subject}</td>
                <td>{result.marks_obtained}</td>
                <td>{result.total_marks}</td>
                <td>{result.grade || "-"}</td>
                <td>
                  <button
                    className="danger-button"
                    onClick={() => handleDeleteResult(result.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}

            {!loadingResults && results.length === 0 && (
              <tr>
                <td colSpan="7">
                  No academic results found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  </>
);


  const renderNotifications = () => (
    <>
      <PageHeading title="Notifications" subtitle="Dashboard reminders and updates." />
      <div className="panel">
        <div className="panel-heading"><div><h2>Recent Notifications</h2><p>System and dashboard reminders</p></div></div>
        <div className="notice-item"><CheckCircle size={20} className="notification-icon" /><div><h3>Student API</h3><p>Student records are loaded from your backend API.</p><small>Current session</small></div></div>
        <div className="notice-item"><Bell size={20} className="notification-icon" /><div><h3>Exam Schedule</h3><p>Review the upcoming sample examination dates.</p><small>Dashboard reminder</small></div></div>
        <div className="notice-item"><Settings size={20} className="notification-icon" /><div><h3>Settings</h3><p>Update your dashboard profile and preferences.</p><small>Dashboard reminder</small></div></div>
      </div>
    </>
  );

  const renderSettings = () => (
    <>
      <PageHeading title="Settings" subtitle="Manage your dashboard profile and preferences." />
      <div className="panel settings-panel">
        <div className="panel-heading"><div><h2>Profile Settings</h2><p>Update the profile details shown in this dashboard</p></div></div>
        <form className="form-stack" onSubmit={(e) => { e.preventDefault(); showToast("Settings updated for this session."); }}>
          <label>Institution Name<input value={settings.institution} onChange={(e) => setSettings({ ...settings, institution: e.target.value })} /></label>
          <label>Admin Name<input value={settings.adminName} onChange={(e) => setSettings({ ...settings, adminName: e.target.value })} /></label>
          <label>Admin Email<input type="email" value={settings.email} onChange={(e) => setSettings({ ...settings, email: e.target.value })} /></label>
          <label className="check-setting"><input type="checkbox" checked={settings.emailNotifications} onChange={(e) => setSettings({ ...settings, emailNotifications: e.target.checked })} /> Enable email notification preference</label>
          <label className="check-setting"><input type="checkbox" checked={settings.darkMode} onChange={(e) => setSettings({ ...settings, darkMode: e.target.checked })} /> Dark dashboard preference</label>
          <button className="primary-button" type="submit">Save Settings</button>
        </form>
        <p className="helper-text">These settings are currently frontend-only and are not stored in a database.</p>
      </div>
    </>
  );

  const renderPage = () => {
    switch (activePage) {
      case "Dashboard": return renderDashboard();
      case "Students": return renderStudents();
      case "Attendance": return renderAttendance();
      case "Exam Date": return renderExamDate();
      case "Class Room": return renderClassRoom();
      case "Notice Board": return renderNoticeBoard();
      case "Messages": return renderMessages();
      case "Results": return renderResults();
      case "Notifications": return renderNotifications();
      case "Settings": return renderSettings();
      default: return renderDashboard();
    }
  };

  return (
    <div className="app-shell">
      {mobileSidebar && <div className="sidebar-overlay" onClick={() => setMobileSidebar(false)} />}

      <aside className={`sidebar ${mobileSidebar ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon"><GraduationCap size={24} /></div>
          <div><strong>STUDY</strong><small>ADMIN PANEL</small></div>
          <button className="close-sidebar" onClick={() => setMobileSidebar(false)}><X size={20} /></button>
        </div>

        <p className="nav-label">MAIN MENU</p>
        <nav>
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                className={`nav-link ${activePage === item.name ? "active" : ""}`}
                onClick={() => { setActivePage(item.name); setMobileSidebar(false); }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
                {item.name === "Notifications" && <span className="nav-count">2</span>}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-profile">
            <div className="profile-avatar"><UserRound size={20} /></div>
            <div><strong>{settings.adminName}</strong><small>Administrator</small></div>
            <button title="Profile settings" onClick={() => setActivePage("Settings")}><Settings size={17} /></button>
          </div>
          <p>STUDY ADMIN DASHBOARD</p>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="menu-button" onClick={() => setMobileSidebar(true)}><Menu size={22} /></button>
            <div className="breadcrumb">Pages <span>/</span> <strong>{pageTitle}</strong></div>
          </div>
          <div className="topbar-right">
            <div className="top-search"><Search size={17} /><input placeholder="Search students..." value={search} onChange={(e) => { setSearch(e.target.value); setActivePage("Students"); }} /></div>
            <button className="top-icon" title="Notifications" onClick={() => setActivePage("Notifications")}><Bell size={20} /><span className="notification-dot" /></button>
            <div className="profile-menu-wrap">
              <button className="top-profile" onClick={() => setProfileOpen(!profileOpen)}>
                <div className="profile-avatar"><UserRound size={18} /></div>
                <span>{settings.adminName}</span>
              </button>
              {profileOpen && <div className="profile-dropdown">
                <button onClick={() => { setActivePage("Settings"); setProfileOpen(false); }}><Settings size={16} /> Settings</button>
                <button onClick={() => { setActivePage("Dashboard"); setProfileOpen(false); }}><LayoutDashboard size={16} /> Dashboard</button>
                <button onClick={() => { setProfileOpen(false); showToast("This is a dashboard demo; no login session to sign out."); }}><LogOut size={16} /> Sign Out</button>
              </div>}
            </div>
          </div>
        </header>

        <div className="content-area">
          {renderPage()}
          <footer className="app-footer"><span>STUDY</span> Student Management Dashboard <span>·</span> Student data from your API</footer>
        </div>
      </main>

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="student-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-heading">
              <div><h2>{editingStudent ? "Edit Student" : "Add New Student"}</h2><p>Save student details to your database.</p></div>
              <button className="icon-button" onClick={() => setModalOpen(false)}><X size={20} /></button>
            </div>
            <form className="form-stack" onSubmit={saveStudent}>
              <label>Student Name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Enter full name" /></label>
              <label>Email Address<input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="student@example.com" /></label>
              <label>Branch<select value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })}>{BRANCH_OPTIONS.map((branch) => <option key={branch} value={branch}>{branch}</option>)}</select></label>
              <label>Department<select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>{DEPARTMENT_OPTIONS.map((dept) => <option key={dept} value={dept}>{dept}</option>)}</select></label>
              <label>Academic Year<select value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })}><option value="1">Year 1</option><option value="2">Year 2</option><option value="3">Year 3</option><option value="4">Year 4</option></select></label>
              <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setModalOpen(false)}>Cancel</button><button type="submit" className="primary-button">{editingStudent ? "Update Student" : "Save Student"}</button></div>
            </form>
          </div>
        </div>
      )}

      {toast && <div className="toast-message"><CheckCircle size={18} /> {toast}</div>}
    </div>
  );
}

export default App;
