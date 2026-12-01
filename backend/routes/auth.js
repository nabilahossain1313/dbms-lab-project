const express = require('express');
const admin = require('../firebaseAdmin');
const authMiddleware = require('../middleware/authMiddleware');
const router = express.Router();

// POST /api/auth/assign-role
// Frontend register এর পর এটা কল করে
router.post('/assign-role', authMiddleware, async (req, res) => {
  try {
    const { role, studentId } = req.body;
    if (!['student', 'teacher', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    // Custom claims সেট করা (পরবর্তীতে frontend getIdTokenResult দিয়ে পড়বে)
    await admin.auth().setCustomUserClaims(req.user.uid, { role });

    // আপনার DB-তে profile save করুন (MongoDB উদাহরণ)
    // await db.collection('users').doc(req.user.uid).set({
    //   role, studentId, email: req.user.email, createdAt: new Date(),
    // });

    res.json({ success: true, role });
  } catch (err) {
    res.status(500).json({ message: 'Failed to assign role', error: err.message });
  }
});

// GET /api/auth/me — authenticated user info
router.get('/me', authMiddleware, async (req, res) => {
  res.json({ uid: req.user.uid, email: req.user.email, role: req.user.role });
});

module.exports = router;