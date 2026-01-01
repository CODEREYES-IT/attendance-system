import React, { useState, useEffect } from 'react';

const API_BASE = process.env.REACT_APP_API_URL || '/api';

function GiftTracker({ dayId, currentUserId, users, sentGifts, onGiftSent }) {
  const [checkedReceivers, setCheckedReceivers] = useState(new Set());
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    // Initialize checked receivers from sentGifts
    const sent = new Set(
      sentGifts
        .filter(g => g.sender_id === currentUserId)
        .map(g => g.receiver_id)
    );
    setCheckedReceivers(sent);
  }, [sentGifts, currentUserId]);

  const currentUser = users.find(u => u.id === currentUserId);
  const otherUsers = users.filter(u => u.id !== currentUserId);

  const handleCheckboxChange = async (receiverId, checked) => {
    if (saving) return;

    try {
      setSaving(true);
      setMessage(null);

      if (checked) {
        // Send gift
        const response = await fetch(`${API_BASE}/gifts`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            day_id: dayId,
            sender_id: currentUserId,
            receiver_id: receiverId,
          }),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to record gift');
        }

        setCheckedReceivers(prev => new Set([...prev, receiverId]));
        setMessage({ type: 'success', text: 'Gift recorded successfully!' });
      } else {
        // Find and delete gift
        const gift = sentGifts.find(
          g => g.sender_id === currentUserId && g.receiver_id === receiverId
        );

        if (gift) {
          const response = await fetch(`${API_BASE}/gifts/${gift.id}`, {
            method: 'DELETE',
          });

          if (!response.ok) {
            throw new Error('Failed to delete gift record');
          }

          setCheckedReceivers(prev => {
            const newSet = new Set(prev);
            newSet.delete(receiverId);
            return newSet;
          });
          setMessage({ type: 'success', text: 'Gift record removed!' });
        }
      }

      if (onGiftSent) {
        onGiftSent();
      }

      setTimeout(() => setMessage(null), 3000);
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  if (!currentUser) {
    return null;
  }

  const sentCount = checkedReceivers.size;
  const totalExpected = otherUsers.length;

  return (
    <div className="card gift-tracker">
      <h2 className="card-title">
        Track Your Gifts - {currentUser.name}
      </h2>
      <p style={{ marginBottom: '1rem', color: '#7f8c8d' }}>
        Mark the people you've sent gifts to today. ({sentCount}/{totalExpected} sent)
      </p>

      {message && (
        <div className={message.type === 'error' ? 'error' : 'success'}>
          {message.text}
        </div>
      )}

      <div className="gift-list">
        {otherUsers.map(user => (
          <div key={user.id} className="gift-item">
            <input
              type="checkbox"
              id={`gift-${user.id}`}
              checked={checkedReceivers.has(user.id)}
              onChange={(e) => handleCheckboxChange(user.id, e.target.checked)}
              disabled={saving}
            />
            <label htmlFor={`gift-${user.id}`} style={{ cursor: 'pointer', flex: 1 }}>
              {user.name}
            </label>
          </div>
        ))}
      </div>

      {sentCount === totalExpected && (
        <div className="success" style={{ marginTop: '1rem' }}>
          Great! You've sent gifts to everyone today! 🎉
        </div>
      )}
    </div>
  );
}

export default GiftTracker;
