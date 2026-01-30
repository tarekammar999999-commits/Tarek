import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import SearchBar from './components/SearchBar';
import Filters from './components/Filters';
import Results from './components/Results';
import ProgramModal from './components/ProgramModal';
import { searchPrograms, getChannels } from './api';
import './App.css';

function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [channels, setChannels] = useState([]);
  const [selectedChannel, setSelectedChannel] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedDateFrom, setSelectedDateFrom] = useState('');
  const [selectedDateTo, setSelectedDateTo] = useState('');
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);

  useEffect(() => {
    loadChannels();
    loadLastUpdate();
  }, []);

  const loadChannels = async () => {
    try {
      const data = await getChannels();
      setChannels(data);
    } catch (err) {
      console.error('Failed to load channels:', err);
    }
  };

  const loadLastUpdate = async () => {
    try {
      const response = await fetch('/api/schedule/status');
      const data = await response.json();
      if (data.success && data.lastUpdate) {
        setLastUpdate(new Date(data.lastUpdate));
      }
    } catch (err) {
      console.error('Failed to load status:', err);
    }
  };

  const handleSearch = async (query) => {
    if (!query || query.trim().length === 0) {
      setResults([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await searchPrograms({
        q: query,
        channel: selectedChannel,
        type: selectedType,
        from: selectedDateFrom,
        to: selectedDateTo,
      });

      setResults(data);
      
      if (data.length === 0) {
        setError('No results found. Try different keywords or filters.');
      }
    } catch (err) {
      setError('Search failed. Please try again.');
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleProgramClick = (program) => {
    setSelectedProgram(program);
  };

  const handleCloseModal = () => {
    setSelectedProgram(null);
  };

  const handleRefreshData = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/schedule/fetch', {
        method: 'POST',
      });
      const data = await response.json();
      
      if (data.success) {
        alert(`EPG data updated! Saved ${data.data.saved} programs.`);
        setLastUpdate(new Date(data.lastUpdate));
        
        if (searchQuery) {
          handleSearch(searchQuery);
        }
      }
    } catch (err) {
      alert('Failed to update EPG data: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <Header lastUpdate={lastUpdate} onRefresh={handleRefreshData} />
      
      <main className="main-content">
        <div className="container">
          <div className="search-section">
            <h1 className="search-title">Find Your Favorite Shows</h1>
            <p className="search-subtitle">
              Search across all OSN channels for movies, series, and live events
            </p>
            
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              onSearch={handleSearch}
            />
          </div>

          <Filters
            channels={channels}
            selectedChannel={selectedChannel}
            onChannelChange={setSelectedChannel}
            selectedType={selectedType}
            onTypeChange={setSelectedType}
            selectedDateFrom={selectedDateFrom}
            onDateFromChange={setSelectedDateFrom}
            selectedDateTo={selectedDateTo}
            onDateToChange={setSelectedDateTo}
            onApplyFilters={() => handleSearch(searchQuery)}
          />

          <Results
            results={results}
            loading={loading}
            error={error}
            onProgramClick={handleProgramClick}
          />
        </div>
      </main>

      {selectedProgram && (
        <ProgramModal
          program={selectedProgram}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
}

export default App;
