const express = require('express');
const router = express.Router();

// Simple rule-based chatbot for local use
router.post('/', async (req, res) => {
  try {
    const { message } = req.body;
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ reply: "Please send a message text in the 'message' field." });
    }

    const text = message.toLowerCase();

    // Basic rules
    if (/(hi|hello|hey|good morning|good afternoon|good evening)/i.test(text)) {
      return res.json({ reply: 'Hello! I\'m BookVerse Bot — ask me about books, recommendations, or the quiz.' });
    }

    if (text.includes('recommend')) {
      return res.json({ reply: 'Looking for recommendations? Try the Recommendations page or tell me a genre or author you like.' });
    }

    if (text.includes('quiz')) {
      return res.json({ reply: 'You can take the book quiz from the Quiz link in the navbar: /quiz' });
    }

    if (text.includes('login') || text.includes('sign in')) {
      return res.json({ reply: 'To sign in, go to /login and enter your email and password. If you don\'t have an account, register at /register.' });
    }

    if (text.includes('help')) {
      return res.json({ reply: 'I can help with basic navigation: ask for recommendations, quiz, profile, or how to login.' });
    }

    // Book-related keywords
    if (text.includes('author') || text.includes('who wrote') || text.includes('who is the author')) {
      return res.json({ reply: 'If you give me a book title I can try to tell you the author. This bot has limited knowledge — try the Browse Books page.' });
    }

    // Default fallback
    return res.json({ reply: "Sorry, I don't understand that yet — try asking about recommendations, login, or the quiz." });
  } catch (err) {
    console.error('Chat error', err);
    res.status(500).json({ reply: 'Server error in chat.' });
  }
});

module.exports = router;
