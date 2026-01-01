const express = require('express');
const router = express.Router();
const { dbHelpers } = require('../database');

// Get all users
router.get('/', async (req, res) => {
  try {
    const users = await dbHelpers.all('SELECT * FROM users ORDER BY id');
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user by ID
router.get('/:id', async (req, res) => {
  try {
    const user = await dbHelpers.get('SELECT * FROM users WHERE id = ?', [req.params.id]);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create user
router.post('/', async (req, res) => {
  try {
    const { name, email } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }
    const result = await dbHelpers.run(
      'INSERT INTO users (name, email) VALUES (?, ?)',
      [name, email || null]
    );
    res.status(201).json({ id: result.id, name, email });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update user
router.put('/:id', async (req, res) => {
  try {
    const { name, email } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }
    await dbHelpers.run(
      'UPDATE users SET name = ?, email = ? WHERE id = ?',
      [name, email || null, req.params.id]
    );
    res.json({ id: parseInt(req.params.id), name, email });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete user
router.delete('/:id', async (req, res) => {
  try {
    await dbHelpers.run('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
