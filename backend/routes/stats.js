const express = require('express');
const router = express.Router();
const { dbHelpers } = require('../database');

// Get statistics for today
router.get('/today', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const day = await dbHelpers.get('SELECT id FROM days WHERE date = ?', [today]);
    
    if (!day) {
      return res.json({
        totalGifts: 0,
        expectedGifts: 0,
        completionRate: 0,
        giftsBySender: [],
        giftsByReceiver: []
      });
    }
    
    // Get all users
    const users = await dbHelpers.all('SELECT * FROM users ORDER BY id');
    const totalUsers = users.length;
    const expectedGifts = totalUsers * (totalUsers - 1); // Each person sends to everyone else
    
    // Get total gifts sent today
    const totalGiftsResult = await dbHelpers.get(
      'SELECT COUNT(*) as count FROM gifts WHERE day_id = ?',
      [day.id]
    );
    const totalGifts = totalGiftsResult.count;
    
    // Get gifts by sender
    const giftsBySender = await dbHelpers.all(
      `SELECT u.id, u.name, COUNT(g.id) as sent_count
       FROM users u
       LEFT JOIN gifts g ON u.id = g.sender_id AND g.day_id = ?
       GROUP BY u.id, u.name
       ORDER BY u.id`,
      [day.id]
    );
    
    // Get gifts by receiver
    const giftsByReceiver = await dbHelpers.all(
      `SELECT u.id, u.name, COUNT(g.id) as received_count
       FROM users u
       LEFT JOIN gifts g ON u.id = g.receiver_id AND g.day_id = ?
       GROUP BY u.id, u.name
       ORDER BY u.id`,
      [day.id]
    );
    
    const completionRate = expectedGifts > 0 ? (totalGifts / expectedGifts) * 100 : 0;
    
    res.json({
      totalGifts,
      expectedGifts,
      completionRate: Math.round(completionRate * 100) / 100,
      giftsBySender,
      giftsByReceiver
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get statistics for a date range
router.get('/range', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    if (!startDate || !endDate) {
      return res.status(400).json({ error: 'startDate and endDate are required' });
    }
    
    const days = await dbHelpers.all(
      'SELECT * FROM days WHERE date BETWEEN ? AND ? ORDER BY date',
      [startDate, endDate]
    );
    
    const stats = await Promise.all(days.map(async (day) => {
      const totalGifts = await dbHelpers.get(
        'SELECT COUNT(*) as count FROM gifts WHERE day_id = ?',
        [day.id]
      );
      
      return {
        date: day.date,
        totalGifts: totalGifts.count
      };
    }));
    
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get monthly statistics
router.get('/month', async (req, res) => {
  try {
    const { year, month } = req.query;
    
    if (!year || !month) {
      return res.status(400).json({ error: 'year and month are required' });
    }
    
    const startDate = `${year}-${month.padStart(2, '0')}-01`;
    const endDate = `${year}-${month.padStart(2, '0')}-31`;
    
    const days = await dbHelpers.all(
      'SELECT * FROM days WHERE date BETWEEN ? AND ? ORDER BY date',
      [startDate, endDate]
    );
    
    const users = await dbHelpers.all('SELECT * FROM users ORDER BY id');
    
    // Get all gifts for the month
    const allGifts = await dbHelpers.all(
      `SELECT g.*, d.date
       FROM gifts g
       JOIN days d ON g.day_id = d.id
       WHERE d.date BETWEEN ? AND ?`,
      [startDate, endDate]
    );
    
    // Calculate statistics per user
    const userStats = users.map(user => {
      const sent = allGifts.filter(g => g.sender_id === user.id).length;
      const received = allGifts.filter(g => g.receiver_id === user.id).length;
      
      return {
        userId: user.id,
        userName: user.name,
        totalSent: sent,
        totalReceived: received
      };
    });
    
    res.json({
      month: `${year}-${month}`,
      totalDays: days.length,
      totalGifts: allGifts.length,
      userStats
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
