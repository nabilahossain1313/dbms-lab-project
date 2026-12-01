const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const router = express.Router();

// GET /api/student/courses
router.get('/courses', authMiddleware, async (req, res) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({ message: 'Student only' });
  }
  // DB থেকে ডেটা আনুন
  res.json({ courses: [] });
});

module.exports = router;