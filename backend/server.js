const express = require('express');
const cors = require('cors');
const { initializeDatabase } = require('./database');
const usersRoutes = require('./routes/users');
const daysRoutes = require('./routes/days');
const giftsRoutes = require('./routes/gifts');
const statsRoutes = require('./routes/stats');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database
initializeDatabase()
  .then(() => {
    console.log('Database initialized successfully');
  })
  .catch((err) => {
    console.error('Database initialization failed:', err);
  });

// Routes
app.use('/api/users', usersRoutes);
app.use('/api/days', daysRoutes);
app.use('/api/gifts', giftsRoutes);
app.use('/api/stats', statsRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
