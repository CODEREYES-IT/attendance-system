const express = require('express');
const router = express.Router();
const { dbHelpers } = require('../database');

// Get all gifts for a specific day
router.get('/day/:dayId', async (req, res) => {
  try {
    const gifts = await dbHelpers.all(
      `SELECT g.*, 
        s.name as sender_name, 
        r.name as receiver_name 
       FROM gifts g
       JOIN users s ON g.sender_id = s.id
       JOIN users r ON g.receiver_id = r.id
       WHERE g.day_id = ?
       ORDER BY g.sent_at DESC`,
      [req.params.dayId]
    );
    res.json(gifts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get gifts for today
router.get('/today', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const day = await dbHelpers.get('SELECT id FROM days WHERE date = ?', [today]);
    
    if (!day) {
      return res.json([]);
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
    res.json(gifts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Record a gift sent
router.post('/', async (req, res) => {
  try {
    const { day_id, sender_id, receiver_id } = req.body;
    
    if (!day_id || !sender_id || !receiver_id) {
      return res.status(400).json({ error: 'day_id, sender_id, and receiver_id are required' });
    }
    
    if (sender_id === receiver_id) {
      return res.status(400).json({ error: 'Sender and receiver cannot be the same' });
    }
    
    // Check if gift already exists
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
    
    // Get the created gift with user names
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
    
    res.status(201).json(gift);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete a gift record
router.delete('/:id', async (req, res) => {
  try {
    await dbHelpers.run('DELETE FROM gifts WHERE id = ?', [req.params.id]);
    res.json({ message: 'Gift record deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get gifts sent by a user on a specific day
router.get('/sender/:senderId/day/:dayId', async (req, res) => {
  try {
    const gifts = await dbHelpers.all(
      `SELECT g.*, r.name as receiver_name 
       FROM gifts g
       JOIN users r ON g.receiver_id = r.id
       WHERE g.sender_id = ? AND g.day_id = ?`,
      [req.params.senderId, req.params.dayId]
    );
    res.json(gifts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get gifts received by a user on a specific day
router.get('/receiver/:receiverId/day/:dayId', async (req, res) => {
  try {
    const gifts = await dbHelpers.all(
      `SELECT g.*, s.name as sender_name 
       FROM gifts g
       JOIN users s ON g.sender_id = s.id
       WHERE g.receiver_id = ? AND g.day_id = ?`,
      [req.params.receiverId, req.params.dayId]
    );
    res.json(gifts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
