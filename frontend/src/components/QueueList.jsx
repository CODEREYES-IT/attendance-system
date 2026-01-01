import React from 'react';

function QueueList({ queue }) {
  if (!queue || queue.length === 0) {
    return <p>No queue data available.</p>;
  }

  return (
    <ul className="queue-list">
      {queue.map((person, index) => (
        <li
          key={person.id}
          className={`queue-item ${index === 0 ? 'first' : ''}`}
        >
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <span className="queue-number">#{index + 1}</span>
            <span>{person.name}</span>
            {person.email && (
              <span style={{ marginLeft: '1rem', color: '#7f8c8d', fontSize: '0.875rem' }}>
                ({person.email})
              </span>
            )}
          </div>
          {index === 0 && (
            <span style={{ color: '#4caf50', fontWeight: 600 }}>Collecting First</span>
          )}
        </li>
      ))}
    </ul>
  );
}

export default QueueList;
