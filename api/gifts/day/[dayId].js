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
      const dayId = req.query.dayId || req.url.split('/').pop();
      const gifts = await dbHelpers.all(
        `SELECT g.*, 
          s.name as sender_name, 
          r.name as receiver_name 
         FROM gifts g
         JOIN users s ON g.sender_id = s.id
         JOIN users r ON g.receiver_id = r.id
         WHERE g.day_id = ?
         ORDER BY g.sent_at DESC`,
        [dayId]
      );
      return res.status(200).json(gifts);
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Error:', error);
    return res.status(500).json({ error: error.message });
  }
};
