const express = require('express');
const User = require('../models/User');
const Book = require('../models/Book');
const auth = require('../middleware/auth');

const router = express.Router();

// Get personalized recommendations for user
router.get('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).populate('readBooks.book favoriteBooks');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get user's favorite genres
    const favoriteGenres = user.favoriteGenres;
    
    // Get genres from user's read books
    const readBookGenres = user.readBooks
      .map(readBook => readBook.book.genre)
      .flat()
      .filter(genre => genre);

    // Combine and get unique genres
    const allPreferredGenres = [...new Set([...favoriteGenres, ...readBookGenres])];

    // Get books user has already read or added to favorites
    const readBookIds = user.readBooks.map(rb => rb.book._id.toString());
    const favoriteBookIds = user.favoriteBooks.map(fb => fb._id.toString());
    const excludeBookIds = [...readBookIds, ...favoriteBookIds];

    let recommendations = [];

    // Genre-based recommendations
    if (allPreferredGenres.length > 0) {
      const genreBooks = await Book.find({
        _id: { $nin: excludeBookIds },
        genre: { $in: allPreferredGenres }
      })
      .sort({ averageRating: -1, ratingsCount: -1 })
      .limit(8);
      
      recommendations.push(...genreBooks);
    }

    // Popular books recommendations
    const popularBooks = await Book.find({
      _id: { $nin: [...excludeBookIds, ...recommendations.map(r => r._id)] }
    })
    .sort({ averageRating: -1, ratingsCount: -1 })
    .limit(6);

    recommendations.push(...popularBooks);

    // Author-based recommendations
    const readAuthors = user.readBooks
      .map(rb => rb.book.author)
      .filter(author => author);

    if (readAuthors.length > 0) {
      const authorBooks = await Book.find({
        _id: { $nin: [...excludeBookIds, ...recommendations.map(r => r._id)] },
        author: { $in: readAuthors }
      })
      .limit(4);
      
      recommendations.push(...authorBooks);
    }

    // Remove duplicates and limit results
    const uniqueRecommendations = recommendations
      .filter((book, index, self) => 
        index === self.findIndex(b => b._id.toString() === book._id.toString())
      )
      .slice(0, 12);

    res.json({
      recommendations: uniqueRecommendations,
      basedOn: {
        genres: allPreferredGenres,
        readBooksCount: user.readBooks.length,
        favoriteGenres: user.favoriteGenres
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get similar books based on a specific book
router.get('/similar/:bookId', async (req, res) => {
  try {
    const book = await Book.findById(req.params.bookId);
    
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // Find books with similar genres
    const similarBooks = await Book.find({
      _id: { $ne: book._id },
      genre: { $in: book.genre }
    })
    .sort({ averageRating: -1 })
    .limit(8);

    res.json(similarBooks);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get trending books
router.get('/trending', async (req, res) => {
  try {
    const trendingBooks = await Book.find()
      .sort({ 
        averageRating: -1, 
        ratingsCount: -1,
        createdAt: -1 
      })
      .limit(10);

    res.json(trendingBooks);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
