const mongoose = require('mongoose');
const Book = require('./models/Book');
require('dotenv').config();

const sampleBooks = [
  {
    title: "The Great Gatsby",
    author: "F. Scott Fitzgerald",
    isbn: "9780743273565",
    description: "A classic American novel about the Jazz Age and the American Dream. Set in the summer of 1922, it tells the story of Nick Carraway and his mysterious neighbor Jay Gatsby.",
    genre: ["Fiction", "Classic"],
    publishedDate: new Date("1925-04-10"),
    pageCount: 180,
    coverImage: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=300&h=400&fit=crop",
    averageRating: 4.2,
    ratingsCount: 15
  },
  {
    title: "To Kill a Mockingbird",
    author: "Harper Lee",
    description: "A gripping tale of racial injustice and loss of innocence in the American South during the 1930s.",
    genre: ["Fiction", "Classic"],
    publishedDate: new Date("1960-07-11"),
    pageCount: 324,
    coverImage: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=300&h=400&fit=crop",
    averageRating: 4.5,
    ratingsCount: 22
  },
  {
    title: "1984",
    author: "George Orwell",
    description: "A dystopian social science fiction novel about totalitarian control and surveillance.",
    genre: ["Fiction", "Sci-Fi", "Dystopian"],
    publishedDate: new Date("1949-06-08"),
    pageCount: 328,
    coverImage: "https://images.unsplash.com/photo-1495640388908-05fa85288e61?w=300&h=400&fit=crop",
    averageRating: 4.4,
    ratingsCount: 18
  },
  {
    title: "Pride and Prejudice",
    author: "Jane Austen",
    description: "A romantic novel that critiques the British landed gentry at the end of the 18th century.",
    genre: ["Fiction", "Romance", "Classic"],
    publishedDate: new Date("1813-01-28"),
    pageCount: 432,
    coverImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=400&fit=crop",
    averageRating: 4.3,
    ratingsCount: 25
  },
  {
    title: "The Catcher in the Rye",
    author: "J.D. Salinger",
    description: "A controversial novel about teenage rebellion and alienation in post-war America.",
    genre: ["Fiction", "Coming-of-age"],
    publishedDate: new Date("1951-07-16"),
    pageCount: 277,
    coverImage: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=300&h=400&fit=crop",
    averageRating: 3.8,
    ratingsCount: 12
  },
  {
    title: "Harry Potter and the Sorcerer's Stone",
    author: "J.K. Rowling",
    description: "The first book in the beloved Harry Potter series about a young wizard's adventures.",
    genre: ["Fantasy", "Fiction", "Young Adult"],
    publishedDate: new Date("1997-06-26"),
    pageCount: 309,
    coverImage: "https://images.unsplash.com/photo-1621351183012-e2f9972dd9bf?w=300&h=400&fit=crop",
    averageRating: 4.7,
    ratingsCount: 35
  },
  {
    title: "The Lord of the Rings",
    author: "J.R.R. Tolkien",
    description: "An epic high fantasy novel about the quest to destroy the One Ring.",
    genre: ["Fantasy", "Fiction", "Adventure"],
    publishedDate: new Date("1954-07-29"),
    pageCount: 1216,
    coverImage: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=300&h=400&fit=crop",
    averageRating: 4.6,
    ratingsCount: 28
  },
  {
    title: "The Hunger Games",
    author: "Suzanne Collins",
    description: "A dystopian novel about a televised fight to the death in a post-apocalyptic world.",
    genre: ["Sci-Fi", "Fiction", "Young Adult"],
    publishedDate: new Date("2008-09-14"),
    pageCount: 374,
    coverImage: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=300&h=400&fit=crop",
    averageRating: 4.1,
    ratingsCount: 20
  },
  {
    title: "Sapiens: A Brief History of Humankind",
    author: "Yuval Noah Harari",
    description: "A fascinating exploration of how Homo sapiens came to dominate the world.",
    genre: ["Non-Fiction", "History", "Science"],
    publishedDate: new Date("2011-01-01"),
    pageCount: 443,
    coverImage: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=300&h=400&fit=crop",
    averageRating: 4.4,
    ratingsCount: 16
  },
  {
    title: "The Girl with the Dragon Tattoo",
    author: "Stieg Larsson",
    description: "A gripping mystery thriller about a journalist and a hacker investigating a disappearance.",
    genre: ["Mystery", "Thriller", "Fiction"],
    publishedDate: new Date("2005-08-01"),
    pageCount: 672,
    coverImage: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=300&h=400&fit=crop",
    averageRating: 4.2,
    ratingsCount: 19
  },
  {
    title: "Educated",
    author: "Tara Westover",
    description: "A powerful memoir about education, family, and the struggle for self-invention.",
    genre: ["Biography", "Non-Fiction", "Memoir"],
    publishedDate: new Date("2018-02-20"),
    pageCount: 334,
    coverImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=400&fit=crop",
    averageRating: 4.5,
    ratingsCount: 24
  },
  {
    title: "The 7 Habits of Highly Effective People",
    author: "Stephen R. Covey",
    description: "A self-help book that presents an approach to being effective in attaining goals.",
    genre: ["Self-Help", "Non-Fiction", "Business"],
    publishedDate: new Date("1989-08-15"),
    pageCount: 381,
    coverImage: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=300&h=400&fit=crop",
    averageRating: 4.1,
    ratingsCount: 14
  }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/bookrecommendation', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('Connected to MongoDB');

    // Clear existing books
    await Book.deleteMany({});
    console.log('Cleared existing books');

    // Insert sample books
    await Book.insertMany(sampleBooks);
    console.log(`Inserted ${sampleBooks.length} sample books`);

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
