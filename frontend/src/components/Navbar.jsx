import React, { useState, useEffect } from 'react';

export default function Navbar({ activeMode, setActiveMode, onOpenDictionary }) {
  const [backendOnline, setBackendOnline] = useState(null);

  // Periodic health check to backend
  useEffect(() => {
    let isMounted = true;
    const checkHealth = async () => {
      try {
        const res = await fetch('http://localhost:8000/health', { signal: AbortSignal.timeout(3000) });
        const data = await res.json();
        if (isMounted) setBackendOnline(data.ok && data.model_ready);
      } catch (err) {
        if (isMounted) setBackendOnline(false);
      }
    };

    checkHealth();
    const interval = setInterval(checkHealth, 10000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <header className="navbar-container">
      <div className="navbar-content">
        {/* Brand */}
        <div className="navbar-brand">
          <div className="brand-icon-wrapper">
            <span className="brand-glyph">🤟</span>
            <div className="brand-glow"></div>
          </div>
          <div className="brand-text">
            <span className="brand-title">Signify<span className="brand-accent">.AI</span></span>
            <span className="brand-tagline">Two-Way Sign Translation</span>
          </div>
        </div>

        {/* Mode Navigation Tabs */}
        <nav className="mode-tabs-nav" aria-label="Translation Modes">
          <button
            className={`mode-tab-btn ${activeMode === 'dual' ? 'active' : ''}`}
            onClick={() => setActiveMode('dual')}
          >
            <span className="tab-icon">⚡</span>
            <span className="tab-label">Dual Studio</span>
          </button>
          <button
            className={`mode-tab-btn ${activeMode === 'text-to-sign' ? 'active' : ''}`}
            onClick={() => setActiveMode('text-to-sign')}
          >
            <span className="tab-icon">🔤</span>
            <span className="tab-label">Text → Sign</span>
            <span className="pill-badge pill-cyan">New</span>
          </button>
          <button
            className={`mode-tab-btn ${activeMode === 'sign-to-text' ? 'active' : ''}`}
            onClick={() => setActiveMode('sign-to-text')}
          >
            <span className="tab-icon">✋</span>
            <span className="tab-label">Sign → Text</span>
            <span className="pill-badge pill-purple">Live AI</span>
          </button>
        </nav>

        {/* Right Actions: Dictionary & Status */}
        <div className="navbar-actions">
          <button
            className="action-btn btn-glass"
            onClick={onOpenDictionary}
            title="Open Visual A-Z Fingerspelling Reference"
          >
            <span className="btn-icon">📖</span>
            <span className="btn-text">A–Z Signs</span>
          </button>

          {/* Backend Status indicator */}
          <div
            className={`status-pill ${
              backendOnline === true
                ? 'status-online'
                : backendOnline === false
                ? 'status-offline'
                : 'status-checking'
            }`}
            title={
              backendOnline === true
                ? 'FastAPI & ML Backend Online'
                : backendOnline === false
                ? 'Backend Offline (Run uvicorn app:app on :8000)'
                : 'Checking Backend Connection...'
            }
          >
            <span className="status-indicator-dot"></span>
            <span className="status-text">
              {backendOnline === true
                ? 'ML Engine Active'
                : backendOnline === false
                ? 'ML Offline'
                : 'Connecting...'}
            </span>
          </div>

          {/* GitHub Repo */}
          <a
            href="https://github.com/adityabhiste12/Sign-translator"
            target="_blank"
            rel="noopener noreferrer"
            className="github-link-btn"
            title="View Source on GitHub"
            aria-label="GitHub Repository"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
            </svg>
          </a>
        </div>
      </div>
    </header>
  );
}
