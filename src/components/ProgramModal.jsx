import React, { useState, useEffect } from 'react';
import './ProgramModal.css';

function ProgramModal({ program, onClose }) {
  const [showtimes, setShowtimes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchShowtimes();
  }, [program.id]);

  const fetchShowtimes = async () => {
    try {
      const response = await fetch(`/api/programs/${program.id}`);
      const result = await response.json();
      if (result.success) {
        setShowtimes(result.data.showtimes);
      }
    } catch (err) {
      console.error('Failed to fetch showtimes:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getDuration = (start, end) => {
    const startTime = new Date(start);
    const endTime = new Date(end);
    const diff = Math.floor((endTime - startTime) / 60000);
    const hours = Math.floor(diff / 60);
    const minutes = diff % 60;
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="modal-backdrop" onClick={handleBackdropClick}>
      <div className="modal-content">
        <button className="modal-close" onClick={onClose}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div className="modal-header">
          <div className="modal-title-section">
            <h2>{program.title}</h2>
            {(program.season || program.episode) && (
              <div className="modal-episode">
                Season {program.season}, Episode {program.episode}
              </div>
            )}
          </div>
          <div className="modal-meta">
            <span className="modal-type">{program.type || 'show'}</span>
            <span className="modal-channel">{program.channel_name}</span>
          </div>
        </div>

        <div className="modal-body">
          {program.description && (
            <div className="modal-section">
              <h3>Description</h3>
              <p>{program.description}</p>
            </div>
          )}

          <div className="modal-section">
            <h3>Current Showing</h3>
            <div className="showtime-card current">
              <div className="showtime-date">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <span>{formatDateTime(program.start_time)}</span>
              </div>
              <div className="showtime-time">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span>{formatTime(program.start_time)} - {formatTime(program.end_time)}</span>
                <span className="showtime-duration">({getDuration(program.start_time, program.end_time)})</span>
              </div>
            </div>
          </div>

          <div className="modal-section">
            <h3>All Upcoming Showtimes ({showtimes.length})</h3>
            {loading ? (
              <div className="showtimes-loading">
                <div className="spinner-small"></div>
                <p>Loading showtimes...</p>
              </div>
            ) : showtimes.length > 0 ? (
              <div className="showtimes-list">
                {showtimes.map((showtime) => (
                  <div key={showtime.id} className="showtime-card">
                    <div className="showtime-channel">{showtime.channel_name}</div>
                    <div className="showtime-date">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                        <line x1="16" y1="2" x2="16" y2="6" />
                        <line x1="8" y1="2" x2="8" y2="6" />
                        <line x1="3" y1="10" x2="21" y2="10" />
                      </svg>
                      <span>{formatDateTime(showtime.start_time)}</span>
                    </div>
                    <div className="showtime-time">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                      <span>{formatTime(showtime.start_time)} - {formatTime(showtime.end_time)}</span>
                      <span className="showtime-duration">({getDuration(showtime.start_time, showtime.end_time)})</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="no-showtimes">No additional showtimes available for this program.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProgramModal;
