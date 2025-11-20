const express = require('express');
const auth = require('../middleware/auth');
const QuizResult = require('../models/QuizResult');

const router = express.Router();

// Save quiz result (authenticated)
router.post('/', auth, async (req, res) => {
  try {
    const { answers, score, total } = req.body;
    if (typeof score !== 'number' || typeof total !== 'number') {
      return res.status(400).json({ message: 'Invalid quiz payload' });
    }

    const result = new QuizResult({
      user: req.userId,
      answers: Array.isArray(answers) ? answers : [],
      score,
      total
    });

    await result.save();
    res.json({ success: true, quiz: result });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get quiz history for current user
router.get('/history', auth, async (req, res) => {
  try {
    const quizzes = await QuizResult.find({ user: req.userId }).sort({ createdAt: -1 }).limit(50);
    res.json({ quizzes });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
