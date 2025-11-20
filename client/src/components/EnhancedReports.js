import React, { useMemo, useCallback, useEffect, useState } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  LineChart, 
  Line 
} from 'recharts';

// Memoize the data generation to prevent recalculation on every render
const useReportData = () => {
  return useMemo(() => {
    const dailyData = [];
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    // Generate 7 days of data with more realistic patterns
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dayName = days[date.getDay()];
      const isWeekend = [0, 6].includes(date.getDay());
      
      dailyData.push({
        date: dayName,
        minutes: Math.floor(Math.random() * (isWeekend ? 60 : 90)) + (isWeekend ? 30 : 60), // More on weekdays
        books: Math.floor(Math.random() * (isWeekend ? 2 : 3)) // 0-1 on weekends, 0-2 on weekdays
      });
    }

    // Generate monthly data with a trend
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const monthlyData = months.map((month, index) => ({
      month,
      hours: Math.floor(8 + (index * 1.5) + (Math.random() * 3)),
      books: Math.floor(2 + (index * 0.5) + (Math.random() * 2))
    }));

    return { dailyData, monthlyData };
  }, []);
};

// Memoized stats calculation
const useStats = (dailyData, monthlyData) => {
  return useMemo(() => {
    const totalReadingMinutes = dailyData.reduce((sum, day) => sum + day.minutes, 0);
    const totalReadingHours = (totalReadingMinutes / 60).toFixed(1);
    const totalBooksRead = monthlyData.reduce((sum, month) => sum + month.books, 0);
    const averageDailyMinutes = (totalReadingMinutes / 7).toFixed(1);
    const averageMonthlyBooks = (totalBooksRead / monthlyData.length).toFixed(1);

    return {
      totalReadingMinutes,
      totalReadingHours,
      totalBooksRead,
      averageDailyMinutes,
      averageMonthlyBooks
    };
  }, [dailyData, monthlyData]);
};

