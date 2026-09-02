import React from 'react';

export default function Footer() {
  return (
    <footer className="footer-container">
      <div className="footer-content">
        <div className="footer-brand">
          <div className="footer-logo">
            <span className="footer-glyph">🤟</span>
            <span className="footer-title">Signify<span className="brand-accent">.AI</span></span>
          </div>
          <p className="footer-desc">
            Bridging communication between the Deaf community and the world through real-time AI sign language translation.
          </p>
        </div>

        <div className="footer-meta-tags">
          <span className="meta-tag">⚡ MediaPipe Hands</span>
          <span className="meta-tag">🧠 TensorFlow & Keras</span>
          <span className="meta-tag">✨ Three.js 3D</span>
          <span className="meta-tag">🌐 Deep Translator</span>
          <span className="meta-tag">🎙️ Web Speech API</span>
        </div>

        <div className="footer-bottom">
          <span>Crafted with precision • Signify.AI © {new Date().getFullYear()}</span>
          <div className="footer-links">
            <a
              href="https://github.com/adityabhiste12/Sign-translator"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-link"
            >
              GitHub Repository
            </a>
            <span className="footer-divider">•</span>
            <a
              href="https://buildwithadityabhiste.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-link"
            >
              Portfolio
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
