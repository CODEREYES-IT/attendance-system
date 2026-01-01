const express = require('express');
const router = express.Router();
const { dbHelpers } = require('../database');

// Helper function to generate queue order (sequential rotation)
function generateQueueOrder(userIds, dayNumber) {
  // Rotate the array based on day number
  const rotated = [...userIds];
  const shift = (dayNumber - 1) % userIds.length;
  for (let i = 0; i < shift; i++) {
    rotated.push(rotated.shift());
  }
  return rotated;
}

// Get or create today's queue
router.get('/today', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    
    // Check if today's queue exists
    let day = await dbHelpers.get('SELECT * FROM days WHERE date = ?', [today]);
    
    if (!day) {
      // Get all users
      const users = await dbHelpers.all('SELECT id FROM users ORDER BY id');
      if (users.length === 0) {
        return res.status(400).json({ error: 'No users found. Please add users first.' });
      }
      
      const userIds = users.map(u => u.id);
      
      // Count existing days to determine rotation
      const dayCount = await dbHelpers.get('SELECT COUNT(*) as count FROM days');
      const dayNumber = (dayCount.count || 0) + 1;
      
      // Generate queue order
      const queueOrder = generateQueueOrder(userIds, dayNumber);
      
      // Create today's queue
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
    
    // Get users with their details
    const users = await dbHelpers.all('SELECT * FROM users ORDER BY id');
    const queueWithUsers = day.queue_order.map(userId => 
      users.find(u => u.id === userId)
    ).filter(Boolean);
    
    res.json({
      ...day,
      queue: queueWithUsers
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all days
router.get('/', async (req, res) => {
  try {
    const days = await dbHelpers.all('SELECT * FROM days ORDER BY date DESC');
    const daysWithQueue = days.map(day => ({
      ...day,
      queue_order: JSON.parse(day.queue_order)
    }));
    res.json(daysWithQueue);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get day by date
router.get('/:date', async (req, res) => {
  try {
    const day = await dbHelpers.get('SELECT * FROM days WHERE date = ?', [req.params.date]);
    if (!day) {
      return res.status(404).json({ error: 'Day not found' });
    }
    
    day.queue_order = JSON.parse(day.queue_order);
    
    // Get users with their details
    const users = await dbHelpers.all('SELECT * FROM users ORDER BY id');
    const queueWithUsers = day.queue_order.map(userId => 
      users.find(u => u.id === userId)
    ).filter(Boolean);
    
    res.json({
      ...day,
      queue: queueWithUsers
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
