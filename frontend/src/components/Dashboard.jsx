import React, { useState, useEffect } from 'react';
import QueueList from './QueueList';
import GiftTracker from './GiftTracker';

const API_BASE = process.env.REACT_APP_API_URL || '/api';

function Dashboard() {
  const [todayData, setTodayData] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load users first
      const usersRes = await fetch(`${API_BASE}/users`);
      if (!usersRes.ok) throw new Error('Failed to load users');
      const usersData = await usersRes.json();
      setUsers(usersData);

      // Set current user to first user (can be changed later)
      if (usersData.length > 0 && !currentUserId) {
        setCurrentUserId(usersData[0].id);
      }

      // Load today's queue
      const queueRes = await fetch(`${API_BASE}/days/today`);
      if (!queueRes.ok) throw new Error('Failed to load today\'s queue');
      const queueData = await queueRes.json();

      // Load today's gifts
      const giftsRes = await fetch(`${API_BASE}/gifts/today`);
      if (!giftsRes.ok) throw new Error('Failed to load gifts');
      const giftsData = await giftsRes.json();

      // Load stats
      const statsRes = await fetch(`${API_BASE}/stats/today`);
      if (!statsRes.ok) throw new Error('Failed to load stats');
      const statsData = await statsRes.json();

      setTodayData({ ...queueData, gifts: giftsData });
      setStats(statsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGiftSent = () => {
    loadData();
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (error) {
    return <div className="error">Error: {error}</div>;
  }

  if (!todayData) {
    return (
      <div className="card">
        <h2 className="card-title">No Data Available</h2>
        <p>Please add users first in the Users page.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="card">
        <h2 className="card-title">Today's Queue - {todayData.date}</h2>
        {stats && (
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">Total Gifts Sent</div>
              <div className="stat-value">{stats.totalGifts}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Expected Gifts</div>
              <div className="stat-value">{stats.expectedGifts}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Completion Rate</div>
              <div className="stat-value">{stats.completionRate}%</div>
            </div>
          </div>
        )}
        <QueueList queue={todayData.queue || []} />
      </div>

      {currentUserId && (
        <GiftTracker
          dayId={todayData.id}
          currentUserId={currentUserId}
          users={users}
          sentGifts={todayData.gifts || []}
          onGiftSent={handleGiftSent}
        />
      )}

      {users.length > 0 && (
        <div className="card">
          <h3 className="card-title">Select Your User</h3>
          <select
            value={currentUserId || ''}
            onChange={(e) => setCurrentUserId(parseInt(e.target.value))}
            style={{ padding: '0.75rem', fontSize: '1rem', width: '100%', maxWidth: '300px' }}
          >
            {users.map(user => (
              <option key={user.id} value={user.id}>{user.name}</option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
