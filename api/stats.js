const { dbHelpers } = require('./db');

module.exports = async (req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const { method, query } = req;
    const pathParts = req.url.split('/').filter(Boolean);
    const endpoint = pathParts[0];

    if (method === 'GET' && endpoint === 'today') {
      // Get statistics for today
      const today = new Date().toISOString().split('T')[0];
      const day = await dbHelpers.get('SELECT id FROM days WHERE date = ?', [today]);
      
      if (!day) {
        return res.status(200).json({
          totalGifts: 0,
          expectedGifts: 0,
          completionRate: 0,
          giftsBySender: [],
          giftsByReceiver: []
        });
      }
      
      const users = await dbHelpers.all('SELECT * FROM users ORDER BY id');
      const totalUsers = users.length;
      const expectedGifts = totalUsers * (totalUsers - 1);
      
      const totalGiftsResult = await dbHelpers.get(
        'SELECT COUNT(*) as count FROM gifts WHERE day_id = ?',
        [day.id]
      );
      const totalGifts = totalGiftsResult?.count || 0;
      
      const giftsBySender = await dbHelpers.all(
        `SELECT u.id, u.name, COUNT(g.id) as sent_count
         FROM users u
         LEFT JOIN gifts g ON u.id = g.sender_id AND g.day_id = ?
         GROUP BY u.id, u.name
         ORDER BY u.id`,
        [day.id]
      );
      
      const giftsByReceiver = await dbHelpers.all(
        `SELECT u.id, u.name, COUNT(g.id) as received_count
         FROM users u
         LEFT JOIN gifts g ON u.id = g.receiver_id AND g.day_id = ?
         GROUP BY u.id, u.name
         ORDER BY u.id`,
        [day.id]
      );
      
      const completionRate = expectedGifts > 0 ? (totalGifts / expectedGifts) * 100 : 0;
      
      return res.status(200).json({
        totalGifts,
        expectedGifts,
        completionRate: Math.round(completionRate * 100) / 100,
        giftsBySender,
        giftsByReceiver
      });
    }

    if (method === 'GET' && endpoint === 'range') {
      // Get statistics for a date range
      const { startDate, endDate } = query;
      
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
          totalGifts: totalGifts?.count || 0
        };
      }));
      
      return res.status(200).json(stats);
    }

    if (method === 'GET' && endpoint === 'month') {
      // Get monthly statistics
      const { year, month } = query;
      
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
      
      const allGifts = await dbHelpers.all(
        `SELECT g.*, d.date
         FROM gifts g
         JOIN days d ON g.day_id = d.id
         WHERE d.date BETWEEN ? AND ?`,
        [startDate, endDate]
      );
      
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
      
      return res.status(200).json({
        month: `${year}-${month}`,
        totalDays: days.length,
        totalGifts: allGifts.length,
        userStats
      });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Error:', error);
    return res.status(500).json({ error: error.message });
  }
};
