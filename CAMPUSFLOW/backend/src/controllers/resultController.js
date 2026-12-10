
const { pool } = require("../config/db");

// Get all results
exports.getResults = async (req, res) => {
    try {
        const [results] = await pool.query(
            "SELECT * FROM results ORDER BY id DESC"
        );

        res.json({
            success: true,
            data: results
        });
    } catch (err) {
        console.error("Get Results Error:", err);

        res.status(500).json({
            success: false,
            message: "Failed to fetch results"
        });
    }
};

// Add a result
exports.addResult = async (req, res) => {
    try {
        const {
            student_id,
            subject,
            marks_obtained,
            total_marks,
            grade
        } = req.body;

        if (
            !student_id ||
            !subject ||
            marks_obtained === undefined ||
            total_marks === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "All required fields must be provided"
            });
        }

        const sql = `
            INSERT INTO results
            (student_id, subject, marks_obtained, total_marks, grade)
            VALUES (?, ?, ?, ?, ?)
        `;

        const [result] = await pool.query(sql, [
            student_id,
            subject,
            marks_obtained,
            total_marks,
            grade || null
        ]);

        res.status(201).json({
            success: true,
            message: "Result added successfully",
            id: result.insertId
        });

    } catch (err) {
        console.error("Add Result Error:", err);

        res.status(500).json({
            success: false,
            message: "Failed to add result"
        });
    }
};

// Delete a result
exports.deleteResult = async (req, res) => {
    try {
        const [result] = await pool.query(
            "DELETE FROM results WHERE id = ?",
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Result not found"
            });
        }

        res.json({
            success: true,
            message: "Result deleted successfully"
        });

    } catch (err) {
        console.error("Delete Result Error:", err);

        res.status(500).json({
            success: false,
            message: "Failed to delete result"
        });
    }
};
