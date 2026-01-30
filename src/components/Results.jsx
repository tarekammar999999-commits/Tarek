import React from 'react';
import ProgramCard from './ProgramCard';
import './Results.css';

function Results({ results, loading, error, onProgramClick }) {
  if (loading) {
    return (
      <div className="results-loading">
        <div className="spinner"></div>
        <p>Searching programs...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="results-error">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
        <h3>No Results Found</h3>
        <p>{error}</p>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="results-empty">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
        </svg>
        <h3>Start Searching</h3>
        <p>Enter a movie, series, or show name to find when it's airing on OSN</p>
      </div>
    );
  }

  return (
    <div className="results-container">
      <div className="results-header">
        <h2>Search Results</h2>
        <span className="results-count">{results.length} program{results.length !== 1 ? 's' : ''} found</span>
      </div>

      <div className="results-grid">
        {results.map((program) => (
          <ProgramCard
            key={program.id}
            program={program}
            onClick={() => onProgramClick(program)}
          />
        ))}
      </div>
    </div>
  );
}

export default Results;
