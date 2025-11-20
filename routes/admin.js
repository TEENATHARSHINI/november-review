const express = require('express');
const router = express.Router();
const User = require('../models/User');
const auth = require('../middleware/auth');

// Middleware to check if user is admin
const isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Admins only.' });
  }
  next();
};

// Get user statistics - only accessible by admin
router.get('/stats', auth, isAdmin, async (req, res) => {
  try {
    // Get total number of users
    const totalUsers = await User.countDocuments();
    
    // Get number of users who have logged in at least once
    const activeUsers = await User.countDocuments({ loginCount: { $gt: 0 } });
    
    // Get users who logged in today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todaysActiveUsers = await User.countDocuments({
      lastLogin: { $gte: today }
    });

    // Get last 7 days login stats
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0);
    
    const recentLogins = await User.aggregate([
      {
        $match: {
          lastLogin: { $gte: sevenDaysAgo }
        }
      },
      {
        $project: {
          date: {
            $dateToString: { format: "%Y-%m-%d", date: "$lastLogin" }
          }
        }
      },
      {
        $group: {
          _id: "$date",
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers,
        activeUsers,
        todaysActiveUsers,
        recentLogins
      }
    });
  } catch (error) {
    console.error('Error fetching user stats:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get all users (for admin)
router.get('/users', auth, isAdmin, async (req, res) => {
  try {
    const users = await User.find({}, 'username email role lastLogin loginCount')
      .sort({ createdAt: -1 })
      .limit(100);
    
    res.json({
      success: true,
      users
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
