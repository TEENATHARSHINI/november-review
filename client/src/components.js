import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { famousBooks } from './bookData';
import EnhancedReports from './components/EnhancedReports';
import { useAuth } from './contexts/AuthContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// Reusable Stat Card Component
const StatCard = ({ title, value, icon, color, loading, error, description }) => {
  const iconMap = {
    users: (
      <path d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
    ),
    'user-check': (
      <>
        <path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
        <circle cx="8.5" cy="7" r="4" />
        <path d="M17 11l2 2 4-4" />
      </>
    ),
    activity: (
      <>
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </>
    )
  };

  return (
    <div style={{
      background: 'white',
      borderRadius: '10px',
      padding: '1.5rem',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
      borderLeft: `4px solid ${color}`,
      transition: 'transform 0.2s, box-shadow 0.2s',
      '&:hover': {
        transform: 'translateY(-2px)',
        boxShadow: '0 6px 12px rgba(0, 0, 0, 0.1)'
      }
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h3 style={{ 
            margin: '0 0 0.5rem 0', 
            fontSize: '0.75rem',
            fontWeight: '600',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            color: '#718096'
          }}>
            {title}
          </h3>
          {loading ? (
            <div style={{ 
              width: '60px', 
              height: '28px', 
              background: '#e2e8f0', 
              borderRadius: '4px',
              margin: '0.5rem 0'
            }}></div>
          ) : error ? (
            <div style={{ color: '#e53e3e', fontSize: '0.875rem' }}>Error</div>
          ) : (
            <div style={{ 
              fontSize: '1.875rem', 
              fontWeight: '700',
              color: '#2d3748',
              lineHeight: '1.2'
            }}>
              {typeof value === 'number' ? value.toLocaleString() : value}
            </div>
          )}
          <div style={{ 
            fontSize: '0.75rem',
            color: '#718096',
            marginTop: '0.5rem'
          }}>
            {description}
          </div>
        </div>
        <div style={{
          width: '48px',
          height: '48px',
          borderRadius: '8px',
          background: `${color}15`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          marginLeft: '1rem'
        }}>
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            width="24" 
            height="24" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke={color} 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round"
            style={{ width: '20px', height: '20px' }}
          >
            {iconMap[icon] || iconMap.users}
          </svg>
        </div>
      </div>
    </div>
  );
};

// useAuth is imported from contexts/AuthContext

export const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav style={{
      background: 'rgba(255, 255, 255, 0.95)',
      backdropFilter: 'blur(10px)',
      padding: '1rem 0',
      boxShadow: '0 2px 20px rgba(0, 0, 0, 0.1)',
      position: 'sticky',
      top: 0,
      zIndex: 1000
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '0 20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <Link to="/" style={{
          fontSize: '1.8rem',
          fontWeight: '700',
          color: '#667eea',
          textDecoration: 'none'
        }}>
          📚 BookVerse
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <Link to="/books" style={{ color: '#333', textDecoration: 'none', fontWeight: '500' }}>
            Browse Books
          </Link>
          <Link to="/quiz" style={{ color: '#333', textDecoration: 'none', fontWeight: '500' }}>
            Quiz
          </Link>
          {isAuthenticated ? (
            <>
              <Link to="/recommendations" style={{ color: '#333', textDecoration: 'none', fontWeight: '500' }}>
                Recommendations
              </Link>
              <Link to="/reports" style={{ color: '#333', textDecoration: 'none', fontWeight: '500' }}>
                Reports
              </Link>
              <Link to="/add-books" style={{ color: '#333', textDecoration: 'none', fontWeight: '500' }}>
                Add Books
              </Link>

              <Link to="/profile" style={{ color: '#333', textDecoration: 'none', fontWeight: '500' }}>
                Profile
              </Link>
              <button onClick={handleLogout} style={{
                background: 'none',
                border: 'none',
                color: '#333',
                cursor: 'pointer',
                fontWeight: '500'
              }}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" style={{ color: '#333', textDecoration: 'none', fontWeight: '500' }}>
                Login
              </Link>
              <Link to="/register" style={{ color: '#333', textDecoration: 'none', fontWeight: '500' }}>
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export const Home = () => {
  const [books, setBooks] = useState([]);

  useEffect(() => {
    fetchTrendingBooks();
  }, []);

  const fetchTrendingBooks = async () => {
    try {
      const response = await axios.get('/api/books?limit=6');
      setBooks(response.data.books || []);
    } catch (error) {
      console.error('Error fetching books:', error);
    }
  };

  return (
    <div>
      <section style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        padding: '6rem 0',
        textAlign: 'center'
      }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '0 20px' }}>
          <h1 style={{ fontSize: '3.5rem', fontWeight: '700', marginBottom: '1.5rem' }}>
            Discover Your Next Favorite Book
          </h1>
          <p style={{ fontSize: '1.3rem', marginBottom: '2rem', opacity: '0.9' }}>
            Get personalized book recommendations based on your reading preferences
          </p>
          <Link to="/books" style={{
            display: 'inline-block',
            background: 'white',
            color: '#667eea',
            padding: '1rem 2rem',
            borderRadius: '50px',
            textDecoration: 'none',
            fontWeight: '600',
            fontSize: '1.1rem'
          }}>
            Start Exploring →
          </Link>
        </div>
      </section>

      <section style={{ padding: '6rem 0', background: '#f8f9fa' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px' }}>
          <h2 style={{ textAlign: 'center', fontSize: '2.5rem', fontWeight: '700', marginBottom: '3rem', color: '#333' }}>
            Explore Literary Worlds
          </h2>
          
          {/* Inspirational Quotes */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', 
            gap: '2rem',
            marginBottom: '4rem'
          }}>
            <div style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              padding: '2rem',
              borderRadius: '15px',
              textAlign: 'center',
              boxShadow: '0 8px 25px rgba(102, 126, 234, 0.3)'
            }}>
              <h3 style={{ fontSize: '1.3rem', fontWeight: '600', marginBottom: '1rem' }}>
                "A reader lives a thousand lives before he dies."
              </h3>
              <p style={{ fontSize: '1rem', opacity: '0.9' }}>— George R.R. Martin</p>
            </div>
            
            <div style={{
              background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
              color: 'white',
              padding: '2rem',
              borderRadius: '15px',
              textAlign: 'center',
              boxShadow: '0 8px 25px rgba(240, 147, 251, 0.3)'
            }}>
              <h3 style={{ fontSize: '1.3rem', fontWeight: '600', marginBottom: '1rem' }}>
                "Books are a uniquely portable magic."
              </h3>
              <p style={{ fontSize: '1rem', opacity: '0.9' }}>— Stephen King</p>
            </div>
            
            <div style={{
              background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
              color: 'white',
              padding: '2rem',
              borderRadius: '15px',
              textAlign: 'center',
              boxShadow: '0 8px 25px rgba(79, 172, 254, 0.3)'
            }}>
              <h3 style={{ fontSize: '1.3rem', fontWeight: '600', marginBottom: '1rem' }}>
                "Reading is to the mind what exercise is to the body."
              </h3>
              <p style={{ fontSize: '1rem', opacity: '0.9' }}>— Joseph Addison</p>
            </div>
          </div>

          {/* Genre Introduction */}
          <div style={{
            background: 'white',
            padding: '3rem',
            borderRadius: '20px',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)'
          }}>
            <h3 style={{ fontSize: '2rem', fontWeight: '700', textAlign: 'center', marginBottom: '2rem', color: '#333' }}>
              Discover Your Perfect Genre
            </h3>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '2rem'
            }}>
              <div style={{ textAlign: 'center', padding: '1.5rem' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📚</div>
                <h4 style={{ fontSize: '1.3rem', fontWeight: '600', marginBottom: '0.5rem', color: '#667eea' }}>Fiction</h4>
                <p style={{ color: '#666', lineHeight: '1.6' }}>Escape into imaginary worlds filled with compelling characters and captivating stories.</p>
              </div>
              
              <div style={{ textAlign: 'center', padding: '1.5rem' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🧠</div>
                <h4 style={{ fontSize: '1.3rem', fontWeight: '600', marginBottom: '0.5rem', color: '#667eea' }}>Self-Help</h4>
                <p style={{ color: '#666', lineHeight: '1.6' }}>Transform your life with practical wisdom and actionable insights from experts.</p>
              </div>
              
              <div style={{ textAlign: 'center', padding: '1.5rem' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔍</div>
                <h4 style={{ fontSize: '1.3rem', fontWeight: '600', marginBottom: '0.5rem', color: '#667eea' }}>Mystery</h4>
                <p style={{ color: '#666', lineHeight: '1.6' }}>Unravel puzzles and solve crimes in thrilling tales of suspense and intrigue.</p>
              </div>
              
              <div style={{ textAlign: 'center', padding: '1.5rem' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🏰</div>
                <h4 style={{ fontSize: '1.3rem', fontWeight: '600', marginBottom: '0.5rem', color: '#667eea' }}>Fantasy</h4>
                <p style={{ color: '#666', lineHeight: '1.6' }}>Journey to magical realms where anything is possible and adventure awaits.</p>
              </div>
              
              <div style={{ textAlign: 'center', padding: '1.5rem' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>💝</div>
                <h4 style={{ fontSize: '1.3rem', fontWeight: '600', marginBottom: '0.5rem', color: '#667eea' }}>Romance</h4>
                <p style={{ color: '#666', lineHeight: '1.6' }}>Experience the beauty of love stories that warm the heart and inspire the soul.</p>
              </div>
              
              <div style={{ textAlign: 'center', padding: '1.5rem' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🚀</div>
                <h4 style={{ fontSize: '1.3rem', fontWeight: '600', marginBottom: '0.5rem', color: '#667eea' }}>Sci-Fi</h4>
                <p style={{ color: '#666', lineHeight: '1.6' }}>Explore the future and beyond with technology, space, and scientific wonders.</p>
              </div>
            </div>
            
            <div style={{ textAlign: 'center', marginTop: '3rem' }}>
              <Link to="/books" style={{
                display: 'inline-block',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                padding: '1rem 2.5rem',
                borderRadius: '50px',
                textDecoration: 'none',
                fontWeight: '600',
                fontSize: '1.1rem',
                boxShadow: '0 8px 25px rgba(102, 126, 234, 0.3)',
                transition: 'transform 0.3s ease'
              }}>
                Browse Our Collection →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
  export const Quiz = () => {
    const questions = [
      {
        id: 1,
        question: 'Who wrote "Pride and Prejudice"?',
        options: ['Charlotte Brontë', 'Jane Austen', 'Emily Brontë', 'Mary Shelley'],
        correctIndex: 1
      },
      {
        id: 2,
        question: 'Which novel is set in the dystopian nation of Panem?',
        options: ['Divergent', 'The Maze Runner', 'The Hunger Games', 'Fahrenheit 451'],
        correctIndex: 2
      },
      {
        id: 3,
        question: 'What is the name of the wizarding school Harry Potter attends?',
        options: ['Beauxbatons', 'Ilvermorny', 'Durmstrang', 'Hogwarts'],
        correctIndex: 3
      },
      {
        id: 4,
        question: '"1984" was written by which author?',
        options: ['Aldous Huxley', 'George Orwell', 'Ray Bradbury', 'Kurt Vonnegut'],
        correctIndex: 1
      },
      {
        id: 5,
        question: 'Which book begins with the line: "Call me Ishmael."?',
        options: ['Moby-Dick', 'The Old Man and the Sea', 'Heart of Darkness', 'Lord of the Flies'],
        correctIndex: 0
      },
      {
        id: 6,
        question: 'Which author wrote the "A Song of Ice and Fire" series?',
        options: ['J.R.R. Tolkien', 'George R.R. Martin', 'C.S. Lewis', 'Patrick Rothfuss'],
        correctIndex: 1
      },
      {
        id: 7,
        question: 'In literary terms, what is a "protagonist"?',
        options: ['The main character in a story', 'A secondary character', 'The narrator of the novel', 'The antagonist\'s ally'],
        correctIndex: 0
      }
    ];

    const [current, setCurrent] = React.useState(0);
    const [answers, setAnswers] = React.useState(Array(questions.length).fill(null));
    const [showResults, setShowResults] = React.useState(false);
    const { isAuthenticated } = useAuth();
    const [history, setHistory] = useState([]);
    const [saving, setSaving] = useState(false);

    const handleSelect = (index) => {
      const updated = [...answers];
      updated[current] = index;
      setAnswers(updated);
    };

    const handleNext = () => {
      if (current < questions.length - 1) setCurrent(current + 1);
    };

    const handlePrev = () => {
      if (current > 0) setCurrent(current - 1);
    };

    const handleSubmit = async () => {
      // show results immediately
      setShowResults(true);

      // if user is authenticated, save to backend
      if (isAuthenticated) {
        setSaving(true);
        try {
          const payload = {
            answers: answers.map((a, idx) => ({ questionId: questions[idx].id, selectedIndex: a })),
            score,
            total: questions.length
          };
          await axios.post('/api/quiz', payload);
          // refresh history
          const res = await axios.get('/api/quiz/history');
          setHistory(res.data.quizzes || []);
        } catch (err) {
          console.error('Error saving quiz:', err?.response?.data || err.message);
        } finally {
          setSaving(false);
        }
      }
    };

    const score = answers.reduce((acc, ans, idx) => {
      if (ans === questions[idx].correctIndex) return acc + 1;
      return acc;
    }, 0);

    const resetQuiz = () => {
      setAnswers(Array(questions.length).fill(null));
      setCurrent(0);
      setShowResults(false);
    };

    React.useEffect(() => {
      const fetchHistory = async () => {
        if (!isAuthenticated) return;
        try {
          const res = await axios.get('/api/quiz/history');
          setHistory(res.data.quizzes || []);
        } catch (err) {
          console.error('Error fetching quiz history:', err?.response?.data || err.message);
        }
      };

      fetchHistory();
    }, [isAuthenticated]);

    if (showResults) {
      const percentage = Math.round((score / questions.length) * 100);
      const message = percentage >= 80 ? 'Excellent reader!' : percentage >= 50 ? 'Nice job!' : 'Good try — keep reading!';

      return (
        <div style={{ padding: '3rem', maxWidth: '900px', margin: '0 auto' }}>
          <div style={{ background: 'linear-gradient(135deg,#667eea 0%,#764ba2 100%)', color: 'white', padding: '1.5rem', borderRadius: '12px' }}>
            <h2 style={{ margin: 0 }}>Quiz Results</h2>
          </div>

          <div style={{ textAlign: 'center', marginTop: '-32px' }}>
            <div style={{ display: 'inline-block', background: 'white', padding: '1.5rem 2rem', borderRadius: '12px', boxShadow: '0 8px 30px rgba(0,0,0,0.08)' }}>
              <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#2d3748' }}>{score} / {questions.length}</div>
              <div style={{ color: '#718096', marginTop: '0.25rem' }}>{percentage}% — {message}</div>
            </div>
          </div>

          <div style={{ marginTop: '1.5rem', background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.06)' }}>
            {questions.map((q, i) => (
              <div key={q.id} style={{ marginBottom: '1rem' }}>
                <div style={{ fontWeight: 700, color: '#333', marginBottom: '0.5rem' }}>{i + 1}. {q.question}</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.5rem' }}>
                  {q.options.map((opt, oi) => {
                    const isUser = answers[i] === oi;
                    const isCorrect = q.correctIndex === oi;
                    return (
                      <div key={oi} style={{
                        padding: '0.6rem 0.75rem',
                        borderRadius: '8px',
                        background: isCorrect ? '#e6fffa' : isUser ? '#fff7ed' : '#f7fafc',
                        border: isCorrect ? '1px solid #2f855a' : isUser ? '1px solid #dd6b20' : '1px solid #edf2f7',
                        color: '#2d3748'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontWeight: isCorrect ? 700 : 500 }}>{opt}</span>
                          {isCorrect && <span style={{ color: '#2f855a', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}><span role="img" aria-label="correct">✅</span>Correct</span>}
                          {!isCorrect && isUser && <span style={{ color: '#dd6b20', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}><span role="img" aria-label="your-answer">❌</span>Your answer</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem', justifyContent: 'center', alignItems: 'center' }}>
            <button onClick={resetQuiz} style={{ padding: '0.75rem 1.25rem', borderRadius: '8px', background: '#667eea', color: 'white', border: 'none', cursor: 'pointer' }}>Retake Quiz</button>
            <button onClick={() => { setShowResults(false); setCurrent(0); }} style={{ padding: '0.75rem 1.25rem', borderRadius: '8px', background: '#f1f5f9', color: '#333', border: 'none', cursor: 'pointer' }}>Review Answers</button>
            {isAuthenticated ? (
              <div style={{ marginLeft: '1rem', color: '#4a5568' }}>{saving ? 'Saving...' : 'Saved to your history'}</div>
            ) : (
              <div style={{ marginLeft: '1rem', color: '#a0aec0' }}>Log in to save your quiz history</div>
            )}
          </div>

          {isAuthenticated && history.length > 0 && (
            <div style={{ marginTop: '1.5rem' }}>
              <h3 style={{ marginBottom: '0.5rem' }}>Your Recent Attempts</h3>
              <div style={{ display: 'grid', gap: '0.5rem' }}>
                {history.map(h => (
                  <div key={h._id} style={{ padding: '0.6rem', borderRadius: '8px', background: 'white', border: '1px solid #edf2f7', display: 'flex', justifyContent: 'space-between' }}>
                    <div>Score: <strong>{h.score}/{h.total}</strong></div>
                    <div style={{ color: '#718096' }}>{new Date(h.createdAt).toLocaleString()}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      );
    }

    const q = questions[current];

    const progressPercent = Math.round(((current) / questions.length) * 100);

    return (
      <div style={{ padding: '2rem', maxWidth: '900px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 style={{ margin: 0, color: '#2d3748' }}>📚 Book Quiz</h2>
          <div style={{ color: '#718096' }}>Question {current + 1} / {questions.length}</div>
        </div>

        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'0.35rem', color:'#718096', fontSize:'0.9rem' }}>
          <span>Progress</span>
          <span>{progressPercent}%</span>
        </div>
        <div style={{ height: '8px', background: '#e6edf6', borderRadius: '999px', overflow: 'hidden', marginBottom: '1.25rem' }}>
          <div style={{ width: `${progressPercent}%`, height: '100%', background: 'linear-gradient(90deg,#667eea,#764ba2)', transition: 'width 300ms ease' }} />
        </div>

        <div style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 8px 30px rgba(0,0,0,0.06)' }}>
          <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#2d3748', marginBottom: '0.5rem' }}>{q.question}</div>
          <div style={{ color: '#718096', marginBottom: '1rem' }}>Select the best answer</div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            {q.options.map((opt, i) => {
              const isSelected = answers[current] === i;
              return (
                <button
                  key={i}
                  onClick={() => handleSelect(i)}
                  style={{
                    padding: '0.85rem 1rem',
                    borderRadius: '10px',
                    border: isSelected ? '2px solid #667eea' : '1px solid #e6edf6',
                    background: isSelected ? 'linear-gradient(135deg,#eef2ff,#e0e7ff)' : 'white',
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontWeight: 600,
                    boxShadow: isSelected ? '0 6px 18px rgba(102,126,234,0.12)' : 'none',
                    transition: 'transform 200ms ease, box-shadow 200ms ease, border 200ms ease'
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 18px rgba(0,0,0,0.06)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = isSelected ? '0 6px 18px rgba(102,126,234,0.12)' : 'none'; }}
                >
                  <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
                    <div style={{ width:'28px', height:'28px', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, color: isSelected ? '#4c51bf' : '#718096', background: isSelected ? '#e9d8fd' : '#f1f5f9', border: '1px solid #e2e8f0' }}>
                      {String.fromCharCode(65 + i)}
                    </div>
                    <span style={{ flex:1 }}>{opt}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
          <button onClick={handlePrev} disabled={current === 0} style={{ padding: '0.6rem 1rem', borderRadius: '8px', background: current === 0 ? '#f8fafc' : 'white', border: '1px solid #e6edf6', cursor: current === 0 ? 'not-allowed' : 'pointer', color: current === 0 ? '#94a3b8' : '#2d3748' }}>← Previous</button>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {current < questions.length - 1 ? (
              <button onClick={handleNext} disabled={answers[current] === null} style={{ padding: '0.6rem 1rem', borderRadius: '8px', background: answers[current] === null ? '#f8fafc' : '#667eea', color: answers[current] === null ? '#94a3b8' : 'white', border: 'none', cursor: answers[current] === null ? 'not-allowed' : 'pointer' }}>Next →</button>
            ) : (
              <button onClick={handleSubmit} disabled={answers[current] === null} style={{ padding: '0.6rem 1rem', borderRadius: '8px', background: answers[current] === null ? '#f8fafc' : '#2f855a', color: answers[current] === null ? '#94a3b8' : 'white', border: 'none', cursor: answers[current] === null ? 'not-allowed' : 'pointer' }}>Submit ✅</button>
            )}
          </div>
        </div>
      </div>
    );
  };

export const Books = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [selectedAuthor, setSelectedAuthor] = useState('');
  const [selectedRating, setSelectedRating] = useState('');
  const [selectedBook, setSelectedBook] = useState(null);
  const [feedback, setFeedback] = useState({ rating: 5, comment: '' });
  const [readingBook, setReadingBook] = useState(null);
  const [showPayment, setShowPayment] = useState(null);
  const [wishlistCount, setWishlistCount] = useState(
    parseInt(localStorage.getItem('wishlistCount') || '0')
  );
  const [hoveredBook, setHoveredBook] = useState(null);
  const navigate = useNavigate();

  const genres = ['Fiction', 'Non-Fiction', 'Mystery', 'Romance', 'Sci-Fi', 'Fantasy', 'Biography', 'History', 'Self-Help', 'Thriller'];
  const authors = ['Paulo Coelho', 'James Clear', 'Stephen R. Covey', 'Napoleon Hill', 'Harper Lee', 'George Orwell', 'F. Scott Fitzgerald', 'J.K. Rowling', 'J.D. Salinger', 'J.R.R. Tolkien', 'Jane Austen', 'Dan Brown', 'Khaled Hosseini', 'Yann Martel', 'Stieg Larsson', 'Suzanne Collins', 'Gillian Flynn', 'Markus Zusak', 'John Green', 'Walter Isaacson', 'Yuval Noah Harari', 'Colleen Hoover', 'Delia Owens', 'Taylor Jenkins Reid', 'Tara Westover', 'Alex Michaelides', 'Michelle Obama', 'Matt Haig', 'Andy Weir', 'Richard Osman', 'Kazuo Ishiguro'];
  const ratings = ['4.0+', '4.2+', '4.4+'];

  useEffect(() => {
    setBooks(famousBooks);
    setLoading(false);
  }, []);

  const filteredBooks = books.filter(book => {
    const matchesSearch = book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         book.author.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesGenre = selectedGenre === '' || book.genre.includes(selectedGenre);
    const matchesAuthor = selectedAuthor === '' || book.author === selectedAuthor;
    const matchesRating = selectedRating === '' || 
                         (selectedRating === '4.0+' && book.averageRating >= 4.0) ||
                         (selectedRating === '4.2+' && book.averageRating >= 4.2) ||
                         (selectedRating === '4.4+' && book.averageRating >= 4.4);
    return matchesSearch && matchesGenre && matchesAuthor && matchesRating;
  });

  const handleBookClick = (book) => {
    setSelectedBook(book);
  };

  const handleFeedbackSubmit = (e) => {
    e.preventDefault();
    alert(`Thank you for your feedback!\nRating: ${feedback.rating}/5\nComment: ${feedback.comment}`);
    setFeedback({ rating: 5, comment: '' });
  };

  const handleReadBook = (book) => {
    setReadingBook(book);
    setSelectedBook(null);
  };

  const handleWishlist = (book) => {
    const newCount = wishlistCount + 1;
    setWishlistCount(newCount);
    localStorage.setItem('wishlistCount', newCount.toString());
    alert(`"${book.title}" added to wishlist! Total wishlist items: ${newCount}`);
  };

  const handleBuyNow = (book) => {
    setShowPayment(book);
    setSelectedBook(null);
  };

  const generateQRCode = (book) => {
    // Generate UPI payment link for GPay
    const amount = Math.floor(Math.random() * 500) + 200; // Random price between 200-700
    const upiId = "bookverse@paytm"; // Example UPI ID
    const upiLink = `upi://pay?pa=${upiId}&pn=BookVerse&am=${amount}&cu=INR&tn=Payment for ${book.title}`;
    
    // Create QR code URL using QR Server API
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(upiLink)}`;
    return { qrCodeUrl, amount };
  };

  if (loading) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading books...</div>;
  }

  // Reading Book View
  if (readingBook) {
    const sampleContent = {
      'The Alchemist': 'Chapter 1: The Boy\'s Name Was Santiago\n\nThe boy\'s name was Santiago. Dusk was falling as the boy arrived with his herd at an abandoned church. The roof had fallen in long ago, and an enormous sycamore had grown on the spot where the sacristy had once stood.\n\nHe decided to spend the night there. He saw to it that all the sheep entered through the ruined gate, and then laid some planks across it to prevent the flock from wandering away during the night...\n\n[This is a sample excerpt. In a real app, you would load the full book content from your database or API.]',
      'Atomic Habits': 'Chapter 1: The Surprising Power of Atomic Habits\n\nTHE FATE OF British Cycling changed one day in 2003. The organization, which was the governing body for professional cycling in Great Britain, had recently hired Dave Brailsford as its new performance director.\n\nAt the time, professional cyclists in Great Britain had endured nearly one hundred years of mediocrity. Since 1908, British riders had won just a single gold medal at the Olympic Games, and they had fared even worse in cycling\'s biggest race, the Tour de France...\n\n[This is a sample excerpt. In a real app, you would load the full book content from your database or API.]',
      'default': 'Sample Book Content\n\nThis is where the full book content would be displayed. In a real application, you would:\n\n1. Load the complete book text from your database\n2. Implement proper pagination or scrolling\n3. Add reading progress tracking\n4. Include bookmarking features\n5. Provide font size and theme options\n\nFor now, this is a demonstration of the reading interface.'
    };

    const content = sampleContent[readingBook.title] || sampleContent.default;

    return (
      <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto', background: '#f8f9fa', minHeight: '100vh' }}>
        <div style={{ background: 'white', padding: '2rem', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)' }}>
          <button 
            onClick={() => setReadingBook(null)}
            style={{
              background: '#667eea',
              color: 'white',
              border: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '6px',
              cursor: 'pointer',
              marginBottom: '2rem'
            }}
          >
            ← Back to Books
          </button>
          
          <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', color: '#333' }}>{readingBook.title}</h1>
          <h2 style={{ fontSize: '1.2rem', color: '#667eea', marginBottom: '2rem' }}>by {readingBook.author}</h2>
          
          <div style={{
            fontSize: '1.1rem',
            lineHeight: '1.8',
            color: '#444',
            whiteSpace: 'pre-line',
            fontFamily: 'Georgia, serif'
          }}>
            {content}
          </div>
        </div>
      </div>
    );
  }

  // Payment QR Code View
  if (showPayment) {
    const { qrCodeUrl, amount } = generateQRCode(showPayment);
    
    return (
      <div style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
        <div style={{ background: 'white', padding: '3rem', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)', textAlign: 'center' }}>
          <button 
            onClick={() => setShowPayment(null)}
            style={{
              background: '#667eea',
              color: 'white',
              border: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '6px',
              cursor: 'pointer',
              marginBottom: '2rem',
              float: 'left'
            }}
          >
            ← Back
          </button>
          
          <div style={{ clear: 'both' }}>
            <h2 style={{ fontSize: '1.8rem', marginBottom: '1rem', color: '#333' }}>Complete Your Purchase</h2>
            <h3 style={{ fontSize: '1.3rem', color: '#667eea', marginBottom: '2rem' }}>{showPayment.title}</h3>
            
            <div style={{ marginBottom: '2rem' }}>
              <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#2c3e50' }}>₹{amount}</p>
            </div>
            
            <div style={{ marginBottom: '2rem' }}>
              <img 
                src={qrCodeUrl} 
                alt="Payment QR Code" 
                style={{ maxWidth: '200px', border: '2px solid #e1e5e9', borderRadius: '8px' }}
              />
            </div>
            
            <div style={{ background: '#f8f9fa', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem' }}>
              <h4 style={{ marginBottom: '1rem', color: '#333' }}>How to Pay:</h4>
              <ol style={{ textAlign: 'left', color: '#666', lineHeight: '1.6' }}>
                <li>Open Google Pay, PhonePe, or any UPI app</li>
                <li>Scan the QR code above</li>
                <li>Verify the amount: ₹{amount}</li>
                <li>Complete the payment</li>
              </ol>
            </div>
            
            <p style={{ color: '#666', fontSize: '0.9rem' }}>Secure payment powered by UPI</p>
          </div>
        </div>
      </div>
    );
  }

  if (selectedBook) {
    return (
      <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
        <button 
          onClick={() => setSelectedBook(null)}
          style={{
            background: 'none',
            border: '2px solid #667eea',
            color: '#667eea',
            padding: '0.5rem 1rem',
            borderRadius: '6px',
            cursor: 'pointer',
            marginBottom: '2rem',
            fontSize: '1rem'
          }}
        >
          ← Back to Books
        </button>
        
        <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
          <img
            src={selectedBook.coverImage}
            alt={selectedBook.title}
            style={{
              width: '300px',
              height: '400px',
              objectFit: 'cover',
              borderRadius: '12px',
              boxShadow: '0 8px 20px rgba(0, 0, 0, 0.15)'
            }}
          />
          
          <div style={{ flex: 1, minWidth: '300px' }}>
            <h1 style={{ margin: '0 0 0.5rem 0', fontSize: '2.5rem', color: '#333' }}>{selectedBook.title}</h1>
            <h2 style={{ margin: '0 0 1rem 0', fontSize: '1.5rem', color: '#667eea' }}>by {selectedBook.author}</h2>
            
            <div style={{ marginBottom: '1.5rem' }}>
              <span style={{ fontSize: '1.2rem', color: '#f39c12' }}>
                {'⭐'.repeat(Math.floor(selectedBook.averageRating))} {selectedBook.averageRating}/5
              </span>
              <span style={{ marginLeft: '1rem', color: '#666' }}>
                {selectedBook.pageCount} pages • {new Date(selectedBook.publishedDate).getFullYear()}
              </span>
            </div>
            
            <p style={{ fontSize: '1.1rem', lineHeight: '1.6', color: '#555', marginBottom: '2rem' }}>
              {selectedBook.description}
            </p>
            
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
              <button 
                onClick={() => handleReadBook(selectedBook)}
                style={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  border: 'none',
                  padding: '1rem 2rem',
                  borderRadius: '8px',
                  fontSize: '1.1rem',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                📖 Read Book
              </button>
              
              <button 
                onClick={() => handleWishlist(selectedBook)}
                style={{
                  background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                  color: 'white',
                  border: 'none',
                  padding: '1rem 2rem',
                  borderRadius: '8px',
                  fontSize: '1.1rem',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                ❤️ Wishlist
              </button>
              
              <button 
                onClick={() => handleBuyNow(selectedBook)}
                style={{
                  background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                  color: 'white',
                  border: 'none',
                  padding: '1rem 2rem',
                  borderRadius: '8px',
                  fontSize: '1.1rem',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                🛒 Buy Now
              </button>
            </div>
          </div>
        </div>
        
        <div style={{
          background: 'white',
          padding: '2rem',
          borderRadius: '12px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
          marginTop: '3rem'
        }}>
          <h3 style={{ marginBottom: '1.5rem', fontSize: '1.5rem', color: '#333' }}>Leave Your Feedback</h3>
          
          <form onSubmit={handleFeedbackSubmit}>
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#333' }}>
                Rating:
              </label>
              <select
                value={feedback.rating}
                onChange={(e) => setFeedback({ ...feedback, rating: parseInt(e.target.value) })}
                style={{
                  padding: '0.75rem',
                  border: '2px solid #e1e5e9',
                  borderRadius: '8px',
                  fontSize: '1rem',
                  width: '200px'
                }}
              >
                <option value={5}>⭐⭐⭐⭐⭐ (5 stars)</option>
                <option value={4}>⭐⭐⭐⭐ (4 stars)</option>
                <option value={3}>⭐⭐⭐ (3 stars)</option>
                <option value={2}>⭐⭐ (2 stars)</option>
                <option value={1}>⭐ (1 star)</option>
              </select>
            </div>
            
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#333' }}>
                Your Review:
              </label>
              <textarea
                value={feedback.comment}
                onChange={(e) => setFeedback({ ...feedback, comment: e.target.value })}
                placeholder="Share your thoughts about this book..."
                rows={4}
                style={{
                  width: '100%',
                  padding: '1rem',
                  border: '2px solid #e1e5e9',
                  borderRadius: '8px',
                  fontSize: '1rem',
                  resize: 'vertical'
                }}
              />
            </div>
            
            <button
              type="submit"
              style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                border: 'none',
                padding: '1rem 2rem',
                borderRadius: '8px',
                fontSize: '1.1rem',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              Submit Feedback
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '2rem', fontSize: '2.5rem', color: '#333' }}>Browse Books</h1>
      
      <div style={{ marginBottom: '2rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <input
          type="text"
          placeholder="Search books..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            padding: '0.75rem',
            border: '2px solid #e1e5e9',
            borderRadius: '8px',
            fontSize: '1rem',
            minWidth: '300px'
          }}
        />
        <select
          value={selectedGenre}
          onChange={(e) => setSelectedGenre(e.target.value)}
          style={{
            padding: '0.75rem',
            border: '2px solid #e1e5e9',
            borderRadius: '8px',
            fontSize: '1rem'
          }}
        >
          <option value="">All Genres</option>
          {genres.map(genre => (
            <option key={genre} value={genre}>{genre}</option>
          ))}
        </select>
        <select
          value={selectedAuthor}
          onChange={(e) => setSelectedAuthor(e.target.value)}
          style={{
            padding: '0.75rem',
            border: '2px solid #e1e5e9',
            borderRadius: '8px',
            fontSize: '1rem'
          }}
        >
          <option value="">All Authors</option>
          {authors.map(author => (
            <option key={author} value={author}>{author}</option>
          ))}
        </select>
        <select
          value={selectedRating}
          onChange={(e) => setSelectedRating(e.target.value)}
          style={{
            padding: '0.75rem',
            border: '2px solid #e1e5e9',
            borderRadius: '8px',
            fontSize: '1rem'
          }}
        >
          <option value="">All Ratings</option>
          {ratings.map(rating => (
            <option key={rating} value={rating}>{rating}</option>
          ))}
        </select>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: '2rem'
      }}>
        {filteredBooks.map(book => (
          <div 
            key={book._id} 
            onClick={() => setHoveredBook(hoveredBook === book._id ? null : book._id)}
            style={{
              background: 'white',
              borderRadius: '12px',
              padding: '1.5rem',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
              transition: 'transform 0.2s, box-shadow 0.2s',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-5px)';
              e.currentTarget.style.boxShadow = '0 8px 20px rgba(0, 0, 0, 0.15)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
            }}
          >
            <img
              src={book.coverImage}
              alt={book.title}
              style={{
                width: '100%',
                height: '200px',
                objectFit: 'cover',
                borderRadius: '8px',
                marginBottom: '1rem'
              }}
            />
            <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.2rem' }}>{book.title}</h3>
            <p style={{ color: '#666', margin: '0 0 0.5rem 0' }}>by {book.author}</p>
            <p style={{ color: '#888', fontSize: '0.9rem', margin: '0 0 1rem 0' }}>
              {book.description?.substring(0, 100)}...
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#667eea', fontWeight: '600' }}>
                ⭐ {book.averageRating}/5
              </span>
              {hoveredBook !== book._id && (
                <span 
                  onClick={(e) => {
                    e.stopPropagation();
                    handleBookClick(book);
                  }}
                  style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    padding: '0.5rem 1rem',
                    borderRadius: '6px',
                    fontSize: '0.9rem',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  View Details
                </span>
              )}
            </div>
            
            {/* Action Buttons - Show only when book is clicked */}
            {hoveredBook === book._id && (
              <div style={{ 
                display: 'flex', 
                gap: '0.5rem', 
                marginTop: '1rem',
                animation: 'fadeIn 0.3s ease-in-out'
              }}>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleWishlist(book);
                  }}
                  style={{
                    flex: 1,
                    background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                    color: 'white',
                    border: 'none',
                    padding: '0.75rem',
                    borderRadius: '6px',
                    fontSize: '0.9rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'opacity 0.3s ease'
                  }}
                  onMouseOver={(e) => e.target.style.opacity = '0.9'}
                  onMouseOut={(e) => e.target.style.opacity = '1'}
                >
                  ❤️ Wishlist
                </button>
                
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleBuyNow(book);
                  }}
                  style={{
                    flex: 1,
                    background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                    color: 'white',
                    border: 'none',
                    padding: '0.75rem',
                    borderRadius: '6px',
                    fontSize: '0.9rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'opacity 0.3s ease'
                  }}
                  onMouseOver={(e) => e.target.style.opacity = '0.9'}
                  onMouseOut={(e) => e.target.style.opacity = '1'}
                >
                  🛒 Buy
                </button>
                
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleBookClick(book);
                  }}
                  style={{
                    flex: 1,
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    border: 'none',
                    padding: '0.75rem',
                    borderRadius: '6px',
                    fontSize: '0.9rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'opacity 0.3s ease'
                  }}
                  onMouseOver={(e) => e.target.style.opacity = '0.9'}
                  onMouseOut={(e) => e.target.style.opacity = '1'}
                >
                  📖 Details
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { devLogin } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await login(formData.email, formData.password);
    if (result.success) {
      navigate('/');
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '3rem',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.1)',
        width: '100%',
        maxWidth: '400px'
      }}>
        <h1 style={{ textAlign: 'center', marginBottom: '2rem', fontSize: '2rem', fontWeight: '700' }}>
          Welcome Back
        </h1>
        
        {error && (
          <div style={{
            background: '#fee',
            color: '#c53030',
            padding: '0.75rem',
            borderRadius: '8px',
            marginBottom: '1rem'
          }}>
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1.5rem' }}>
            <input
              type="email"
              placeholder="Email address"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
              style={{
                width: '100%',
                padding: '1rem',
                border: '2px solid #e1e5e9',
                borderRadius: '12px',
                fontSize: '1rem'
              }}
            />
          </div>
          <div style={{ marginBottom: '1.5rem' }}>
            <input
              type="password"
              placeholder="Password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
              style={{
                width: '100%',
                padding: '1rem',
                border: '2px solid #e1e5e9',
                borderRadius: '12px',
                fontSize: '1rem'
              }}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              border: 'none',
              padding: '1rem',
              borderRadius: '12px',
              fontSize: '1.1rem',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>

          {/* Dev/demo quick-login (development only) */}
          {process.env.NODE_ENV !== 'production' && (
            <div style={{ marginTop: '1rem', textAlign: 'center' }}>
              <button
                type="button"
                onClick={async () => {
                  setLoading(true);
                  try {
                    await devLogin();
                    navigate('/');
                  } catch (e) {
                    console.error('Dev login failed', e);
                    setError('Dev login failed');
                  } finally {
                    setLoading(false);
                  }
                }}
                style={{
                  width: '100%',
                  marginTop: '0.5rem',
                  background: '#f6ad55',
                  color: '#fff',
                  border: 'none',
                  padding: '0.8rem',
                  borderRadius: '10px',
                  cursor: 'pointer'
                }}
              >
                Use Demo Account
              </button>
            </div>
          )}

        </form>
        
        <p style={{ textAlign: 'center', marginTop: '1.5rem', color: '#666' }}>
          Don't have an account? <Link to="/register" style={{ color: '#667eea', fontWeight: '600' }}>Sign up here</Link>
        </p>
      </div>
    </div>
  );
};

export const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    favoriteGenres: []
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const genres = ['Fiction', 'Non-Fiction', 'Mystery', 'Romance', 'Sci-Fi', 'Fantasy', 'Biography', 'History'];

  const handleGenreChange = (genre) => {
    const updatedGenres = formData.favoriteGenres.includes(genre)
      ? formData.favoriteGenres.filter(g => g !== genre)
      : [...formData.favoriteGenres, genre];
    setFormData({ ...formData, favoriteGenres: updatedGenres });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    setLoading(true);
    setError('');

    const result = await register({
      username: formData.username,
      email: formData.email,
      password: formData.password,
      favoriteGenres: formData.favoriteGenres
    });
    
    if (result.success) {
      navigate('/');
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '3rem',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.1)',
        width: '100%',
        maxWidth: '500px'
      }}>
        <h1 style={{ textAlign: 'center', marginBottom: '2rem', fontSize: '2rem', fontWeight: '700' }}>
          Join BookVerse
        </h1>
        
        {error && (
          <div style={{
            background: '#fee',
            color: '#c53030',
            padding: '0.75rem',
            borderRadius: '8px',
            marginBottom: '1rem'
          }}>
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1.5rem' }}>
            <input
              type="text"
              placeholder="Username"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              required
              style={{
                width: '100%',
                padding: '1rem',
                border: '2px solid #e1e5e9',
                borderRadius: '12px',
                fontSize: '1rem'
              }}
            />
          </div>
          <div style={{ marginBottom: '1.5rem' }}>
            <input
              type="email"
              placeholder="Email address"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
              style={{
                width: '100%',
                padding: '1rem',
                border: '2px solid #e1e5e9',
                borderRadius: '12px',
                fontSize: '1rem'
              }}
            />
          </div>
          <div style={{ marginBottom: '1.5rem' }}>
            <input
              type="password"
              placeholder="Password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
              style={{
                width: '100%',
                padding: '1rem',
                border: '2px solid #e1e5e9',
                borderRadius: '12px',
                fontSize: '1rem'
              }}
            />
          </div>
          <div style={{ marginBottom: '1.5rem' }}>
            <input
              type="password"
              placeholder="Confirm password"
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              required
              style={{
                width: '100%',
                padding: '1rem',
                border: '2px solid #e1e5e9',
                borderRadius: '12px',
                fontSize: '1rem'
              }}
            />
          </div>
          
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ fontWeight: '600', marginBottom: '0.5rem', display: 'block' }}>
              Favorite Genres (Optional)
            </label>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
              gap: '0.5rem'
            }}>
              {genres.map((genre) => (
                <label key={genre} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.5rem',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  border: `2px solid ${formData.favoriteGenres.includes(genre) ? '#667eea' : '#e1e5e9'}`,
                  background: formData.favoriteGenres.includes(genre) ? '#f0f2ff' : 'white'
                }}>
                  <input
                    type="checkbox"
                    checked={formData.favoriteGenres.includes(genre)}
                    onChange={() => handleGenreChange(genre)}
                  />
                  {genre}
                </label>
              ))}
            </div>
          </div>
          
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              border: 'none',
              padding: '1rem',
              borderRadius: '12px',
              fontSize: '1.1rem',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>
        
        <p style={{ textAlign: 'center', marginTop: '1.5rem', color: '#666' }}>
          Already have an account? <Link to="/login" style={{ color: '#667eea', fontWeight: '600' }}>Sign in here</Link>
        </p>
      </div>
    </div>
  );
};

export const Recommendations = () => {
  const [preferences, setPreferences] = useState({
    favoriteGenre: '',
    favoriteBook: '',
    favoriteAuthor: ''
  });
  const [recommendations, setRecommendations] = useState([]);
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [feedback, setFeedback] = useState({ rating: 5, comment: '' });
  const [readingBook, setReadingBook] = useState(null);
  const [showPayment, setShowPayment] = useState(null);
  const [wishlistCount, setWishlistCount] = useState(
    parseInt(localStorage.getItem('wishlistCount') || '0')
  );
  const [favoriteBooks, setFavoriteBooks] = useState(() => {
    return JSON.parse(localStorage.getItem('favoriteBooks') || '[]');
  });
  const [dislikedBooks, setDislikedBooks] = useState(() => {
    return JSON.parse(localStorage.getItem('dislikedBooks') || '[]');
  });
  const [rejectedBooks, setRejectedBooks] = useState(() => {
    return JSON.parse(localStorage.getItem('rejectedBooks') || '[]');
  });

  const handleFavorite = (book) => {
    const bookId = book.title; // Using title as unique identifier
    const isAlreadyFavorite = favoriteBooks.includes(bookId);
    
    let updatedFavorites;
    if (isAlreadyFavorite) {
      updatedFavorites = favoriteBooks.filter(id => id !== bookId);
      alert(`"${book.title}" removed from favorites!`);
    } else {
      updatedFavorites = [...favoriteBooks, bookId];
      alert(`"${book.title}" added to favorites!`);
    }
    
    setFavoriteBooks(updatedFavorites);
    localStorage.setItem('favoriteBooks', JSON.stringify(updatedFavorites));
  };

  const isFavorite = (book) => {
    return favoriteBooks.includes(book.title);
  };

  const handleDislike = (book) => {
    const bookId = book.title;
    const isAlreadyDisliked = dislikedBooks.includes(bookId);
    
    let updatedDislikes;
    if (isAlreadyDisliked) {
      updatedDislikes = dislikedBooks.filter(id => id !== bookId);
      alert(`"${book.title}" removed from dislikes!`);
    } else {
      updatedDislikes = [...dislikedBooks, bookId];
      alert(`"${book.title}" marked as disliked!`);
    }
    
    setDislikedBooks(updatedDislikes);
    localStorage.setItem('dislikedBooks', JSON.stringify(updatedDislikes));
  };

  const isDisliked = (book) => {
    return dislikedBooks.includes(book.title);
  };

  const handleReject = (book) => {
    const bookId = book.title;
    const updatedRejected = [...rejectedBooks, bookId];
    
    setRejectedBooks(updatedRejected);
    localStorage.setItem('rejectedBooks', JSON.stringify(updatedRejected));
    
    // Remove from current recommendations
    const updatedRecommendations = recommendations.filter(rec => rec.title !== bookId);
    setRecommendations(updatedRecommendations);
    
    alert(`"${book.title}" rejected and won't be recommended again!`);
  };

  const isRejected = (book) => {
    return rejectedBooks.includes(book.title);
  };

  const handleInputChange = (field, value) => {
    setPreferences(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const generateRecommendations = () => {
    if (!preferences.favoriteGenre || !preferences.favoriteBook || !preferences.favoriteAuthor) {
      alert('Please fill in all three fields to get personalized recommendations!');
      return;
    }

    setLoading(true);
    
    // Simulate API call delay
    setTimeout(() => {
      const recommendedBooks = getRecommendationsBasedOnPreferences(preferences);
      setRecommendations(recommendedBooks);
      setShowRecommendations(true);
      setLoading(false);
    }, 1500);
  };

  const getRecommendationsBasedOnPreferences = (prefs) => {
    // Import books from our collection
    const allBooks = famousBooks;
    
    // Filter books based on preferences
    let scored = allBooks.map(book => {
      let score = 0;
      
      // Genre matching (highest weight)
      if (book.genre.some(g => g.toLowerCase().includes(prefs.favoriteGenre.toLowerCase()))) {
        score += 3;
      }
      
      // Author matching
      if (book.author.toLowerCase().includes(prefs.favoriteAuthor.toLowerCase())) {
        score += 2;
      }
      
      // Similar books (title matching)
      if (book.title.toLowerCase().includes(prefs.favoriteBook.toLowerCase()) ||
          prefs.favoriteBook.toLowerCase().includes(book.title.toLowerCase())) {
        score += 2;
      }
      
      // Boost high-rated books
      if (book.averageRating >= 4.3) {
        score += 1;
      }
      
      return { ...book, score };
    });
    
    // Sort by score and return top 6, excluding rejected books
    return scored
      .filter(book => book.score > 0 && !rejectedBooks.includes(book.title))
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);
  };

  const handleBookClick = (book) => {
    setSelectedBook(book);
  };

  const handleFeedbackSubmit = (e) => {
    e.preventDefault();
    alert(`Thank you for your feedback!\nRating: ${feedback.rating}/5\nComment: ${feedback.comment}`);
    setFeedback({ rating: 5, comment: '' });
  };

  const handleReadBook = (book) => {
    setReadingBook(book);
    setSelectedBook(null);
  };

  const handleWishlist = (book) => {
    const newCount = wishlistCount + 1;
    setWishlistCount(newCount);
    localStorage.setItem('wishlistCount', newCount.toString());
    alert(`"${book.title}" added to wishlist! Total wishlist items: ${newCount}`);
  };

  const handleBuyNow = (book) => {
    setShowPayment(book);
    setSelectedBook(null);
  };

  const generateQRCode = (book) => {
    // Generate UPI payment link for GPay
    const amount = Math.floor(Math.random() * 500) + 200; // Random price between 200-700
    const upiId = "bookverse@paytm"; // Example UPI ID
    const upiLink = `upi://pay?pa=${upiId}&pn=BookVerse&am=${amount}&cu=INR&tn=Payment for ${book.title}`;
    
    // Create QR code URL using QR Server API
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(upiLink)}`;
    return { qrCodeUrl, amount };
  };

  // Reading Book View
  if (readingBook) {
    const sampleContent = {
      'The Alchemist': 'Chapter 1: The Boy\'s Name Was Santiago\n\nThe boy\'s name was Santiago. Dusk was falling as the boy arrived with his herd at an abandoned church. The roof had fallen in long ago, and an enormous sycamore had grown on the spot where the sacristy had once stood.\n\nHe decided to spend the night there. He saw to it that all the sheep entered through the ruined gate, and then laid some planks across it to prevent the flock from wandering away during the night...\n\n[This is a sample excerpt. In a real app, you would load the full book content from your database or API.]',
      'Atomic Habits': 'Chapter 1: The Surprising Power of Atomic Habits\n\nTHE FATE OF British Cycling changed one day in 2003. The organization, which was the governing body for professional cycling in Great Britain, had recently hired Dave Brailsford as its new performance director.\n\nAt the time, professional cyclists in Great Britain had endured nearly one hundred years of mediocrity. Since 1908, British riders had won just a single gold medal at the Olympic Games, and they had fared even worse in cycling\'s biggest race, the Tour de France...\n\n[This is a sample excerpt. In a real app, you would load the full book content from your database or API.]',
      'default': 'Sample Book Content\n\nThis is where the full book content would be displayed. In a real application, you would:\n\n1. Load the complete book text from your database\n2. Implement proper pagination or scrolling\n3. Add reading progress tracking\n4. Include bookmarking features\n5. Provide font size and theme options\n\nFor now, this is a demonstration of the reading interface.'
    };

    const content = sampleContent[readingBook.title] || sampleContent.default;

    return (
      <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto', background: '#f8f9fa', minHeight: '100vh' }}>
        <div style={{ background: 'white', padding: '2rem', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)' }}>
          <button 
            onClick={() => setReadingBook(null)}
            style={{
              background: '#667eea',
              color: 'white',
              border: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '6px',
              cursor: 'pointer',
              marginBottom: '2rem'
            }}
          >
            ← Back to Recommendations
          </button>
          
          <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', color: '#333' }}>{readingBook.title}</h1>
          <h2 style={{ fontSize: '1.2rem', color: '#667eea', marginBottom: '2rem' }}>by {readingBook.author}</h2>
          
          <div style={{
            fontSize: '1.1rem',
            lineHeight: '1.8',
            color: '#444',
            whiteSpace: 'pre-line',
            fontFamily: 'Georgia, serif'
          }}>
            {content}
          </div>
        </div>
      </div>
    );
  }

  // Payment QR Code View
  if (showPayment) {
    const { qrCodeUrl, amount } = generateQRCode(showPayment);
    
    return (
      <div style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
        <div style={{ background: 'white', padding: '3rem', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)', textAlign: 'center' }}>
          <button 
            onClick={() => setShowPayment(null)}
            style={{
              background: '#667eea',
              color: 'white',
              border: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '6px',
              cursor: 'pointer',
              marginBottom: '2rem',
              float: 'left'
            }}
          >
            ← Back
          </button>
          
          <div style={{ clear: 'both' }}>
            <h2 style={{ fontSize: '1.8rem', marginBottom: '1rem', color: '#333' }}>Complete Your Purchase</h2>
            <h3 style={{ fontSize: '1.3rem', color: '#667eea', marginBottom: '2rem' }}>{showPayment.title}</h3>
            
            <div style={{ marginBottom: '2rem' }}>
              <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#2c3e50' }}>₹{amount}</p>
            </div>
            
            <div style={{ marginBottom: '2rem' }}>
              <img 
                src={qrCodeUrl} 
                alt="Payment QR Code" 
                style={{ maxWidth: '200px', border: '2px solid #e1e5e9', borderRadius: '8px' }}
              />
            </div>
            
            <div style={{ background: '#f8f9fa', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem' }}>
              <h4 style={{ marginBottom: '1rem', color: '#333' }}>How to Pay:</h4>
              <ol style={{ textAlign: 'left', color: '#666', lineHeight: '1.6' }}>
                <li>Open Google Pay, PhonePe, or any UPI app</li>
                <li>Scan the QR code above</li>
                <li>Verify the amount: ₹{amount}</li>
                <li>Complete the payment</li>
              </ol>
            </div>
            
            <p style={{ color: '#666', fontSize: '0.9rem' }}>Secure payment powered by UPI</p>
          </div>
        </div>
      </div>
    );
  }

  // Book Detail View
  if (selectedBook) {
    return (
      <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
        <button 
          onClick={() => setSelectedBook(null)}
          style={{
            background: 'none',
            border: '2px solid #667eea',
            color: '#667eea',
            padding: '0.5rem 1rem',
            borderRadius: '6px',
            cursor: 'pointer',
            marginBottom: '2rem',
            fontSize: '1rem'
          }}
        >
          ← Back to Recommendations
        </button>
        
        <div style={{ display: 'flex', gap: '3rem', marginBottom: '3rem', flexWrap: 'wrap' }}>
          <div style={{ flex: '0 0 300px' }}>
            <img 
              src={selectedBook.coverImage} 
              alt={selectedBook.title}
              style={{ 
                width: '100%', 
                borderRadius: '12px',
                boxShadow: '0 8px 25px rgba(0, 0, 0, 0.15)'
              }}
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/300x400?text=No+Cover';
              }}
            />
          </div>
          
          <div style={{ flex: '1', minWidth: '300px' }}>
            <h1 style={{ margin: '0 0 0.5rem 0', fontSize: '2.5rem', color: '#333' }}>{selectedBook.title}</h1>
            <h2 style={{ margin: '0 0 1rem 0', fontSize: '1.5rem', color: '#667eea' }}>by {selectedBook.author}</h2>
            
            <div style={{ marginBottom: '1.5rem' }}>
              <span style={{ fontSize: '1.2rem', color: '#f39c12' }}>
                {'⭐'.repeat(Math.floor(selectedBook.averageRating))} {selectedBook.averageRating}/5
              </span>
              <span style={{ marginLeft: '1rem', color: '#666' }}>
                {selectedBook.pageCount} pages • {new Date(selectedBook.publishedDate).getFullYear()}
              </span>
            </div>
            
            <p style={{ fontSize: '1.1rem', lineHeight: '1.6', color: '#555', marginBottom: '2rem' }}>
              {selectedBook.description}
            </p>
            
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
              <button 
                onClick={() => handleReadBook(selectedBook)}
                style={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  border: 'none',
                  padding: '1rem 2rem',
                  borderRadius: '8px',
                  fontSize: '1.1rem',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                📖 Read Book
              </button>
              
              <button 
                onClick={() => handleWishlist(selectedBook)}
                style={{
                  background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                  color: 'white',
                  border: 'none',
                  padding: '1rem 2rem',
                  borderRadius: '8px',
                  fontSize: '1.1rem',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                ❤️ Wishlist
              </button>
              
              <button 
                onClick={() => handleBuyNow(selectedBook)}
                style={{
                  background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                  color: 'white',
                  border: 'none',
                  padding: '1rem 2rem',
                  borderRadius: '8px',
                  fontSize: '1.1rem',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                🛒 Buy Now
              </button>
            </div>
          </div>
        </div>
        
        <div style={{
          background: 'white',
          padding: '2rem',
          borderRadius: '12px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
          marginTop: '3rem'
        }}>
          <h3 style={{ marginBottom: '1.5rem', fontSize: '1.5rem', color: '#333' }}>Leave Your Feedback</h3>
          
          <form onSubmit={handleFeedbackSubmit}>
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#333' }}>
                Rating:
              </label>
              <select
                value={feedback.rating}
                onChange={(e) => setFeedback({ ...feedback, rating: parseInt(e.target.value) })}
                style={{
                  padding: '0.75rem',
                  border: '2px solid #e1e5e9',
                  borderRadius: '8px',
                  fontSize: '1rem',
                  width: '200px'
                }}
              >
                <option value={5}>⭐⭐⭐⭐⭐ (5 stars)</option>
                <option value={4}>⭐⭐⭐⭐☆ (4 stars)</option>
                <option value={3}>⭐⭐⭐☆☆ (3 stars)</option>
                <option value={2}>⭐⭐☆☆☆ (2 stars)</option>
                <option value={1}>⭐☆☆☆☆ (1 star)</option>
              </select>
            </div>
            
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#333' }}>
                Your Review:
              </label>
              <textarea
                value={feedback.comment}
                onChange={(e) => setFeedback({ ...feedback, comment: e.target.value })}
                placeholder="Share your thoughts about this book..."
                style={{
                  width: '100%',
                  minHeight: '100px',
                  padding: '0.75rem',
                  border: '2px solid #e1e5e9',
                  borderRadius: '8px',
                  fontSize: '1rem',
                  resize: 'vertical'
                }}
              />
            </div>
            
            <button
              type="submit"
              style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                border: 'none',
                padding: '0.75rem 2rem',
                borderRadius: '8px',
                fontSize: '1rem',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              Submit Review
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (showRecommendations) {
    return (
      <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
        <button 
          onClick={() => setShowRecommendations(false)}
          style={{
            background: '#667eea',
            color: 'white',
            border: 'none',
            padding: '0.5rem 1rem',
            borderRadius: '6px',
            cursor: 'pointer',
            marginBottom: '2rem'
          }}
        >
          ← Back to Preferences
        </button>
        
        <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: '#333', textAlign: 'center' }}>
          📚 Your Personalized Recommendations
        </h1>
        
        <div style={{ 
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          padding: '1.5rem',
          borderRadius: '12px',
          marginBottom: '3rem',
          textAlign: 'center'
        }}>
          <p style={{ fontSize: '1.1rem', margin: '0' }}>
            Based on your preferences: <strong>{preferences.favoriteGenre}</strong> genre, 
            <strong> {preferences.favoriteBook}</strong> book, and <strong>{preferences.favoriteAuthor}</strong> author
          </p>
        </div>

        {recommendations.length > 0 ? (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '2rem'
          }}>
            {recommendations.map((book) => (
              <div 
                key={book._id} 
                style={{
                  position: 'relative',
                  background: 'white',
                  borderRadius: '16px',
                  boxShadow: '0 8px 25px rgba(0, 0, 0, 0.1)',
                  overflow: 'hidden',
                  transition: 'all 0.3s ease',
                  height: 'fit-content'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = 'translateY(-8px)';
                  e.currentTarget.style.boxShadow = '0 12px 35px rgba(0, 0, 0, 0.15)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.1)';
                }}
              >
                <div style={{
                  position: 'absolute',
                  top: '12px',
                  right: '12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  zIndex: 10
                }}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleFavorite(book);
                    }}
                    style={{
                      background: isFavorite(book) ? '#ff6b6b' : 'rgba(255, 255, 255, 0.9)',
                      border: 'none',
                      borderRadius: '50%',
                      width: '36px',
                      height: '36px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      fontSize: '1rem',
                      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseOver={(e) => {
                      e.target.style.transform = 'scale(1.1)';
                    }}
                    onMouseOut={(e) => {
                      e.target.style.transform = 'scale(1)';
                    }}
                  >
                    {isFavorite(book) ? '❤️' : '🤍'}
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDislike(book);
                    }}
                    style={{
                      background: isDisliked(book) ? '#6c757d' : 'rgba(255, 255, 255, 0.9)',
                      border: 'none',
                      borderRadius: '50%',
                      width: '36px',
                      height: '36px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      fontSize: '1rem',
                      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseOver={(e) => {
                      e.target.style.transform = 'scale(1.1)';
                    }}
                    onMouseOut={(e) => {
                      e.target.style.transform = 'scale(1)';
                    }}
                  >
                    {isDisliked(book) ? '👎' : '👎🏻'}
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleReject(book);
                    }}
                    style={{
                      background: 'rgba(220, 53, 69, 0.9)',
                      border: 'none',
                      borderRadius: '50%',
                      width: '36px',
                      height: '36px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      fontSize: '1rem',
                      color: 'white',
                      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseOver={(e) => {
                      e.target.style.transform = 'scale(1.1)';
                      e.target.style.background = 'rgba(220, 53, 69, 1)';
                    }}
                    onMouseOut={(e) => {
                      e.target.style.transform = 'scale(1)';
                      e.target.style.background = 'rgba(220, 53, 69, 0.9)';
                    }}
                  >
                    ✕
                  </button>
                </div>
                <img 
                  src={book.coverImage} 
                  alt={book.title}
                  style={{ width: '100%', height: '300px', objectFit: 'cover' }}
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/300x400?text=No+Cover';
                  }}
                />
                <div style={{ padding: '1.5rem' }}>
                  <h3 style={{ 
                    fontSize: '1.2rem', 
                    fontWeight: '600', 
                    marginBottom: '0.5rem',
                    color: '#333',
                    lineHeight: '1.4'
                  }}>
                    {book.title}
                  </h3>
                  <p style={{ 
                    color: '#666', 
                    marginBottom: '1rem',
                    fontSize: '0.95rem'
                  }}>
                    by {book.author}
                  </p>
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    marginBottom: '1rem'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ color: '#ffd700', fontSize: '1rem' }}>
                        {'★'.repeat(Math.floor(book.averageRating))}{'☆'.repeat(5 - Math.floor(book.averageRating))}
                      </span>
                      <span style={{ color: '#666', fontSize: '0.9rem' }}>
                        {book.averageRating?.toFixed(1) || '0.0'}
                      </span>
                    </div>
                    <span style={{ 
                      background: '#667eea', 
                      color: 'white', 
                      padding: '0.2rem 0.6rem', 
                      borderRadius: '12px', 
                      fontSize: '0.8rem',
                      fontWeight: '500'
                    }}>
                      {book.genre[0]}
                    </span>
                  </div>
                  <button
                    onClick={() => handleBookClick(book)}
                    style={{
                      width: '100%',
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                      border: 'none',
                      padding: '0.75rem',
                      borderRadius: '8px',
                      fontSize: '0.95rem',
                      fontWeight: '600',
                      cursor: 'pointer',
                      transition: 'opacity 0.3s ease'
                    }}
                    onMouseOver={(e) => e.target.style.opacity = '0.9'}
                    onMouseOut={(e) => e.target.style.opacity = '1'}
                  >
                    📖 View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{
            textAlign: 'center',
            padding: '3rem',
            background: 'white',
            borderRadius: '12px',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)'
          }}>
            <h3 style={{ color: '#333', marginBottom: '1rem' }}>No recommendations available</h3>
            <p style={{ color: '#666' }}>
              Start by reading some books and rating them to get personalized recommendations!
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ background: 'white', padding: '3rem', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: '#333', textAlign: 'center' }}>
          🎯 Get Personalized Recommendations
        </h1>
        
        <p style={{ fontSize: '1.1rem', color: '#666', textAlign: 'center', marginBottom: '3rem' }}>
          Tell us about your reading preferences and we'll recommend books you'll love!
        </p>
        
        <div style={{ marginBottom: '2rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#333' }}>
            1. What's your favorite genre?
          </label>
          <input
            type="text"
            placeholder="e.g., Fiction, Mystery, Romance, Sci-Fi..."
            value={preferences.favoriteGenre}
            onChange={(e) => handleInputChange('favoriteGenre', e.target.value)}
            style={{
              width: '100%',
              padding: '1rem',
              border: '2px solid #e1e5e9',
              borderRadius: '8px',
              fontSize: '1rem',
              outline: 'none',
              transition: 'border-color 0.3s ease'
            }}
            onFocus={(e) => e.target.style.borderColor = '#667eea'}
            onBlur={(e) => e.target.style.borderColor = '#e1e5e9'}
          />
        </div>
        
        <div style={{ marginBottom: '2rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#333' }}>
            2. What's a book you really enjoyed?
          </label>
          <input
            type="text"
            placeholder="e.g., The Alchemist, Atomic Habits, Harry Potter..."
            value={preferences.favoriteBook}
            onChange={(e) => handleInputChange('favoriteBook', e.target.value)}
            style={{
              width: '100%',
              padding: '1rem',
              border: '2px solid #e1e5e9',
              borderRadius: '8px',
              fontSize: '1rem',
              outline: 'none',
              transition: 'border-color 0.3s ease'
            }}
            onFocus={(e) => e.target.style.borderColor = '#667eea'}
            onBlur={(e) => e.target.style.borderColor = '#e1e5e9'}
          />
        </div>
        
        <div style={{ marginBottom: '3rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#333' }}>
            3. Who's your favorite author?
          </label>
          <input
            type="text"
            placeholder="e.g., Paulo Coelho, James Clear, J.K. Rowling..."
            value={preferences.favoriteAuthor}
            onChange={(e) => handleInputChange('favoriteAuthor', e.target.value)}
            style={{
              width: '100%',
              padding: '1rem',
              border: '2px solid #e1e5e9',
              borderRadius: '8px',
              fontSize: '1rem',
              outline: 'none',
              transition: 'border-color 0.3s ease'
            }}
            onFocus={(e) => e.target.style.borderColor = '#667eea'}
            onBlur={(e) => e.target.style.borderColor = '#e1e5e9'}
          />
        </div>
        
        <div style={{ textAlign: 'center' }}>
          <button
            onClick={generateRecommendations}
            disabled={loading}
            style={{
              background: loading ? '#ccc' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              border: 'none',
              padding: '1rem 3rem',
              borderRadius: '50px',
              fontSize: '1.2rem',
              fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer',
              boxShadow: '0 8px 25px rgba(102, 126, 234, 0.3)',
              transition: 'transform 0.3s ease'
            }}
            onMouseOver={(e) => {
              if (!loading) e.target.style.transform = 'translateY(-2px)';
            }}
            onMouseOut={(e) => {
              if (!loading) e.target.style.transform = 'translateY(0)';
            }}
          >
            {loading ? '🔍 Finding Books...' : '🎯 Get Recommendations'}
          </button>
        </div>
        
        {loading && (
          <div style={{ textAlign: 'center', marginTop: '2rem' }}>
            <div style={{
              width: '40px',
              height: '40px',
              border: '4px solid #f3f3f3',
              borderTop: '4px solid #667eea',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              margin: '0 auto'
            }}></div>
            <p style={{ color: '#666', marginTop: '1rem' }}>Analyzing your preferences...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export const Profile = () => {
  const { user } = useAuth();
  
  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <h1>Profile</h1>
      <div style={{
        background: 'white',
        padding: '2rem',
        borderRadius: '10px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
      }}>
        <h2>Welcome, {user.username}!</h2>
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>Favorite Genres:</strong> {user.favoriteGenres?.join(', ') || 'None selected'}</p>
        <p><strong>Reading Goal:</strong> {user.readingGoal || 12} books per year</p>
      </div>
    </div>
  );
};

export const Reports = () => {
  return <EnhancedReports />;
};

export const AddBooks = () => {
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    description: '',
    genre: 'Fiction',
    publishedYear: new Date().getFullYear(),
    isbn: '',
    coverImage: '',
    price: ''
  });
  const [success, setSuccess] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'publishedYear' || name === 'price' ? Number(value) : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost:5000/api/books', {
        ...formData,
        addedBy: user?._id || 'anonymous',
        createdAt: new Date().toISOString()
      });
      
      if (response.data.success) {
        setSuccess(true);
        setFormData({
          title: '',
          author: '',
          description: '',
          genre: 'Fiction',
          publishedYear: new Date().getFullYear(),
          isbn: '',
          coverImage: '',
          price: ''
        });
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (error) {
      console.error('Error adding book:', error);
      alert('Failed to add book. Please try again.');
    }
  };

  if (!user) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <h2>Please log in to add books</h2>
        <button 
          onClick={() => navigate('/login')}
          style={{
            padding: '10px 20px',
            backgroundColor: '#4CAF50',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            marginTop: '1rem'
          }}
        >
          Go to Login
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '2rem', color: '#333' }}>Add New Book</h1>
      <div style={{
        background: 'white',
        padding: '2rem',
        borderRadius: '10px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
      }}>
        {success && (
          <div style={{
            backgroundColor: '#d4edda',
            color: '#155724',
            padding: '1rem',
            borderRadius: '4px',
            marginBottom: '1.5rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            Book added successfully!
            <button 
              onClick={() => setSuccess(false)}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '1.2rem',
                cursor: 'pointer',
                color: '#155724'
              }}
            >
              ×
            </button>
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{
              display: 'block',
              marginBottom: '0.5rem',
              fontWeight: '500',
              color: '#555'
            }}>
              Book Title *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '1rem'
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
            <div>
              <label style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: '500',
                color: '#555'
              }}>
                Author *
              </label>
              <input
                type="text"
                name="author"
                value={formData.author}
                onChange={handleChange}
                required
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '1rem'
                }}
              />
            </div>

            <div>
              <label style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: '500',
                color: '#555'
              }}>
                Genre *
              </label>
              <select
                name="genre"
                value={formData.genre}
                onChange={handleChange}
                required
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '1rem',
                  backgroundColor: 'white'
                }}
              >
                <option value="Fiction">Fiction</option>
                <option value="Non-Fiction">Non-Fiction</option>
                <option value="Science">Science</option>
                <option value="Biography">Biography</option>
                <option value="History">History</option>
                <option value="Fantasy">Fantasy</option>
                <option value="Mystery">Mystery</option>
                <option value="Romance">Romance</option>
                <option value="Self-Help">Self-Help</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{
              display: 'block',
              marginBottom: '0.5rem',
              fontWeight: '500',
              color: '#555'
            }}>
              Description *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows="4"
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '1rem',
                resize: 'vertical'
              }}
            ></textarea>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
            <div>
              <label style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: '500',
                color: '#555'
              }}>
                Published Year
              </label>
              <input
                type="number"
                name="publishedYear"
                min="1000"
                max={new Date().getFullYear()}
                value={formData.publishedYear}
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '1rem'
                }}
              />
            </div>

            <div>
              <label style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: '500',
                color: '#555'
              }}>
                ISBN
              </label>
              <input
                type="text"
                name="isbn"
                value={formData.isbn}
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '1rem'
                }}
              />
            </div>

            <div>
              <label style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: '500',
                color: '#555'
              }}>
                Price (₹)
              </label>
              <input
                type="number"
                name="price"
                min="0"
                step="0.01"
                value={formData.price}
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '1rem'
                }}
              />
            </div>
          </div>

          <div style={{ marginBottom: '2rem' }}>
            <label style={{
              display: 'block',
              marginBottom: '0.5rem',
              fontWeight: '500',
              color: '#555'
            }}>
              Cover Image URL
            </label>
            <input
              type="url"
              name="coverImage"
              value={formData.coverImage}
              onChange={handleChange}
              placeholder="https://example.com/book-cover.jpg"
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '1rem'
              }}
            />
          </div>

          <button
            type="submit"
            style={{
              backgroundColor: '#4CAF50',
              color: 'white',
              padding: '0.75rem 1.5rem',
              border: 'none',
              borderRadius: '4px',
              fontSize: '1rem',
              cursor: 'pointer',
              transition: 'background-color 0.3s',
              width: '100%',
              fontWeight: '600'
            }}
            onMouseOver={(e) => e.target.style.backgroundColor = '#45a049'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#4CAF50'}
          >
            Add Book
          </button>
        </form>
      </div>
    </div>
  );
};

export const AdminPanel = () => {
  return (
    <div style={{ padding: '2rem', textAlign: 'center' }}>
      <h2>Admin Panel</h2>
      <p>Admin features coming soon. This section is under development.</p>
    </div>
  );
};
