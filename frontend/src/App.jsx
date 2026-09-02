import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Hero3D from './components/Hero3D';
import TextToSign from './components/TextToSign';
import SignToText from './components/SignToText';
import SignDictionaryModal from './components/SignDictionaryModal';
import Footer from './components/Footer';
import './styles.css';

export default function App() {
  const [activeMode, setActiveMode] = useState('dual'); // 'dual' | 'text-to-sign' | 'sign-to-text'
  const [dictionaryOpen, setDictionaryOpen] = useState(false);
  const [seedText, setSeedText] = useState('HELLO');

  const handleSelectLetterFromDict = (letter) => {
    setSeedText(letter);
    setActiveMode('text-to-sign');
  };

  return (
    <div className="signify-app-root">
      {/* Background Ambient Mesh Glows */}
      <div className="ambient-background-glow glow-top-left" aria-hidden="true"></div>
      <div className="ambient-background-glow glow-bottom-right" aria-hidden="true"></div>
      <div className="ambient-grid-overlay" aria-hidden="true"></div>

      {/* Top Navigation */}
      <Navbar
        activeMode={activeMode}
        setActiveMode={setActiveMode}
        onOpenDictionary={() => setDictionaryOpen(true)}
      />

      {/* Hero Section with 3D Three.js Particle Constellation */}
      <section className="hero-section">
        <Hero3D />

        <div className="hero-content-wrapper">
          <div className="hero-pill-badge">
            <span className="pill-pulse-dot"></span>
            <span className="pill-text">AI-POWERED SIGN LANGUAGE TRANSLATION</span>
          </div>

          <h1 className="hero-title">
            Two-Way Sign Translation, <br />
            <span className="hero-gradient-text">Powered by Real-Time AI.</span>
          </h1>

          <p className="hero-description">
            Signify.AI bridges the communication divide with instant <strong>Sign → Text</strong> computer vision recognition and high-speed <strong>Text → Sign</strong> fingerspelling animations.
          </p>

          {/* Quick Stats Banner */}
          <div className="hero-stats-banner">
            <div className="hero-stat-item">
              <span className="stat-number">26+</span>
              <span className="stat-label">Alphabet Signs</span>
            </div>
            <div className="hero-stat-divider"></div>
            <div className="hero-stat-item">
              <span className="stat-number">9</span>
              <span className="stat-label">Indian Languages</span>
            </div>
            <div className="hero-stat-divider"></div>
            <div className="hero-stat-item">
              <span className="stat-number">Real-Time</span>
              <span className="stat-label">Landmark Tracking</span>
            </div>
            <div className="hero-stat-divider"></div>
            <div className="hero-stat-item">
              <span className="stat-number">Two-Way</span>
              <span className="stat-label">Dual Engine</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Workspace Area */}
      <main className="main-workspace-container">
        {activeMode === 'dual' && (
          <div className="dual-workspace-layout">
            <TextToSign key={seedText} initialText={seedText} />
            <SignToText />
          </div>
        )}

        {activeMode === 'text-to-sign' && (
          <div className="single-workspace-layout">
            <TextToSign key={seedText} initialText={seedText} />
          </div>
        )}

        {activeMode === 'sign-to-text' && (
          <div className="single-workspace-layout">
            <SignToText />
          </div>
        )}
      </main>

      {/* A-Z Visual Sign Chart Modal */}
      <SignDictionaryModal
        isOpen={dictionaryOpen}
        onClose={() => setDictionaryOpen(false)}
        onSelectLetter={handleSelectLetterFromDict}
      />

      {/* Footer */}
      <Footer />
    </div>
  );
}
