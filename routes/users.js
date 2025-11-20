const express = require('express');
const User = require('../models/User');
const Book = require('../models/Book');
const auth = require('../middleware/auth');

const router = express.Router();

// Update user profile
router.put('/profile', auth, async (req, res) => {
  try {
    const { username, favoriteGenres, readingGoal, avatar } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.userId,
      { username, favoriteGenres, readingGoal, avatar },
      { new: true, runValidators: true }
    ).select('-password');

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Add book to favorites
router.post('/favorites/:bookId', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const book = await Book.findById(req.params.bookId);

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    if (!user.favoriteBooks.includes(req.params.bookId)) {
      user.favoriteBooks.push(req.params.bookId);
      await user.save();
    }

    res.json({ message: 'Book added to favorites' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Remove book from favorites
router.delete('/favorites/:bookId', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    user.favoriteBooks = user.favoriteBooks.filter(
      bookId => bookId.toString() !== req.params.bookId
    );
    await user.save();

    res.json({ message: 'Book removed from favorites' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Add book to reading list
router.post('/reading-list/:bookId', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const book = await Book.findById(req.params.bookId);

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    if (!user.readingList.includes(req.params.bookId)) {
      user.readingList.push(req.params.bookId);
      await user.save();
    }

    res.json({ message: 'Book added to reading list' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Remove book from reading list
router.delete('/reading-list/:bookId', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    user.readingList = user.readingList.filter(
      bookId => bookId.toString() !== req.params.bookId
    );
    await user.save();

    res.json({ message: 'Book removed from reading list' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Mark book as read
router.post('/read-books/:bookId', auth, async (req, res) => {
  try {
    const { rating, review } = req.body;
    const user = await User.findById(req.userId);
    const book = await Book.findById(req.params.bookId);

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // Check if book is already marked as read
    const existingRead = user.readBooks.find(
      readBook => readBook.book.toString() === req.params.bookId
    );

    if (existingRead) {
      return res.status(400).json({ message: 'Book already marked as read' });
    }

    user.readBooks.push({
      book: req.params.bookId,
      rating,
      review,
      dateRead: new Date()
    });

    // Remove from reading list if present
    user.readingList = user.readingList.filter(
      bookId => bookId.toString() !== req.params.bookId
    );

    await user.save();
    res.json({ message: 'Book marked as read' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get user's favorite books
router.get('/favorites', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).populate('favoriteBooks');
    res.json(user.favoriteBooks);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get user's reading list
router.get('/reading-list', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).populate('readingList');
    res.json(user.readingList);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get user's read books
router.get('/read-books', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).populate('readBooks.book');
    res.json(user.readBooks);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
