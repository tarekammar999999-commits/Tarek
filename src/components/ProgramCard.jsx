import React from 'react';
import './ProgramCard.css';

function ProgramCard({ program, onClick }) {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'movie':
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19.82 2H4.18C2.97 2 2 2.97 2 4.18v15.64C2 21.03 2.97 22 4.18 22h15.64c1.21 0 2.18-.97 2.18-2.18V4.18C22 2.97 21.03 2 19.82 2zm-7.82 3.4l1.21 2.35L16 9.06l-2.39 2.33.56 3.28L12 13.34l-2.17 1.33.56-3.28L8 9.06l2.79-.31L12 6.4z"/>
          </svg>
        );
      case 'episode':
      case 'series':
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M21 3H3c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H3V5h18v14zM8 15c0-1.66 1.34-3 3-3 .35 0 .69.07 1 .18V6h5v2h-3v7.03c-.02 1.64-1.35 2.97-3 2.97-1.66 0-3-1.34-3-3z"/>
          </svg>
        );
      case 'sport':
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
          </svg>
        );
      default:
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
          </svg>
        );
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'movie': return '#ff4757';
      case 'episode':
      case 'series': return '#5352ed';
      case 'sport': return '#ffa502';
      case 'news': return '#2ed573';
      default: return '#747d8c';
    }
  };

  const isUpcoming = () => {
    const now = new Date();
    const startTime = new Date(program.start_time);
    return startTime > now;
  };

  return (
    <div className={`program-card ${!isUpcoming() ? 'past' : ''}`} onClick={onClick}>
      <div className="program-card-header">
        <div className="program-type" style={{ backgroundColor: getTypeColor(program.type) }}>
          {getTypeIcon(program.type)}
          <span>{program.type || 'show'}</span>
        </div>
        <div className="program-channel">{program.channel_name}</div>
      </div>

      <div className="program-card-body">
        <h3 className="program-title">{program.title}</h3>
        
        {(program.season || program.episode) && (
          <div className="program-episode">
            S{program.season} E{program.episode}
          </div>
        )}

        {program.description && (
          <p className="program-description">
            {program.description.length > 150
              ? program.description.substring(0, 150) + '...'
              : program.description}
          </p>
        )}
      </div>

      <div className="program-card-footer">
        <div className="program-datetime">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <span>{formatDate(program.start_time)}</span>
        </div>
        <div className="program-time">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          <span>{formatTime(program.start_time)} - {formatTime(program.end_time)}</span>
        </div>
      </div>

      {isUpcoming() && (
        <div className="program-upcoming-badge">Upcoming</div>
      )}
    </div>
  );
}

export default ProgramCard;
