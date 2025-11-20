import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import styled from 'styled-components';
import { FaStar, FaHeart, FaPlus, FaUser, FaCalendar, FaBook } from 'react-icons/fa';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';
import BookCard from '../components/BookCard';

const DetailContainer = styled.div`
  min-height: 100vh;
  padding: 2rem 0;
`;

const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
`;

const BookHeader = styled.div`
  background: white;
  border-radius: 20px;
  padding: 3rem;
  margin-bottom: 3rem;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 3rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    text-align: center;
  }
`;

const BookImage = styled.img`
  width: 100%;
  height: 400px;
  object-fit: cover;
  border-radius: 12px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.2);
`;

const BookInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const BookTitle = styled.h1`
  font-size: 2.5rem;
  font-weight: 700;
  color: #333;
  line-height: 1.2;
`;

const BookAuthor = styled.h2`
  font-size: 1.3rem;
  color: #667eea;
  font-weight: 600;
`;

const BookMeta = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 2rem;
  align-items: center;
`;

const MetaItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #666;
  font-size: 0.9rem;
`;

const RatingSection = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const Stars = styled.div`
  display: flex;
  gap: 0.2rem;
`;

const Star = styled(FaStar)`
  color: ${props => props.filled ? '#ffd700' : '#e0e0e0'};
  font-size: 1.2rem;
`;

const RatingText = styled.span`
  font-size: 1.1rem;
  font-weight: 600;
  color: #333;
`;

const GenresContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
`;

const Genre = styled.span`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: 500;
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 1rem;

  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

const ActionButton = styled.button`
  padding: 1rem 2rem;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  font-size: 1rem;
`;

const PrimaryButton = styled(ActionButton)`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
  }
`;

const SecondaryButton = styled(ActionButton)`
  background: #f8f9fa;
  color: #333;
  border: 2px solid #dee2e6;

  &:hover {
    background: #e9ecef;
  }
`;

const Description = styled.p`
  font-size: 1.1rem;
  line-height: 1.8;
  color: #555;
`;

const Section = styled.section`
  background: white;
  border-radius: 20px;
  padding: 3rem;
  margin-bottom: 3rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
`;

const SectionTitle = styled.h2`
  font-size: 1.8rem;
  font-weight: 700;
  color: #333;
  margin-bottom: 2rem;
`;

const ReviewForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 2rem;
  padding: 2rem;
  background: #f8f9fa;
  border-radius: 12px;
`;

const StarRating = styled.div`
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
`;

const RatingStar = styled(FaStar)`
  font-size: 1.5rem;
  color: ${props => props.active ? '#ffd700' : '#e0e0e0'};
  cursor: pointer;
  transition: color 0.2s ease;

  &:hover {
    color: #ffd700;
  }
`;

const TextArea = styled.textarea`
  padding: 1rem;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 1rem;
  resize: vertical;
  min-height: 100px;

  &:focus {
    outline: none;
    border-color: #667eea;
  }
`;

const ReviewsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const ReviewItem = styled.div`
  padding: 1.5rem;
  border: 1px solid #e1e5e9;
  border-radius: 12px;
`;

const ReviewHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
`;

const ReviewerInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  color: #333;
`;

const ReviewDate = styled.span`
  color: #666;
  font-size: 0.9rem;
`;

const SimilarBooksGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 2rem;
`;

const BookDetail = () => {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const [book, setBook] = useState(null);
  const [similarBooks, setSimilarBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    fetchBookDetails();
    fetchSimilarBooks();
  }, [id]);

  const fetchBookDetails = async () => {
    try {
      const response = await axios.get(`/api/books/${id}`);
      setBook(response.data);
    } catch (error) {
      console.error('Error fetching book details:', error);
      toast.error('Failed to fetch book details');
    } finally {
      setLoading(false);
    }
  };

  const fetchSimilarBooks = async () => {
    try {
      const response = await axios.get(`/api/recommendations/similar/${id}`);
      setSimilarBooks(response.data);
    } catch (error) {
      console.error('Error fetching similar books:', error);
    }
  };

  const handleAddToFavorites = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to add books to favorites');
      return;
    }

    try {
      await axios.post(`/api/users/favorites/${id}`);
      toast.success('Book added to favorites!');
    } catch (error) {
      toast.error('Failed to add book to favorites');
    }
  };

  const handleAddToReadingList = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to add books to reading list');
      return;
    }

    try {
      await axios.post(`/api/users/reading-list/${id}`);
      toast.success('Book added to reading list!');
    } catch (error) {
      toast.error('Failed to add book to reading list');
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      toast.error('Please login to submit a review');
      return;
    }

    if (reviewRating === 0) {
      toast.error('Please select a rating');
      return;
    }

    setSubmittingReview(true);
    try {
      await axios.post(`/api/books/${id}/reviews`, {
        rating: reviewRating,
        comment: reviewComment
      });
      
      toast.success('Review submitted successfully!');
      setReviewRating(0);
      setReviewComment('');
      fetchBookDetails(); // Refresh to show new review
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    
    for (let i = 0; i < 5; i++) {
      stars.push(
        <Star key={i} filled={i < fullStars} />
      );
    }
    return stars;
  };

  if (loading) {
    return (
      <DetailContainer>
        <Container>
          <div className="loading">
            <div className="spinner"></div>
          </div>
        </Container>
      </DetailContainer>
    );
  }

  if (!book) {
    return (
      <DetailContainer>
        <Container>
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <h2>Book not found</h2>
          </div>
        </Container>
      </DetailContainer>
    );
  }

  return (
    <DetailContainer>
      <Container>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <BookHeader>
            <BookImage 
              src={book.coverImage} 
              alt={book.title}
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/300x400?text=No+Cover';
              }}
            />
            
            <BookInfo>
              <BookTitle>{book.title}</BookTitle>
              <BookAuthor>by {book.author}</BookAuthor>
              
              <BookMeta>
                {book.publishedDate && (
                  <MetaItem>
                    <FaCalendar />
                    {new Date(book.publishedDate).getFullYear()}
                  </MetaItem>
                )}
                {book.pageCount && (
                  <MetaItem>
                    <FaBook />
                    {book.pageCount} pages
                  </MetaItem>
                )}
              </BookMeta>

              <RatingSection>
                <Stars>
                  {renderStars(book.averageRating || 0)}
                </Stars>
                <RatingText>
                  {book.averageRating ? book.averageRating.toFixed(1) : '0.0'} 
                  ({book.ratingsCount || 0} reviews)
                </RatingText>
              </RatingSection>

              {book.genre && book.genre.length > 0 && (
                <GenresContainer>
                  {book.genre.map((genre, index) => (
                    <Genre key={index}>{genre}</Genre>
                  ))}
                </GenresContainer>
              )}

              <Description>{book.description}</Description>

              <ActionButtons>
                <PrimaryButton onClick={handleAddToReadingList}>
                  <FaPlus />
                  Add to Reading List
                </PrimaryButton>
                <SecondaryButton onClick={handleAddToFavorites}>
                  <FaHeart />
                  Add to Favorites
                </SecondaryButton>
              </ActionButtons>
            </BookInfo>
          </BookHeader>
        </motion.div>

        <Section>
          <SectionTitle>Reviews</SectionTitle>
          
          {isAuthenticated && (
            <ReviewForm onSubmit={handleSubmitReview}>
              <h3>Write a Review</h3>
              <StarRating>
                {[1, 2, 3, 4, 5].map((star) => (
                  <RatingStar
                    key={star}
                    active={star <= reviewRating}
                    onClick={() => setReviewRating(star)}
                  />
                ))}
              </StarRating>
              <TextArea
                placeholder="Share your thoughts about this book..."
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
              />
              <PrimaryButton type="submit" disabled={submittingReview}>
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </PrimaryButton>
            </ReviewForm>
          )}

          <ReviewsList>
            {book.reviews && book.reviews.length > 0 ? (
              book.reviews.map((review, index) => (
                <ReviewItem key={index}>
                  <ReviewHeader>
                    <ReviewerInfo>
                      <FaUser />
                      {review.user?.username || 'Anonymous'}
                    </ReviewerInfo>
                    <div>
                      <Stars>
                        {renderStars(review.rating)}
                      </Stars>
                      <ReviewDate>
                        {new Date(review.date).toLocaleDateString()}
                      </ReviewDate>
                    </div>
                  </ReviewHeader>
                  {review.comment && <p>{review.comment}</p>}
                </ReviewItem>
              ))
            ) : (
              <p>No reviews yet. Be the first to review this book!</p>
            )}
          </ReviewsList>
        </Section>

        {similarBooks.length > 0 && (
          <Section>
            <SectionTitle>Similar Books</SectionTitle>
            <SimilarBooksGrid>
              {similarBooks.map((book) => (
                <BookCard key={book._id} book={book} />
              ))}
            </SimilarBooksGrid>
          </Section>
        )}
      </Container>
    </DetailContainer>
  );
};

export default BookDetail;
