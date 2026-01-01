const { dbHelpers } = require('./db');

// Helper function to generate queue order (sequential rotation)
function generateQueueOrder(userIds, dayNumber) {
  const rotated = [...userIds];
  const shift = (dayNumber - 1) % userIds.length;
  for (let i = 0; i < shift; i++) {
    rotated.push(rotated.shift());
  }
  return rotated;
}

module.exports = async (req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const { method } = req;
    const pathParts = req.url.split('/').filter(Boolean);
    const endpoint = pathParts[0];

    if (method === 'GET' && endpoint === 'today') {
      // Get or create today's queue
      const today = new Date().toISOString().split('T')[0];
      
      let day = await dbHelpers.get('SELECT * FROM days WHERE date = ?', [today]);
      
      if (!day) {
        const users = await dbHelpers.all('SELECT id FROM users ORDER BY id');
        if (users.length === 0) {
          return res.status(400).json({ error: 'No users found. Please add users first.' });
        }
        
        const userIds = users.map(u => u.id);
        const dayCount = await dbHelpers.get('SELECT COUNT(*) as count FROM days');
        const dayNumber = (dayCount?.count || 0) + 1;
        const queueOrder = generateQueueOrder(userIds, dayNumber);
        
        const result = await dbHelpers.run(
          'INSERT INTO days (date, queue_order) VALUES (?, ?)',
          [today, JSON.stringify(queueOrder)]
        );
        
        day = {
          id: result.id,
          date: today,
          queue_order: queueOrder
        };
      } else {
        day.queue_order = JSON.parse(day.queue_order);
      }
      
      const users = await dbHelpers.all('SELECT * FROM users ORDER BY id');
      const queueWithUsers = day.queue_order.map(userId => 
        users.find(u => u.id === userId)
      ).filter(Boolean);
      
      return res.status(200).json({
        ...day,
        queue: queueWithUsers
      });
    }

    if (method === 'GET' && !endpoint) {
      // Get all days
      const days = await dbHelpers.all('SELECT * FROM days ORDER BY date DESC');
      const daysWithQueue = days.map(day => ({
        ...day,
        queue_order: JSON.parse(day.queue_order)
      }));
      return res.status(200).json(daysWithQueue);
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Error:', error);
    return res.status(500).json({ error: error.message });
  }
};
