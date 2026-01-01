const { dbHelpers } = require('../db');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    if (req.method === 'GET') {
      const date = req.query.date || req.url.split('/').pop();
      const day = await dbHelpers.get('SELECT * FROM days WHERE date = ?', [date]);
      
      if (!day) {
        return res.status(404).json({ error: 'Day not found' });
      }
      
      day.queue_order = JSON.parse(day.queue_order);
      const users = await dbHelpers.all('SELECT * FROM users ORDER BY id');
      const queueWithUsers = day.queue_order.map(userId => 
        users.find(u => u.id === userId)
      ).filter(Boolean);
      
      return res.status(200).json({
        ...day,
        queue: queueWithUsers
      });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Error:', error);
    return res.status(500).json({ error: error.message });
  }
};
