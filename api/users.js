const { dbHelpers } = require('./db');

module.exports = async (req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const { method } = req;

    if (method === 'GET') {
      // Get all users
      const users = await dbHelpers.all('SELECT * FROM users ORDER BY id');
      return res.status(200).json(users);
    }

    if (method === 'POST') {
      // Create user
      const { name, email } = req.body;
      if (!name) {
        return res.status(400).json({ error: 'Name is required' });
      }
      const result = await dbHelpers.run(
        'INSERT INTO users (name, email) VALUES (?, ?)',
        [name, email || null]
      );
      return res.status(201).json({ id: result.id, name, email });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Error:', error);
    return res.status(500).json({ error: error.message });
  }
};
