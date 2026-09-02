import React, { useState, useEffect, useRef, useCallback } from 'react';
import { tokenizeInputText, QUICK_PRESETS } from '../utils/signMapping';

export default function TextToSign({ initialText = 'HELLO' }) {
  const [inputText, setInputText] = useState(initialText);
  const [translatedData, setTranslatedData] = useState(() => tokenizeInputText(initialText));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1.0); // 0.5x, 1.0x, 1.5x, 2.0x
  const [loop, setLoop] = useState(false);
  const [imgErrorMap, setImgErrorMap] = useState({});

  const timerRef = useRef(null);
  const cardsContainerRef = useRef(null);

  // Handle text translation execution
  const handleTranslate = useCallback((textToTranslate) => {
    const text = typeof textToTranslate === 'string' ? textToTranslate : inputText;
    const tokenized = tokenizeInputText(text);
    setTranslatedData(tokenized);
    setCurrentIndex(0);
    setIsPlaying(false);
  }, [inputText]);

  // Handle Quick preset click
  const handlePresetClick = (preset) => {
    setInputText(preset);
    handleTranslate(preset);
  };

  // Step Next
  const handleNext = useCallback(() => {
    if (translatedData.tokens.length === 0) return;
    setCurrentIndex((prev) => {
      if (prev + 1 < translatedData.tokens.length) {
        return prev + 1;
      }
      if (loop) return 0;
      setIsPlaying(false);
      return prev;
    });
  }, [translatedData.tokens.length, loop]);

  // Step Previous
  const handlePrev = useCallback(() => {
    if (translatedData.tokens.length === 0) return;
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : 0));
  }, [translatedData.tokens.length]);

  // Toggle Play / Pause
  const togglePlay = () => {
    if (translatedData.tokens.length === 0) return;
    if (currentIndex >= translatedData.tokens.length - 1 && !isPlaying) {
      setCurrentIndex(0);
    }
    setIsPlaying(!isPlaying);
  };

  // Reset
  const handleReset = () => {
    setIsPlaying(false);
    setCurrentIndex(0);
  };

  // Auto-play interval timer
  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    const intervalDuration = Math.round(1100 / speed);
    timerRef.current = setInterval(() => {
      setCurrentIndex((prev) => {
        if (prev + 1 < translatedData.tokens.length) {
          return prev + 1;
        } else if (loop) {
          return 0;
        } else {
          setIsPlaying(false);
          return prev;
        }
      });
    }, intervalDuration);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, speed, loop, translatedData.tokens.length]);

  // Scroll active card into view in horizontal strip
  useEffect(() => {
    if (!cardsContainerRef.current) return;
    const activeElem = cardsContainerRef.current.querySelector(`.sign-card[data-index="${currentIndex}"]`);
    if (activeElem) {
      activeElem.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [currentIndex]);

  const activeToken = translatedData.tokens[currentIndex] || null;
  const progressPercent = translatedData.tokens.length > 0
    ? Math.round(((currentIndex + 1) / translatedData.tokens.length) * 100)
    : 0;

  return (
    <section className="text-to-sign-section card glass-panel">
      {/* Header */}
      <div className="section-header">
        <div className="section-title-group">
          <div className="section-icon-badge">
            <span>🔤</span>
          </div>
          <div>
            <h2 className="section-heading">Text → Sign Language</h2>
            <p className="section-subheading">
              Interactive fingerspelling translator with automatic sign animation & timing controls
            </p>
          </div>
        </div>
        <div className="section-tag-badge">
          <span className="tag-dot"></span>
          FINGERSPELLING
        </div>
      </div>

      {/* Mode Clarification Notice */}
      <div className="fingerspelling-notice">
        <span className="notice-icon">💡</span>
        <div className="notice-text">
          <strong>Alphabet & Fingerspelling Mode:</strong> Spells out words letter-by-letter using standard sign language alphabet gestures.
        </div>
      </div>

      {/* Input Workspace */}
      <div className="input-workspace">
        <div className="input-group">
          <label htmlFor="text-input" className="input-label">
            <span>Enter English Text</span>
            <span className="char-count">{inputText.length} chars</span>
          </label>
          <div className="input-row">
            <input
              id="text-input"
              type="text"
              className="styled-text-input"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleTranslate()}
              placeholder="Type a word or sentence (e.g. HELLO WORLD)..."
              maxLength={100}
            />
            <button
              className="btn btn-primary btn-glow"
              onClick={() => handleTranslate()}
            >
              <span>Translate</span>
              <span className="btn-arrow">→</span>
            </button>
            {inputText && (
              <button
                className="btn btn-ghost"
                onClick={() => {
                  setInputText('');
                  setTranslatedData({ tokens: [], rawText: '', validLettersCount: 0, ignoredChars: [] });
                  setCurrentIndex(0);
                  setIsPlaying(false);
                }}
                title="Clear input"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Quick Prompt Chips */}
        <div className="preset-chips-container">
          <span className="presets-label">Quick Prompts:</span>
          <div className="preset-chips-scroll">
            {QUICK_PRESETS.map((preset) => (
              <button
                key={preset}
                className={`preset-chip ${inputText.toUpperCase() === preset ? 'active' : ''}`}
                onClick={() => handlePresetClick(preset)}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        {/* Ignored characters warning if any */}
        {translatedData.ignoredChars?.length > 0 && (
          <div className="ignored-chars-alert">
            <span className="alert-icon">⚠️</span>
            <span>
              Special characters skipped ({translatedData.ignoredChars.join(', ')}). Fingerspelling supports A–Z and spaces.
            </span>
          </div>
        )}
      </div>

      {/* Translation Result Area */}
      {translatedData.tokens.length > 0 ? (
        <div className="translation-studio">
          {/* Main Visual Player Spotlight */}
          <div className="player-stage">
            {/* Spotlight Card */}
            <div className={`spotlight-card ${activeToken?.isSpace ? 'space-card' : ''}`}>
              <div className="spotlight-header">
                <span className="step-counter">
                  Letter {currentIndex + 1} of {translatedData.tokens.length}
                </span>
                <span className="category-pill">{activeToken?.category || 'Sign'}</span>
              </div>

              {/* Main Image Container */}
              <div className="spotlight-image-wrapper">
                {activeToken?.isSpace ? (
                  <div className="space-indicator">
                    <span className="space-symbol">␣</span>
                    <span className="space-title">Word Break / Pause</span>
                    <span className="space-hint">Pause briefly before signing next word</span>
                  </div>
                ) : (
                  <>
                    {!imgErrorMap[activeToken?.char] ? (
                      <img
                        src={activeToken?.image}
                        alt={`Sign for letter ${activeToken?.char}`}
                        className="spotlight-image"
                        onError={() =>
                          setImgErrorMap((prev) => ({ ...prev, [activeToken?.char]: true }))
                        }
                      />
                    ) : (
                      <div className="image-fallback">
                        <span className="fallback-char">{activeToken?.char}</span>
                        <span className="fallback-text">Sign gesture for {activeToken?.char}</span>
                      </div>
                    )}
                    <div className="spotlight-scanline"></div>
                  </>
                )}

                {/* Big Letter Watermark Badge */}
                <div className="letter-watermark">
                  {activeToken?.char}
                </div>
              </div>

              {/* Mnemonic / Hint info */}
              <div className="spotlight-footer">
                <div className="letter-title">
                  <span className="big-char">{activeToken?.char}</span>
                  <span className="char-name">{activeToken?.name}</span>
                </div>
                <p className="gesture-hint">{activeToken?.hint}</p>
              </div>
            </div>

            {/* Interactive Player Controls */}
            <div className="player-controls-panel">
              {/* Progress Bar */}
              <div className="progress-bar-wrapper">
                <div className="progress-info">
                  <span className="progress-label">Animation Progress</span>
                  <span className="progress-percentage">{progressPercent}%</span>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${progressPercent}%` }}
                  ></div>
                </div>
              </div>

              {/* Control Buttons */}
              <div className="controls-row">
                <button
                  className="control-btn btn-secondary"
                  onClick={handlePrev}
                  disabled={currentIndex === 0}
                  title="Previous letter (◀)"
                >
                  ◀ Prev
                </button>

                <button
                  className={`control-btn play-btn ${isPlaying ? 'btn-danger' : 'btn-primary'}`}
                  onClick={togglePlay}
                  title={isPlaying ? 'Pause Animation' : 'Play Animation'}
                >
                  {isPlaying ? '⏸ Pause' : '▶ Play Sequence'}
                </button>

                <button
                  className="control-btn btn-secondary"
                  onClick={handleNext}
                  disabled={!loop && currentIndex === translatedData.tokens.length - 1}
                  title="Next letter (▶)"
                >
                  Next ▶
                </button>

                <button
                  className="control-btn btn-ghost"
                  onClick={handleReset}
                  title="Reset to beginning"
                >
                  🔄 Reset
                </button>
              </div>

              {/* Timing & Loop Settings */}
              <div className="settings-row">
                <div className="speed-selector">
                  <span className="setting-label">Speed:</span>
                  <div className="speed-buttons-group">
                    {[0.5, 1.0, 1.5, 2.0].map((s) => (
                      <button
                        key={s}
                        className={`speed-pill ${speed === s ? 'active' : ''}`}
                        onClick={() => setSpeed(s)}
                      >
                        {s}x
                      </button>
                    ))}
                  </div>
                </div>

                <div className="loop-toggle-wrapper">
                  <label className="loop-label">
                    <input
                      type="checkbox"
                      checked={loop}
                      onChange={(e) => setLoop(e.target.checked)}
                      className="styled-checkbox"
                    />
                    <span>Auto Loop</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Horizontal Sign Sequence Cards Strip */}
          <div className="sequence-strip-wrapper">
            <div className="sequence-header">
              <span className="sequence-title">Full Fingerspelling Strip</span>
              <span className="sequence-hint">Click any letter card to jump</span>
            </div>

            <div className="sequence-cards-scroll" ref={cardsContainerRef}>
              {translatedData.tokens.map((token, index) => {
                const isActive = index === currentIndex;
                const isPassed = index < currentIndex;

                return (
                  <div
                    key={token.id}
                    data-index={index}
                    className={`sign-card ${isActive ? 'active-card' : ''} ${
                      isPassed ? 'passed-card' : ''
                    } ${token.isSpace ? 'space-card' : ''}`}
                    onClick={() => {
                      setCurrentIndex(index);
                      setIsPlaying(false);
                    }}
                  >
                    <div className="card-top-badge">
                      <span className="card-index">#{index + 1}</span>
                      <span className="card-letter">{token.char}</span>
                    </div>

                    <div className="card-thumb-wrapper">
                      {token.isSpace ? (
                        <div className="space-thumb">
                          <span>␣</span>
                        </div>
                      ) : (
                        <img
                          src={token.image}
                          alt={`Letter ${token.char}`}
                          className="card-thumb"
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      )}
                    </div>

                    <div className="card-caption">
                      {token.isSpace ? 'SPACE' : token.name.replace('Letter ', '')}
                    </div>

                    {isActive && <div className="card-active-glow"></div>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="empty-translation-state">
          <div className="empty-icon">🔤</div>
          <h3>Ready to Translate</h3>
          <p>Type any English words above or click a quick prompt to see interactive fingerspelling signs.</p>
        </div>
      )}
    </section>
  );
}
