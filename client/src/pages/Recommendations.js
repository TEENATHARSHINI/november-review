import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import styled from 'styled-components';
import { FaLightbulb, FaRefresh } from 'react-icons/fa';
import axios from 'axios';
import BookCard from '../components/BookCard';
import { toast } from 'react-toastify';

const RecommendationsContainer = styled.div`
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

const RecommendationInfo = styled.div`
  background: white;
  border-radius: 12px;
  padding: 2rem;
  margin-bottom: 3rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
`;

const InfoTitle = styled.h3`
  color: #333;
  margin-bottom: 1rem;
  font-size: 1.3rem;
`;

const InfoText = styled.p`
  color: #666;
  line-height: 1.6;
  margin-bottom: 1rem;
`;

const GenresList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 1rem;
`;

const Genre = styled.span`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 0.3rem 0.8rem;
  border-radius: 15px;
  font-size: 0.9rem;
  font-weight: 500;
`;

const RefreshButton = styled.button`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 1rem 2rem;
  border-radius: 12px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0 auto 3rem;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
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

const NoRecommendations = styled.div`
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

const Recommendations = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [basedOn, setBasedOn] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const fetchRecommendations = async () => {
    try {
      const response = await axios.get('/api/recommendations');
      setRecommendations(response.data.recommendations);
      setBasedOn(response.data.basedOn);
    } catch (error) {
      console.error('Error fetching recommendations:', error);
      toast.error('Failed to fetch recommendations');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchRecommendations();
  };

  const handleAddToFavorites = async (bookId) => {
    try {
      await axios.post(`/api/users/favorites/${bookId}`);
      toast.success('Book added to favorites!');
    } catch (error) {
      toast.error('Failed to add book to favorites');
    }
  };

  const handleAddToReadingList = async (bookId) => {
    try {
      await axios.post(`/api/users/reading-list/${bookId}`);
      toast.success('Book added to reading list!');
    } catch (error) {
      toast.error('Failed to add book to reading list');
    }
  };

  if (loading) {
    return (
      <RecommendationsContainer>
        <Container>
          <LoadingContainer>
            <div className="spinner"></div>
          </LoadingContainer>
        </Container>
      </RecommendationsContainer>
    );
  }

  return (
    <RecommendationsContainer>
      <Container>
        <Header>
          <Title>
            <FaLightbulb />
            Your Personalized Recommendations
          </Title>
          <Subtitle>Books curated just for you based on your reading preferences</Subtitle>
        </Header>

        {basedOn && (
          <RecommendationInfo>
            <InfoTitle>How we picked these books for you:</InfoTitle>
            <InfoText>
              Based on your reading history of {basedOn.readBooksCount} books and your favorite genres, 
              we've selected these recommendations that match your taste.
            </InfoText>
            {basedOn.genres && basedOn.genres.length > 0 && (
              <>
                <InfoText><strong>Your preferred genres:</strong></InfoText>
                <GenresList>
                  {basedOn.genres.map((genre, index) => (
                    <Genre key={index}>{genre}</Genre>
                  ))}
                </GenresList>
              </>
            )}
          </RecommendationInfo>
        )}

        <RefreshButton onClick={handleRefresh} disabled={refreshing}>
          <FaRefresh />
          {refreshing ? 'Refreshing...' : 'Get New Recommendations'}
        </RefreshButton>

        {recommendations.length > 0 ? (
          <BooksGrid>
            {recommendations.map((book) => (
              <motion.div
                key={book._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <BookCard
                  book={book}
                  onAddToFavorites={handleAddToFavorites}
                  onAddToReadingList={handleAddToReadingList}
                />
              </motion.div>
            ))}
          </BooksGrid>
        ) : (
          <NoRecommendations>
            <h3>No recommendations available</h3>
            <p>
              Start by reading some books and rating them to get personalized recommendations!
            </p>
          </NoRecommendations>
        )}
      </Container>
    </RecommendationsContainer>
  );
};

export default Recommendations;
