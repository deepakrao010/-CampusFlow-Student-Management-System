const db = require("../config/db");

// Get all messages
exports.getMessages = (req, res) => {
    const sql = "SELECT * FROM messages ORDER BY id DESC";

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Failed to fetch messages"
            });
        }

        res.json({
            success: true,
            data: results
        });
    });
};

// Add a new message
exports.addMessage = (req, res) => {
    const { message } = req.body;

    if (!message || !message.trim()) {
        return res.status(400).json({
            success: false,
            message: "Message is required"
        });
    }

    const sql = "INSERT INTO messages (message) VALUES (?)";

    db.query(sql, [message], (err, result) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Failed to save message"
            });
        }

        res.status(201).json({
            success: true,
            message: "Message saved successfully",
            id: result.insertId
        });
    });
};