const express = require('express');
const Book = require('../models/Book');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all books with pagination and filtering
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 12, genre, search, sortBy = 'createdAt' } = req.query;
    const query = {};

    // Filter by genre
    if (genre && genre !== 'all') {
      query.genre = { $in: [genre] };
    }

    // Search functionality
    if (search) {
      query.$text = { $search: search };
    }

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: { [sortBy]: -1 },
      populate: {
        path: 'reviews.user',
        select: 'username'
      }
    };

    const books = await Book.find(query)
      .sort(options.sort)
      .limit(options.limit * 1)
      .skip((options.page - 1) * options.limit)
      .populate('reviews.user', 'username');

    const total = await Book.countDocuments(query);

    res.json({
      books,
      totalPages: Math.ceil(total / options.limit),
      currentPage: options.page,
      total
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get single book by ID
router.get('/:id', async (req, res) => {
  try {
    const book = await Book.findById(req.params.id)
      .populate('reviews.user', 'username avatar');
    
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    res.json(book);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Add a new book (admin functionality)
router.post('/', auth, async (req, res) => {
  try {
    const book = new Book(req.body);
    await book.save();
    res.status(201).json(book);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Add review to a book
router.post('/:id/reviews', auth, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // Check if user already reviewed this book
    const existingReview = book.reviews.find(
      review => review.user.toString() === req.userId
    );

    if (existingReview) {
      return res.status(400).json({ message: 'You have already reviewed this book' });
    }

    // Add new review
    book.reviews.push({
      user: req.userId,
      rating,
      comment
    });

    // Update average rating
    book.updateAverageRating();
    await book.save();

    await book.populate('reviews.user', 'username avatar');
    res.json(book);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get trending books
router.get('/trending/popular', async (req, res) => {
  try {
    const books = await Book.find()
      .sort({ averageRating: -1, ratingsCount: -1 })
      .limit(10);
    
    res.json(books);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