const EnhancedReports = () => {
  // State for wishlist count
  const [wishlistCount, setWishlistCount] = useState(0);
  
  // Load wishlist count from localStorage on component mount
  useEffect(() => {
    const storedWishlist = JSON.parse(localStorage.getItem('wishlistItems') || '[]');
    setWishlistCount(storedWishlist.length);
  }, []);

  // Get memoized data and stats
  const { dailyData, monthlyData } = useReportData();
  const {
    totalReadingHours,
    totalBooksRead,
    averageDailyMinutes,
    averageMonthlyBooks
  } = useStats(dailyData, monthlyData);

  // Memoize the stats array to prevent recreation on every render
  const stats = useMemo(() => [
    { 
      title: 'Wishlist Items', 
      value: wishlistCount, 
      description: 'In your wishlist',
      gradient: 'linear-gradient(135deg, #f44336 0%, #e57373 100%)',
      icon: '❤️'
    },
    { 
      title: 'Reading Time', 
      value: totalReadingHours, 
      unit: 'hours',
      description: 'This week',
      gradient: 'linear-gradient(135deg, #4caf50 0%, #81c784 100%)',
      icon: '⏱️'
    },
    { 
      title: 'Books Read', 
      value: totalBooksRead, 
      description: 'This month',
      gradient: 'linear-gradient(135deg, #ff9800 0%, #ffb74d 100%)',
      icon: '📚'
    },
    { 
      title: 'Daily Average', 
      value: averageDailyMinutes, 
      unit: 'min',
      description: 'Reading time per day',
      gradient: 'linear-gradient(135deg, #2196f3 0%, #64b5f6 100%)',
      icon: '📊'
    },
    { 
      title: 'Monthly Average', 
      value: averageMonthlyBooks, 
      unit: 'books',
      description: 'Books per month',
      gradient: 'linear-gradient(135deg, #9c27b0 0%, #ba68c8 100%)',
      icon: '📈'
    }
  ], [totalReadingHours, totalBooksRead, averageDailyMinutes, averageMonthlyBooks]);

  // Memoize the chart components
  const renderDailyChart = useCallback(() => (
    <BarChart data={dailyData}>
      <CartesianGrid strokeDasharray="3 3" vertical={false} />
      <XAxis dataKey="date" />
      <YAxis yAxisId="left" orientation="left" stroke="#4caf50" />
      <YAxis yAxisId="right" orientation="right" stroke="#ff9800" />
      <Tooltip />
      <Legend />
      <Bar yAxisId="left" dataKey="minutes" name="Minutes Read" fill="#4caf50" radius={[4, 4, 0, 0]} />
      <Bar yAxisId="right" dataKey="books" name="Books Read" fill="#ff9800" radius={[4, 4, 0, 0]} />
    </BarChart>
  ), [dailyData]);

  const renderMonthlyChart = useCallback(() => (
    <LineChart data={monthlyData}>
      <CartesianGrid strokeDasharray="3 3" vertical={false} />
      <XAxis dataKey="month" />
      <YAxis yAxisId="left" orientation="left" stroke="#2196f3" />
      <YAxis yAxisId="right" orientation="right" stroke="#9c27b0" />
      <Tooltip />
      <Legend />
      <Line 
        yAxisId="left" 
        type="monotone" 
        dataKey="hours" 
        name="Hours Read" 
        stroke="#2196f3" 
        strokeWidth={2} 
        dot={{ r: 4 }} 
        activeDot={{ r: 6 }} 
      />
      <Line 
        yAxisId="right" 
        type="monotone" 
        dataKey="books" 
        name="Books Read" 
        stroke="#9c27b0" 
        strokeWidth={2} 
        dot={{ r: 4 }} 
        activeDot={{ r: 6 }} 
      />
    </LineChart>
  ), [monthlyData]);

  return (
    <div style={{ 
      padding: '2rem', 
      maxWidth: '1400px', 
      margin: '0 auto',
      minHeight: '100vh',
      boxSizing: 'border-box'
    }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '2rem', color: '#2d3748' }}>Reading Analytics</h1>
      
      {/* Stats Overview */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', 
        gap: '1.5rem', 
        marginBottom: '3rem' 
      }}>
        {stats.map((stat, index) => (
          <div 
            key={index} 
            style={{
              background: stat.gradient,
              color: 'white',
              padding: '1.5rem',
              borderRadius: '12px',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '1.5rem' }}>{stat.icon}</span>
              <h3 style={{ margin: 0, fontSize: '1.2rem' }}>{stat.title}</h3>
            </div>
            <p style={{ fontSize: '2rem', margin: '0.5rem 0', fontWeight: 'bold' }}>
              {stat.value} {stat.unit && <span style={{ fontSize: '1rem', opacity: 0.9 }}>{stat.unit}</span>}
            </p>
            <p style={{ margin: 0, opacity: 0.9, fontSize: '0.9rem' }}>{stat.description}</p>
          </div>
        ))}
      </div>

      {/* Weekly Reading Chart */}
      <div style={{ 
        background: 'white', 
        padding: '1.5rem', 
        borderRadius: '12px', 
        boxShadow: '0 2px 10px rgba(0,0,0,0.05)', 
        marginBottom: '2rem' 
      }}>
        <h3 style={{ marginTop: 0, color: '#2d3748', marginBottom: '1.5rem' }}>Daily Reading (Last 7 Days)</h3>
        <div style={{ height: '300px' }}>
          <ResponsiveContainer width="100%" height="100%">
            {renderDailyChart()}
          </ResponsiveContainer>
        </div>
      </div>

      {/* Monthly Reading Chart */}
      <div style={{ 
        background: 'white', 
        padding: '1.5rem', 
        borderRadius: '12px', 
        boxShadow: '0 2px 10px rgba(0,0,0,0.05)' 
      }}>
        <h3 style={{ marginTop: 0, color: '#2d3748', marginBottom: '1.5rem' }}>Monthly Reading</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
          <div style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              {renderMonthlyChart()}
            </ResponsiveContainer>
          </div>
          <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
            <h4 style={{ marginTop: 0, color: '#2d3748', marginBottom: '1rem' }}>Reading Insights</h4>
            <ul style={{ 
              paddingLeft: '1.2rem', 
              color: '#4a5568',
              margin: 0,
              listStyle: 'none'
            }}>
              <li style={{ 
                marginBottom: '1rem', 
                padding: '0.75rem',
                background: 'white',
                borderRadius: '6px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
              }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontSize: '1.2rem' }}>📊</span>
                  <span><strong>Daily Average:</strong> {averageDailyMinutes} min/day</span>
                </span>
              </li>
              <li style={{ 
                marginBottom: '1rem',
                padding: '0.75rem',
                background: 'white',
                borderRadius: '6px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
              }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontSize: '1.2rem' }}>📚</span>
                  <span><strong>Monthly Average:</strong> {averageMonthlyBooks} books</span>
                </span>
              </li>
              <li style={{ 
                marginBottom: '1rem',
                padding: '0.75rem',
                background: 'white',
                borderRadius: '6px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
              }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontSize: '1.2rem' }}>⏱️</span>
                  <span><strong>Total Reading:</strong> {totalReadingHours} hours</span>
                </span>
              </li>
              <li style={{ 
                padding: '0.75rem',
                background: 'white',
                borderRadius: '6px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
              }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontSize: '1.2rem' }}>🔥</span>
                  <span><strong>Current Streak:</strong> 5 days</span>
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedReports;
