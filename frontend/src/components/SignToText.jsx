import React, { useRef, useState, useEffect, useCallback } from 'react';
import Webcam from 'react-webcam';

export default function SignToText() {
  const webcamRef = useRef(null);

  // Core Translation States
  const [gestureText, setGestureText] = useState('');
  const [voiceText, setVoiceText] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [listening, setListening] = useState(false);
  const [confidence, setConfidence] = useState(0);
  const [history, setHistory] = useState([]);
  const [lastPrediction, setLastPrediction] = useState('');
  const [targetLanguage, setTargetLanguage] = useState('hi'); // Default: Hindi
  const [translatedText, setTranslatedText] = useState('');
  const [isTranslatingText, setIsTranslatingText] = useState(false);
  const [hudMessage, setHudMessage] = useState('Standby');
  const [ttsSpeaking, setTtsSpeaking] = useState(false);

  const indianLanguages = [
    { code: 'hi', name: 'Hindi (हिंदी)', voiceLang: 'hi-IN' },
    { code: 'mr', name: 'Marathi (मराठी)', voiceLang: 'mr-IN' },
    { code: 'gu', name: 'Gujarati (ગુજરાતી)', voiceLang: 'gu-IN' },
    { code: 'ta', name: 'Tamil (தமிழ்)', voiceLang: 'ta-IN' },
    { code: 'te', name: 'Telugu (తెలుగు)', voiceLang: 'te-IN' },
    { code: 'bn', name: 'Bengali (বাংলা)', voiceLang: 'bn-IN' },
    { code: 'kn', name: 'Kannada (ಕನ್ನಡ)', voiceLang: 'kn-IN' },
    { code: 'ml', name: 'Malayalam (മലയാളം)', voiceLang: 'ml-IN' },
    { code: 'pa', name: 'Punjabi (ਪੰਜਾਬੀ)', voiceLang: 'pa-IN' }
  ];

  // ---------- Text-to-Speech (Browser Native) ----------
  const speakText = (text, lang = 'en-US') => {
    if (!text || !window.speechSynthesis) return;
    window.speechSynthesis.cancel(); // Stop ongoing speech

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.95;
    utterance.pitch = 1.05;

    utterance.onstart = () => setTtsSpeaking(true);
    utterance.onend = () => setTtsSpeaking(false);
    utterance.onerror = () => setTtsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  // ---------- Multi-Language Translation ----------
  const translateGestureText = useCallback(async () => {
    if (!gestureText.trim()) {
      setTranslatedText('');
      return;
    }
    setIsTranslatingText(true);
    try {
      const response = await fetch(
        `http://localhost:8000/translate?text=${encodeURIComponent(
          gestureText
        )}&target_lang=${targetLanguage}`
      );
      const data = await response.json();
      if (data.translated) {
        setTranslatedText(data.translated);
      }
    } catch (error) {
      console.warn('Backend translation offline or error:', error);
    } finally {
      setIsTranslatingText(false);
    }
  }, [gestureText, targetLanguage]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      translateGestureText();
    }, 450);

    return () => clearTimeout(delayDebounceFn);
  }, [gestureText, targetLanguage, translateGestureText]);

  // ---------- Voice-to-Text (Web Speech API) ----------
  const toggleListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech recognition not supported in this browser. Please try Google Chrome.');
      return;
    }

    if (listening) {
      setListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setVoiceText(transcript);
      setGestureText((prev) => (prev ? `${prev} ${transcript}` : transcript));
      setListening(false);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);

    recognition.start();
  };

  // ---------- Capture Frame & Send to Python Backend ----------
  const captureAndPredict = useCallback(async () => {
    if (!webcamRef.current || !isTranslating) return;

    const imageSrc = webcamRef.current.getScreenshot();
    if (!imageSrc) return;

    try {
      const res = await fetch(imageSrc);
      const blob = await res.blob();

      const formData = new FormData();
      formData.append('file', blob, 'frame.jpg');

      const response = await fetch('http://localhost:8000/predict', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();

      if (data.prediction) {
        // High-confidence sign recognized
        setLastPrediction(data.prediction);
        const confPercent = Math.round(data.confidence * 100);
        setConfidence(confPercent);
        setHudMessage(`Recognized: "${data.prediction}" (${confPercent}%)`);

        // Handle space or letters
        if (data.prediction === 'space') {
          setGestureText((prev) => (prev.endsWith(' ') ? prev : prev + ' '));
        } else if (data.prediction === 'del') {
          setGestureText((prev) => prev.slice(0, -1));
        } else if (data.prediction !== 'nothing') {
          setGestureText((prev) => prev + data.prediction);
        }

        // Add to recognition history log
        setHistory((prev) => [
          {
            char: data.prediction,
            confidence: confPercent,
            time: new Date().toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit'
            }),
          },
          ...prev,
        ].slice(0, 25));
      } else {
        // No hand or below confidence threshold
        if (data.message === 'No hand detected') {
          setLastPrediction('');
          setHudMessage('Waiting for hand gesture...');
          setConfidence(0);
        } else {
          setLastPrediction('~');
          setHudMessage('Stabilizing gesture...');
          setConfidence(Math.round((data.confidence || 0) * 100));
        }
      }
    } catch (error) {
      setHudMessage('Backend connection issue (:8000)');
    }
  }, [isTranslating]);

  // Polling loop when translating is active
  useEffect(() => {
    if (!isTranslating) return;
    const timer = setInterval(captureAndPredict, 900);
    return () => clearInterval(timer);
  }, [isTranslating, captureAndPredict]);

  const selectedLangObj = indianLanguages.find((l) => l.code === targetLanguage) || indianLanguages[0];

  return (
    <section className="sign-to-text-section card glass-panel">
      {/* Header */}
      <div className="section-header">
        <div className="section-title-group">
          <div className="section-icon-badge badge-purple">
            <span>✋</span>
          </div>
          <div>
            <h2 className="section-heading">Sign → Text & Speech</h2>
            <p className="section-subheading">
              Real-time MediaPipe hand tracking & deep learning sign language recognition
            </p>
          </div>
        </div>
        <div className="section-tag-badge tag-live">
          <span className={`tag-dot ${isTranslating ? 'tag-dot-pulse' : ''}`}></span>
          {isTranslating ? 'LIVE INFERENCE' : 'STANDBY'}
        </div>
      </div>

      {/* Main Grid: Left Camera & HUD, Right Output & Speech */}
      <div className="sign-studio-grid">
        {/* Left Column: Camera Feed with Futuristic HUD */}
        <div className="camera-workspace">
          <div className={`webcam-hud-wrapper ${isTranslating ? 'hud-active' : ''}`}>
            <Webcam
              ref={webcamRef}
              screenshotFormat="image/jpeg"
              className="webcam-video"
              mirrored
            />

            {/* Futuristic HUD Overlays */}
            <div className="hud-overlay-frame" aria-hidden="true">
              <div className="hud-corner hud-tl"></div>
              <div className="hud-corner hud-tr"></div>
              <div className="hud-corner hud-bl"></div>
              <div className="hud-corner hud-br"></div>

              {/* Center Target Reticle */}
              <div className="hud-reticle">
                <div className="reticle-ring"></div>
                <div className="reticle-crosshair"></div>
              </div>

              {/* Scanning Laser Line */}
              {isTranslating && <div className="hud-scan-laser"></div>}

              {/* HUD Status Bar */}
              <div className="hud-status-strip">
                <span className="hud-status-indicator"></span>
                <span className="hud-status-text">{isTranslating ? hudMessage : 'Camera Ready'}</span>
              </div>

              {/* Live Prediction Watermark */}
              {isTranslating && lastPrediction && (
                <div className="hud-prediction-badge">
                  <span className="rec-pulsing-dot"></span>
                  <span className="pred-label">SIGN:</span>
                  <span className="pred-char">{lastPrediction}</span>
                </div>
              )}
            </div>

            {/* Confidence HUD Gauge */}
            <div className="hud-confidence-gauge">
              <div className="gauge-header">
                <span className="gauge-label">Neural Confidence</span>
                <span className="gauge-val">{confidence}%</span>
              </div>
              <div className="gauge-track">
                <div
                  className={`gauge-fill ${
                    confidence > 75 ? 'high' : confidence > 50 ? 'medium' : 'low'
                  }`}
                  style={{ width: `${confidence}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Action Controls */}
          <div className="camera-controls-bar">
            <button
              className={`btn ${isTranslating ? 'btn-danger' : 'btn-primary btn-glow'}`}
              onClick={() => setIsTranslating(!isTranslating)}
            >
              <span className="btn-icon">{isTranslating ? '⏹' : '▶'}</span>
              <span>{isTranslating ? 'Stop Recognition' : 'Start Translation'}</span>
            </button>

            <button
              className="btn btn-secondary"
              onClick={() => setGestureText((prev) => prev + ' ')}
              title="Add a space break"
            >
              ␣ Space
            </button>

            <button
              className="btn btn-secondary"
              onClick={() => setGestureText((prev) => prev.slice(0, -1))}
              disabled={!gestureText}
              title="Backspace"
            >
              ⌫ Delete
            </button>

            <button
              className="btn btn-ghost"
              onClick={() => {
                setGestureText('');
                setTranslatedText('');
                setConfidence(0);
                setLastPrediction('');
              }}
              title="Clear all text"
            >
              ✕ Clear
            </button>
          </div>
        </div>

        {/* Right Column: Output, Translation, Voice & Speech */}
        <div className="outputs-workspace">
          {/* Recognized Text Box */}
          <div className="output-card glass-panel">
            <div className="output-card-header">
              <div className="card-label-group">
                <span className="output-lang-badge">English (Source)</span>
                <span className="source-label">Recognized Gestures</span>
              </div>
              <button
                className="mini-speak-btn"
                onClick={() => speakText(gestureText, 'en-US')}
                disabled={!gestureText}
                title="Speak English text"
              >
                {ttsSpeaking ? '🔊 Speaking...' : '🔊 Speak'}
              </button>
            </div>
            <div className="output-display-area">
              <p className={`output-content ${!gestureText ? 'placeholder' : ''}`}>
                {gestureText || 'Perform gestures in front of the camera to translate...'}
                {isTranslating && <span className="blinking-cursor"></span>}
              </p>
            </div>
          </div>

          {/* Multi-Language Indian Translation Box */}
          <div className="output-card glass-panel translated-card">
            <div className="output-card-header">
              <div className="language-dropdown-wrapper">
                <label htmlFor="lang-select" className="lang-label">
                  Translate to:
                </label>
                <select
                  id="lang-select"
                  className="styled-select"
                  value={targetLanguage}
                  onChange={(e) => setTargetLanguage(e.target.value)}
                >
                  {indianLanguages.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                className="mini-speak-btn btn-cyan"
                onClick={() => speakText(translatedText || gestureText, selectedLangObj.voiceLang)}
                disabled={!translatedText && !gestureText}
                title={`Speak in ${selectedLangObj.name}`}
              >
                🔊 Speak {selectedLangObj.name.split(' ')[0]}
              </button>
            </div>

            <div className="output-display-area">
              <p className={`output-content translated ${!translatedText ? 'placeholder' : ''}`}>
                {isTranslatingText
                  ? 'Translating with Indian Language Engine...'
                  : translatedText || 'Translation will appear here in real-time...'}
              </p>
            </div>
          </div>

          {/* Voice Input Integration */}
          <div className="voice-input-card glass-panel">
            <div className="voice-card-content">
              <button
                className={`mic-record-btn ${listening ? 'is-recording' : ''}`}
                onClick={toggleListening}
                title={listening ? 'Stop listening' : 'Speak into microphone'}
              >
                <span className="mic-icon">{listening ? '🔴' : '🎤'}</span>
                {listening && <span className="mic-ring-pulse"></span>}
              </button>
              <div className="voice-text-group">
                <span className="voice-title">
                  {listening ? 'Listening to speech...' : 'Voice Assistant Input'}
                </span>
                <span className="voice-caption">
                  {voiceText ? `Recognized: "${voiceText}"` : 'Tap mic to speak words into the translator'}
                </span>
              </div>
            </div>
          </div>

          {/* Recognition History Log */}
          <div className="history-drawer glass-panel">
            <div className="history-drawer-header">
              <span className="history-title">Recognition Feed</span>
              <span className="history-count">{history.length} items</span>
            </div>
            {history.length > 0 ? (
              <div className="history-pills-scroll">
                {history.map((item, idx) => (
                  <div key={idx} className="history-pill">
                    <span className="pill-letter">{item.char}</span>
                    <span className="pill-conf">{item.confidence}%</span>
                    <span className="pill-time">{item.time}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="history-empty">No gestures detected yet. Start translating to log signs.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
