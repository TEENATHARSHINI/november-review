import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import styled from 'styled-components';
import { FaList, FaTrash } from 'react-icons/fa';
import axios from 'axios';
import BookCard from '../components/BookCard';
import { toast } from 'react-toastify';

const ReadingListContainer = styled.div`
  min-height: 100vh;
  padding: 2rem 0;
`;

const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
`;

const Header = styled.div`
  text-align: center;
  margin-bottom: 3rem;
`;

const Title = styled.h1`
  font-size: 2.5rem;
  font-weight: 700;
  color: white;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
`;

const Subtitle = styled.p`
  font-size: 1.2rem;
  color: rgba(255, 255, 255, 0.8);
`;

const BooksGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 2rem;
`;

const LoadingContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 300px;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 3rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);

  h3 {
    color: #333;
    margin-bottom: 1rem;
  }

  p {
    color: #666;
    margin-bottom: 2rem;
  }
`;

const ReadingList = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReadingList();
  }, []);

  const fetchReadingList = async () => {
    try {
      const response = await axios.get('/api/users/reading-list');
      setBooks(response.data);
    } catch (error) {
      console.error('Error fetching reading list:', error);
      toast.error('Failed to fetch reading list');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFromList = async (bookId) => {
    try {
      await axios.delete(`/api/users/reading-list/${bookId}`);
      setBooks(books.filter(book => book._id !== bookId));
      toast.success('Book removed from reading list');
    } catch (error) {
      toast.error('Failed to remove book from reading list');
    }
  };

  const handleAddToFavorites = async (bookId) => {
    try {
      await axios.post(`/api/users/favorites/${bookId}`);
      toast.success('Book added to favorites!');
    } catch (error) {
      toast.error('Failed to add book to favorites');
    }
  };

  if (loading) {
    return (
      <ReadingListContainer>
        <Container>
          <LoadingContainer>
            <div className="spinner"></div>
          </LoadingContainer>
        </Container>
      </ReadingListContainer>
    );
  }

  return (
    <ReadingListContainer>
      <Container>
        <Header>
          <Title>
            <FaList />
            My Reading List
          </Title>
          <Subtitle>Books you want to read next</Subtitle>
        </Header>

        {books.length > 0 ? (
          <BooksGrid>
            {books.map((book) => (
              <motion.div
                key={book._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <BookCard
                  book={book}
                  onAddToFavorites={handleAddToFavorites}
                  onAddToReadingList={() => handleRemoveFromList(book._id)}
                />
              </motion.div>
            ))}
          </BooksGrid>
        ) : (
          <EmptyState>
            <h3>Your reading list is empty</h3>
            <p>Start adding books you want to read to build your reading list!</p>
          </EmptyState>
        )}
      </Container>
    </ReadingListContainer>
  );
};

export default ReadingList;
