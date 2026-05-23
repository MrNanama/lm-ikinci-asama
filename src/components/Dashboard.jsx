import React, { useState, useEffect } from 'react';
import { Search, FileText, LogOut, File, UserCircle2 } from 'lucide-react';

const Dashboard = ({ user, onLogout }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [essaysData, setEssaysData] = useState(null);
  const [currentEssay, setCurrentEssay] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  // Load essays JSON once on mount
  useEffect(() => {
    const fetchEssays = async () => {
      try {
        // Fetch from the public folder
        const response = await fetch('./essays.json');
        if (!response.ok) {
          throw new Error('Could not load essays data');
        }
        const data = await response.json();
        setEssaysData(data);
      } catch (err) {
        console.error("Error loading essays:", err);
        setError('Failed to load applicant essays database.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchEssays();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    setHasSearched(true);
    
    if (!searchQuery.trim()) {
      setCurrentEssay(null);
      return;
    }

    if (essaysData && essaysData[searchQuery]) {
      setCurrentEssay(essaysData[searchQuery]);
      setError('');
    } else {
      setCurrentEssay(null);
      // Wait, what if they typed LM1234? Try extracting just the 4 digits
      const match = searchQuery.match(/\b(1\d{3})\b/);
      if (match && essaysData && essaysData[match[1]]) {
        setCurrentEssay(essaysData[match[1]]);
        setSearchQuery(match[1]); // Auto-correct the search box
        setError('');
      } else {
        setError(`No essay found for applicant ID: ${searchQuery}`);
      }
    }
  };

  return (
    <div className="app-container animate-fade-in">
      <header className="dashboard-header">
        <div className="brand">
          <FileText className="gradient-text" size={28} />
          <h2 className="gradient-text">LM Essay Review</h2>
        </div>
        
        <div className="user-controls">
          <div className="user-info">
            <UserCircle2 size={20} />
            <span>{user.username}</span>
          </div>
          <button onClick={onLogout} className="btn-icon" title="Logout">
            <LogOut size={20} />
          </button>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <form onSubmit={handleSearch} className="search-container">
            <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 500 }}>
              Search Applicant ID (e.g. 1001)
            </label>
            <div className="search-input-wrapper">
              <Search className="search-icon" size={20} />
              <input
                type="text"
                className="input-field"
                placeholder="Enter 4-digit ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoComplete="off"
              />
              <button type="submit" className="search-button">
                Search
              </button>
            </div>
          </form>
        </div>

        <div className="essay-container glass-panel">
          {isLoading ? (
            <div className="empty-state">
              <div style={{ animation: 'spin 1s linear infinite' }}>
                <Search size={48} className="empty-icon" />
              </div>
              <h3>Loading Database...</h3>
              <p>Fetching applicant essays...</p>
            </div>
          ) : currentEssay ? (
            <>
              <div className="essay-header">
                <h3><File className="gradient-text" size={24} /> Applicant {searchQuery}</h3>
                <div className="essay-meta">
                  <span><FileText size={16} /> Word Count: {currentEssay.split(/\s+/).length}</span>
                </div>
              </div>
              <div className="essay-content">
                {currentEssay.split('\n\n').map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </>
          ) : hasSearched ? (
            <div className="empty-state">
              <File size={64} className="empty-icon" />
              <h3 style={{ color: 'var(--error-color)' }}>{error || 'No results'}</h3>
              <p>Please double check the applicant ID (e.g., 1001) and try searching again.</p>
            </div>
          ) : (
            <div className="empty-state">
              <FileText size={64} className="empty-icon" />
              <h3>Ready to Review</h3>
              <p>Enter a 4-digit applicant ID in the search box above to load their essays.</p>
            </div>
          )}
        </div>
      </main>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
