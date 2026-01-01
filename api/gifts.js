const { dbHelpers } = require('./db');

module.exports = async (req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const { method } = req;
    const pathParts = req.url.split('/').filter(Boolean);
    const endpoint = pathParts[0];

    if (method === 'GET' && endpoint === 'today') {
      // Get gifts for today
      const today = new Date().toISOString().split('T')[0];
      const day = await dbHelpers.get('SELECT id FROM days WHERE date = ?', [today]);
      
      if (!day) {
        return res.status(200).json([]);
      }
      
      const gifts = await dbHelpers.all(
        `SELECT g.*, 
          s.name as sender_name, 
          r.name as receiver_name 
         FROM gifts g
         JOIN users s ON g.sender_id = s.id
         JOIN users r ON g.receiver_id = r.id
         WHERE g.day_id = ?
         ORDER BY g.sent_at DESC`,
        [day.id]
      );
      return res.status(200).json(gifts);
    }


    if (method === 'POST' && !endpoint) {
      // Record a gift sent
      const { day_id, sender_id, receiver_id } = req.body;
      
      if (!day_id || !sender_id || !receiver_id) {
        return res.status(400).json({ error: 'day_id, sender_id, and receiver_id are required' });
      }
      
      if (sender_id === receiver_id) {
        return res.status(400).json({ error: 'Sender and receiver cannot be the same' });
      }
      
      const existing = await dbHelpers.get(
        'SELECT * FROM gifts WHERE day_id = ? AND sender_id = ? AND receiver_id = ?',
        [day_id, sender_id, receiver_id]
      );
      
      if (existing) {
        return res.status(400).json({ error: 'Gift already recorded' });
      }
      
      const result = await dbHelpers.run(
        'INSERT INTO gifts (day_id, sender_id, receiver_id) VALUES (?, ?, ?)',
        [day_id, sender_id, receiver_id]
      );
      
      const gift = await dbHelpers.get(
        `SELECT g.*, 
          s.name as sender_name, 
          r.name as receiver_name 
         FROM gifts g
         JOIN users s ON g.sender_id = s.id
         JOIN users r ON g.receiver_id = r.id
         WHERE g.id = ?`,
        [result.id]
      );
      
      return res.status(201).json(gift);
    }


    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Error:', error);
    return res.status(500).json({ error: error.message });
  }
};
