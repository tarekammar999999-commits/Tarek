import React, { useState } from 'react';
import './Filters.css';

function Filters({
  channels,
  selectedChannel,
  onChannelChange,
  selectedType,
  onTypeChange,
  selectedDateFrom,
  onDateFromChange,
  selectedDateTo,
  onDateToChange,
  onApplyFilters,
}) {
  const [isExpanded, setIsExpanded] = useState(false);

  const programTypes = [
    { value: '', label: 'All Types' },
    { value: 'movie', label: 'Movies' },
    { value: 'episode', label: 'Series' },
    { value: 'sport', label: 'Sports' },
    { value: 'news', label: 'News' },
    { value: 'show', label: 'Shows' },
  ];

  const handleClearFilters = () => {
    onChannelChange('');
    onTypeChange('');
    onDateFromChange('');
    onDateToChange('');
    onApplyFilters();
  };

  const hasActiveFilters = selectedChannel || selectedType || selectedDateFrom || selectedDateTo;

  return (
    <div className="filters-container">
      <button
        className="filters-toggle"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 4h18M3 12h12M3 20h6" />
        </svg>
        <span>Filters</span>
        {hasActiveFilters && <span className="filters-badge">{
          [selectedChannel, selectedType, selectedDateFrom, selectedDateTo].filter(Boolean).length
        }</span>}
        <svg
          className={`chevron ${isExpanded ? 'expanded' : ''}`}
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {isExpanded && (
        <div className="filters-content">
          <div className="filters-grid">
            <div className="filter-group">
              <label htmlFor="channel-filter">Channel</label>
              <select
                id="channel-filter"
                value={selectedChannel}
                onChange={(e) => onChannelChange(e.target.value)}
                className="filter-select"
              >
                <option value="">All Channels</option>
                {channels.map((channel) => (
                  <option key={channel.id} value={channel.osn_id}>
                    {channel.name} ({channel.program_count})
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="type-filter">Type</label>
              <select
                id="type-filter"
                value={selectedType}
                onChange={(e) => onTypeChange(e.target.value)}
                className="filter-select"
              >
                {programTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="date-from-filter">From Date</label>
              <input
                type="date"
                id="date-from-filter"
                value={selectedDateFrom}
                onChange={(e) => onDateFromChange(e.target.value)}
                className="filter-input"
                min={new Date().toISOString().split('T')[0]}
              />
            </div>

            <div className="filter-group">
              <label htmlFor="date-to-filter">To Date</label>
              <input
                type="date"
                id="date-to-filter"
                value={selectedDateTo}
                onChange={(e) => onDateToChange(e.target.value)}
                className="filter-input"
                min={selectedDateFrom || new Date().toISOString().split('T')[0]}
              />
            </div>
          </div>

          <div className="filters-actions">
            <button className="apply-filters-btn" onClick={onApplyFilters}>
              Apply Filters
            </button>
            {hasActiveFilters && (
              <button className="clear-filters-btn" onClick={handleClearFilters}>
                Clear All
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Filters;
