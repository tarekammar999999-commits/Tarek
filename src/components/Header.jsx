import React from 'react';
import './Header.css';

function Header({ lastUpdate, onRefresh }) {
  const formatDate = (date) => {
    if (!date) return 'Never';
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <div className="logo-section">
            <div className="logo">
              <span className="logo-osn">OSN</span>
              <span className="logo-text">TV Guide</span>
            </div>
          </div>

          <div className="header-actions">
            <div className="last-update">
              <span className="update-label">Last Updated:</span>
              <span className="update-time">{formatDate(lastUpdate)}</span>
            </div>
            <button className="refresh-btn" onClick={onRefresh} title="Refresh EPG data">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
              </svg>
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
