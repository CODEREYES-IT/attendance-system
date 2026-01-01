import React, { useState, useEffect } from 'react';

const API_BASE = process.env.REACT_APP_API_URL || '/api';

function History() {
  const [days, setDays] = useState([]);
  const [selectedDay, setSelectedDay] = useState(null);
  const [gifts, setGifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadHistory();
  }, []);

  useEffect(() => {
    if (selectedDay) {
      loadGiftsForDay(selectedDay.id);
    }
  }, [selectedDay]);

  const loadHistory = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${API_BASE}/days`);
      if (!response.ok) throw new Error('Failed to load history');
      const data = await response.json();
      setDays(data);
      if (data.length > 0 && !selectedDay) {
        setSelectedDay(data[0]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadGiftsForDay = async (dayId) => {
    try {
      const response = await fetch(`${API_BASE}/gifts/day/${dayId}`);
      if (!response.ok) throw new Error('Failed to load gifts');
      const data = await response.json();
      setGifts(data);
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return <div className="loading">Loading history...</div>;
  }

  if (error) {
    return <div className="error">Error: {error}</div>;
  }

  return (
    <div>
      <div className="card">
        <h2 className="card-title">History</h2>
        {days.length === 0 ? (
          <p>No history available yet.</p>
        ) : (
          <ul className="history-list">
            {days.map(day => (
              <li
                key={day.id}
                className="history-item"
                style={{
                  cursor: 'pointer',
                  backgroundColor: selectedDay?.id === day.id ? '#e3f2fd' : 'white',
                }}
                onClick={() => setSelectedDay(day)}
              >
                <div className="history-date">Date: {day.date}</div>
                <div style={{ color: '#7f8c8d', fontSize: '0.875rem' }}>
                  Queue Order: {day.queue?.map((p, idx) => (
                    <span key={p.id}>
                      {idx + 1}. {p.name}
                      {idx < day.queue.length - 1 && ', '}
                    </span>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {selectedDay && (
        <div className="card">
          <h3 className="card-title">Gifts for {selectedDay.date}</h3>
          {gifts.length === 0 ? (
            <p>No gifts recorded for this day.</p>
          ) : (
            <div>
              <p style={{ marginBottom: '1rem', color: '#7f8c8d' }}>
                Total gifts: {gifts.length}
              </p>
              <div style={{ display: 'grid', gap: '0.5rem' }}>
                {gifts.map(gift => (
                  <div
                    key={gift.id}
                    style={{
                      padding: '0.75rem',
                      background: '#f8f9fa',
                      borderRadius: '4px',
                    }}
                  >
                    <strong>{gift.sender_name}</strong> → <strong>{gift.receiver_name}</strong>
                    <span style={{ color: '#7f8c8d', fontSize: '0.875rem', marginLeft: '1rem' }}>
                      {new Date(gift.sent_at).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default History;
