import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import styled from 'styled-components';
import { FaUser, FaEdit, FaSave, FaTimes } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';
import axios from 'axios';

const ProfileContainer = styled.div`
  min-height: 100vh;
  padding: 2rem 0;
`;

const Container = styled.div`
  max-width: 800px;
  margin: 0 auto;
  padding: 0 20px;
`;

const ProfileCard = styled(motion.div)`
  background: white;
  border-radius: 20px;
  padding: 3rem;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
`;

const Header = styled.div`
  text-align: center;
  margin-bottom: 3rem;
`;

const Title = styled.h1`
  font-size: 2.5rem;
  font-weight: 700;
  color: #333;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 2rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Label = styled.label`
  font-weight: 600;
  color: #333;
  font-size: 1rem;
`;

const Input = styled.input`
  padding: 1rem;
  border: 2px solid #e1e5e9;
  border-radius: 12px;
  font-size: 1rem;
  transition: all 0.3s ease;
  background: ${props => props.disabled ? '#f8f9fa' : 'white'};

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }

  &:disabled {
    cursor: not-allowed;
  }
`;

const GenreSection = styled.div`
  margin: 1rem 0;
`;

const GenreGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 0.5rem;
  margin-top: 1rem;
`;

const GenreCheckbox = styled.label`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.3s ease;
  border: 2px solid ${props => props.checked ? '#667eea' : '#e1e5e9'};
  background: ${props => props.checked ? '#f0f2ff' : 'white'};

  &:hover {
    background: #f0f2ff;
  }

  input {
    margin: 0;
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-top: 2rem;
`;

const Button = styled.button`
  padding: 1rem 2rem;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1rem;
`;

const PrimaryButton = styled(Button)`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;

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

const SecondaryButton = styled(Button)`
  background: #f8f9fa;
  color: #333;
  border: 2px solid #dee2e6;

  &:hover {
    background: #e9ecef;
  }
`;

const StatsSection = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-top: 2rem;
`;

const StatCard = styled.div`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 1.5rem;
  border-radius: 12px;
  text-align: center;
`;

const StatNumber = styled.div`
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
`;

const StatLabel = styled.div`
  font-size: 0.9rem;
  opacity: 0.9;
`;

const Profile = () => {
  const { user } = useAuth();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    favoriteGenres: [],
    readingGoal: 12
  });
  const [stats, setStats] = useState({
    readBooks: 0,
    favoriteBooks: 0,
    readingListBooks: 0
  });

  const genres = [
    'Fiction', 'Non-Fiction', 'Mystery', 'Romance', 'Sci-Fi', 
    'Fantasy', 'Biography', 'History', 'Self-Help', 'Thriller'
  ];

  useEffect(() => {
    if (user) {
      setFormData({
        username: user.username || '',
        favoriteGenres: user.favoriteGenres || [],
        readingGoal: user.readingGoal || 12
      });
      fetchUserStats();
    }
  }, [user]);

  const fetchUserStats = async () => {
    try {
      const [readBooks, favorites, readingList] = await Promise.all([
        axios.get('/api/users/read-books'),
        axios.get('/api/users/favorites'),
        axios.get('/api/users/reading-list')
      ]);

      setStats({
        readBooks: readBooks.data.length,
        favoriteBooks: favorites.data.length,
        readingListBooks: readingList.data.length
      });
    } catch (error) {
      console.error('Error fetching user stats:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleGenreChange = (genre) => {
    const updatedGenres = formData.favoriteGenres.includes(genre)
      ? formData.favoriteGenres.filter(g => g !== genre)
      : [...formData.favoriteGenres, genre];
    
    setFormData({
      ...formData,
      favoriteGenres: updatedGenres
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.put('/api/users/profile', formData);
      toast.success('Profile updated successfully!');
      setEditing(false);
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      username: user.username || '',
      favoriteGenres: user.favoriteGenres || [],
      readingGoal: user.readingGoal || 12
    });
    setEditing(false);
  };

  return (
    <ProfileContainer>
      <Container>
        <ProfileCard
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Header>
            <Title>
              <FaUser />
              My Profile
            </Title>
          </Header>

          <Form onSubmit={handleSubmit}>
            <FormGroup>
              <Label>Username</Label>
              <Input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                disabled={!editing}
                required
              />
            </FormGroup>

            <FormGroup>
              <Label>Email</Label>
              <Input
                type="email"
                value={user?.email || ''}
                disabled
              />
            </FormGroup>

            <FormGroup>
              <Label>Reading Goal (books per year)</Label>
              <Input
                type="number"
                name="readingGoal"
                value={formData.readingGoal}
                onChange={handleChange}
                disabled={!editing}
                min="1"
                max="365"
              />
            </FormGroup>

            <GenreSection>
              <Label>Favorite Genres</Label>
              <GenreGrid>
                {genres.map((genre) => (
                  <GenreCheckbox 
                    key={genre}
                    checked={formData.favoriteGenres.includes(genre)}
                  >
                    <input
                      type="checkbox"
                      checked={formData.favoriteGenres.includes(genre)}
                      onChange={() => editing && handleGenreChange(genre)}
                      disabled={!editing}
                    />
                    {genre}
                  </GenreCheckbox>
                ))}
              </GenreGrid>
            </GenreSection>

            <ButtonGroup>
              {editing ? (
                <>
                  <PrimaryButton type="submit" disabled={loading}>
                    <FaSave />
                    {loading ? 'Saving...' : 'Save Changes'}
                  </PrimaryButton>
                  <SecondaryButton type="button" onClick={handleCancel}>
                    <FaTimes />
                    Cancel
                  </SecondaryButton>
                </>
              ) : (
                <PrimaryButton type="button" onClick={() => setEditing(true)}>
                  <FaEdit />
                  Edit Profile
                </PrimaryButton>
              )}
            </ButtonGroup>
          </Form>

          <StatsSection>
            <StatCard>
              <StatNumber>{stats.readBooks}</StatNumber>
              <StatLabel>Books Read</StatLabel>
            </StatCard>
            <StatCard>
              <StatNumber>{stats.favoriteBooks}</StatNumber>
              <StatLabel>Favorite Books</StatLabel>
            </StatCard>
            <StatCard>
              <StatNumber>{stats.readingListBooks}</StatNumber>
              <StatLabel>Reading List</StatLabel>
            </StatCard>
          </StatsSection>
        </ProfileCard>
      </Container>
    </ProfileContainer>
  );
};

export default Profile;
