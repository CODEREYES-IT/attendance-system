const { dbHelpers } = require('../db');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const { method } = req;
    const userId = req.query.id || req.url.split('/').pop();

    if (method === 'GET') {
      const user = await dbHelpers.get('SELECT * FROM users WHERE id = ?', [userId]);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      return res.status(200).json(user);
    }

    if (method === 'PUT') {
      const { name, email } = req.body;
      if (!name) {
        return res.status(400).json({ error: 'Name is required' });
      }
      await dbHelpers.run(
        'UPDATE users SET name = ?, email = ? WHERE id = ?',
        [name, email || null, userId]
      );
      return res.status(200).json({ id: parseInt(userId), name, email });
    }

    if (method === 'DELETE') {
      await dbHelpers.run('DELETE FROM users WHERE id = ?', [userId]);
      return res.status(200).json({ message: 'User deleted successfully' });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Error:', error);
    return res.status(500).json({ error: error.message });
  }
};
