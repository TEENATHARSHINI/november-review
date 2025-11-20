import React from 'react';
import { Link } from 'react-router-dom';
import { FaStar, FaHeart, FaPlus } from 'react-icons/fa';
import styled from 'styled-components';
import { motion } from 'framer-motion';

const CardContainer = styled(motion.div)`
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  height: 100%;
  display: flex;
  flex-direction: column;

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
  }
`;

const BookImage = styled.img`
  width: 100%;
  height: 300px;
  object-fit: cover;
  cursor: pointer;
`;

const BookInfo = styled.div`
  padding: 1.5rem;
  flex: 1;
  display: flex;
  flex-direction: column;
`;

const BookTitle = styled.h3`
  font-size: 1.2rem;
  font-weight: 600;
  color: #333;
  margin-bottom: 0.5rem;
  line-height: 1.4;
  cursor: pointer;
  text-decoration: none;
`;

const BookAuthor = styled.p`
  color: #666;
  font-size: 0.9rem;
  margin-bottom: 1rem;
`;

const BookGenres = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1rem;
`;

const Genre = styled.span`
  background: #f0f2ff;
  color: #667eea;
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 500;
`;

const RatingSection = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
`;

const Stars = styled.div`
  display: flex;
  gap: 0.1rem;
`;

const Star = styled(FaStar)`
  color: ${props => props.filled ? '#ffd700' : '#e0e0e0'};
  font-size: 0.9rem;
`;

const RatingText = styled.span`
  color: #666;
  font-size: 0.9rem;
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 0.5rem;
  margin-top: auto;
`;

const ActionButton = styled.button`
  flex: 1;
  padding: 0.75rem;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  font-size: 0.9rem;
`;

const FavoriteButton = styled(ActionButton)`
  background: ${props => props.isFavorite ? '#ff6b6b' : '#f8f9fa'};
  color: ${props => props.isFavorite ? 'white' : '#333'};
  border: 1px solid ${props => props.isFavorite ? '#ff6b6b' : '#dee2e6'};

  &:hover {
    background: ${props => props.isFavorite ? '#ff5252' : '#e9ecef'};
  }
`;

const AddToListButton = styled(ActionButton)`
  background: #667eea;
  color: white;

  &:hover {
    background: #5a67d8;
  }
`;

const BookCard = ({ book, onAddToFavorites, onAddToReadingList, isFavorite = false }) => {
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

  return (
    <CardContainer
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Link to={`/books/${book._id}`}>
        <BookImage 
          src={book.coverImage} 
          alt={book.title}
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/300x400?text=No+Cover';
          }}
        />
      </Link>
      
      <BookInfo>
        <Link to={`/books/${book._id}`} style={{ textDecoration: 'none' }}>
          <BookTitle>{book.title}</BookTitle>
        </Link>
        
        <BookAuthor>by {book.author}</BookAuthor>
        
        {book.genre && book.genre.length > 0 && (
          <BookGenres>
            {book.genre.slice(0, 2).map((genre, index) => (
              <Genre key={index}>{genre}</Genre>
            ))}
          </BookGenres>
        )}
        
        <RatingSection>
          <Stars>
            {renderStars(book.averageRating || 0)}
          </Stars>
          <RatingText>
            {book.averageRating ? book.averageRating.toFixed(1) : '0.0'} 
            ({book.ratingsCount || 0})
          </RatingText>
        </RatingSection>
        
        <ActionButtons>
          <FavoriteButton 
            isFavorite={isFavorite}
            onClick={() => onAddToFavorites && onAddToFavorites(book._id)}
          >
            <FaHeart />
            {isFavorite ? 'Favorited' : 'Favorite'}
          </FavoriteButton>
          
          <AddToListButton onClick={() => onAddToReadingList && onAddToReadingList(book._id)}>
            <FaPlus />
            Add to List
          </AddToListButton>
        </ActionButtons>
      </BookInfo>
    </CardContainer>
  );
};

export default BookCard;
