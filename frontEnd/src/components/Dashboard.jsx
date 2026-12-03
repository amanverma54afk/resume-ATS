import React, { useEffect, useState } from 'react';
import Analyzer from './Analyzer.jsx';
import Results from './Results.jsx';
import History from './History.jsx';
import './Dashboard.css';

export default function Dashboard({ user, setUser, activeTab, setActiveTab, resume, setResume, job, setJob, file, setFile, analysis, loading, error, setError, analyze, preview, parsing, onLoadAnalysis, onClearAnalysis }) {
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => { document.title = `${activeTab === 'analyze' ? 'Analyze resume' : activeTab === 'history' ? 'History' : 'Latest results'} | AV resume`; }, [activeTab]);
  const navigate = tab => { setActiveTab(tab); setMenuOpen(false); };
  const signOut = () => {
    localStorage.removeItem('resumely_user');
    localStorage.removeItem('resumely_analysis');
    setUser(null);
  };

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-top">
          <button type="button" className="brand brand-home" onClick={() => navigate('analyze')} aria-label="AV resume home">
            <span className="brand-mark">AV</span> AV resume
          </button>
          <button type="button" className="mobile-menu-toggle" aria-expanded={menuOpen} aria-controls="main-navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? 'Close' : 'Menu'} ☰</button>
          <nav id="main-navigation" className={menuOpen ? 'menu-open' : ''}>
            <button
              type="button"
              className={activeTab === 'analyze' ? 'nav-active' : ''}
              onClick={() => navigate('analyze')}
              aria-current={activeTab === 'analyze' ? 'page' : undefined}
            >
              <span>✦</span> Analyze resume
            </button>
            <button
              type="button"
              className={activeTab === 'results' ? 'nav-active' : ''}
              onClick={() => navigate('results')}
              aria-current={activeTab === 'results' ? 'page' : undefined}
            >
              <span>◒</span> Latest results
            </button>
            <button type="button" className={activeTab === 'history' ? 'nav-active' : ''} aria-current={activeTab === 'history' ? 'page' : undefined} onClick={() => navigate('history')}><span>◷</span> History</button>
          </nav>
        </div>

        <div className="sidebar-bottom">
          <div className="mini-avatar">{user.name ? user.name[0].toUpperCase() : 'U'}</div>
          <div>
            <strong>{user.name}</strong>
            <small>{user.email}</small>
          </div>
          <button className="logout" onClick={signOut} title="Sign out" aria-label="Sign out" type="button">
            ↗
          </button>
        </div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <span className="status-dot"></span> Workspace / {activeTab === 'analyze' ? 'New analysis' : activeTab === 'history' ? 'History' : 'Latest report'}
          </div>
          <span className="plan-pill">FREE PLAN</span>
        </header>

        <div className="workspace-body" key={activeTab}>
          {activeTab === 'analyze' ? (
            <Analyzer {...{ resume, setResume, job, setJob, file, setFile, analyze, loading, error, setError, preview, parsing }} />
          ) : activeTab === 'history' ? (
            <History token={user.token} onLoadAnalysis={onLoadAnalysis} onClearAnalysis={onClearAnalysis} />
          ) : (
            <Results {...{ analysis, setActiveTab }} />
          )}
        </div>
      </section>
    </main>
  );
}

