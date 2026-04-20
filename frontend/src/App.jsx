import React, { useRef, useState, useEffect, useCallback } from 'react';
import Webcam from 'react-webcam';
import './styles.css';

export default function App() {
  const webcamRef = useRef(null);

  // Core state
  const [gestureText, setGestureText] = useState("");
  const [voiceText, setVoiceText] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);
  const [listening, setListening] = useState(false);
  const [confidence, setConfidence] = useState(0);
  const [history, setHistory] = useState([]);
  const [lastPrediction, setLastPrediction] = useState("");
  const [targetLanguage, setTargetLanguage] = useState("hi"); // Default: Hindi
  const [translatedText, setTranslatedText] = useState("");
  const [isTranslatingText, setIsTranslatingText] = useState(false);

  const indianLanguages = [
    { code: 'hi', name: 'Hindi' },
    { code: 'mr', name: 'Marathi' },
    { code: 'gu', name: 'Gujarati' },
    { code: 'ta', name: 'Tamil' },
    { code: 'te', name: 'Telugu' },
    { code: 'bn', name: 'Bengali' },
    { code: 'kn', name: 'Kannada' },
    { code: 'ml', name: 'Malayalam' },
    { code: 'pa', name: 'Punjabi' }
  ];

  // ---------- Text-to-Speech (Browser Native) ----------
  const speakText = (text, lang = "en-US") => {
    if (!text) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.9;
    utterance.pitch = 1.1;
    window.speechSynthesis.speak(utterance);
  };

  // ---------- Translation Logic ----------
  const translateGestureText = useCallback(async () => {
    if (!gestureText) {
      setTranslatedText("");
      return;
    }
    setIsTranslatingText(true);
    try {
      const response = await fetch(`http://localhost:8000/translate?text=${encodeURIComponent(gestureText)}&target_lang=${targetLanguage}`);
      const data = await response.json();
      if (data.translated) {
        setTranslatedText(data.translated);
      }
    } catch (error) {
      console.error("Translation error:", error);
    } finally {
      setIsTranslatingText(false);
    }
  }, [gestureText, targetLanguage]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      translateGestureText();
    }, 500); // Debounce to avoid too many API calls

    return () => clearTimeout(delayDebounceFn);
  }, [gestureText, targetLanguage, translateGestureText]);

  // ---------- Voice-to-Text (Web Speech API) ----------
  const toggleListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech recognition not supported in this browser. Try Chrome!');
      return;
    }

    if (listening) {
      setListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.start();
    setListening(true);

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setVoiceText(transcript);
      setListening(false);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
  };

  // ---------- Capture Frame & Send to Backend ----------
  const captureAndPredict = useCallback(async () => {
    if (!webcamRef.current || !isTranslating) return;

    const imageSrc = webcamRef.current.getScreenshot();
    if (!imageSrc) return;

    try {
      const res = await fetch(imageSrc);
      const blob = await res.blob();

      const formData = new FormData();
      formData.append("file", blob, "frame.jpg");

      const response = await fetch("http://localhost:8000/predict", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();

      if (data.prediction) {
        // High-confidence prediction received
        setLastPrediction(data.prediction);
        setConfidence(Math.round(data.confidence * 100));
        setGestureText((prev) => prev + data.prediction);

        // Add to history
        setHistory((prev) => [
          {
            char: data.prediction,
            confidence: Math.round(data.confidence * 100),
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          },
          ...prev,
        ].slice(0, 20));
      } else {
        // No hand or low confidence — update bar but don't append to text
        setLastPrediction(data.message === "No hand detected" ? "" : "~");
        setConfidence(Math.round((data.confidence || 0) * 100));
      }
    } catch (error) {
      console.error("Backend error:", error);
    }
  }, [isTranslating]);

  // Polling loop
  useEffect(() => {
    if (!isTranslating) return;
    const timer = setInterval(captureAndPredict, 1000);
    return () => clearInterval(timer);
  }, [isTranslating, captureAndPredict]);

  // ---------- Render ----------
  return (
    <div className="app-container">
      {/* ===== HEADER ===== */}
      <header className="header">
        <div className="logo">
          <div className="logo-icon">🤟</div>
          <h1>Signify.AI</h1>
        </div>
        <div className="status-badge">
          <span className="status-dot"></span>
          {isTranslating ? "TRANSLATING" : "READY"}
        </div>
      </header>

      {/* ===== MAIN LAYOUT ===== */}
      <main className="main-grid">

        {/* ----- LEFT: Gesture → Text → Speech ----- */}
        <section className="card">
          <h2>
            <span className="emoji">✋</span>
            Gesture Recognition
            <span className="section-tag tag-pink">LIVE</span>
          </h2>

          {/* Webcam */}
          <div className={`webcam-container ${isTranslating ? 'active' : ''}`}>
            <Webcam
              ref={webcamRef}
              screenshotFormat="image/jpeg"
              className="webcam"
              mirrored
            />

            {/* Overlay */}
            <div className="webcam-overlay">
              <div className="corner-bracket corner-tl"></div>
              <div className="corner-bracket corner-tr"></div>
              <div className="corner-bracket corner-bl"></div>
              <div className="corner-bracket corner-br"></div>
              {isTranslating && <div className="scan-line"></div>}
            </div>

            {/* Live badge */}
            {isTranslating && (
              <div className="webcam-badge">
                <span className="rec-dot"></span>
                REC • {lastPrediction || "—"}
              </div>
            )}

            {/* Confidence bar */}
            <div className="confidence-bar-wrapper">
              <div className="confidence-label">
                <span>Confidence</span>
                <span>{confidence}%</span>
              </div>
              <div className="confidence-bar">
                <div className="confidence-fill" style={{ width: `${confidence}%` }}></div>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="controls">
            <button
              className={`btn ${isTranslating ? 'btn-danger' : 'btn-primary'}`}
              onClick={() => setIsTranslating(!isTranslating)}
            >
              {isTranslating ? "⏹ Stop" : "▶ Translate"}
            </button>
            <button className="btn btn-ghost" onClick={() => setGestureText("")}>✕ Clear</button>
            <div className="language-selector">
              <select 
                title="Select Language"
                value={targetLanguage} 
                onChange={(e) => setTargetLanguage(e.target.value)}
                className="lang-select"
              >
                {indianLanguages.map(lang => (
                  <option key={lang.code} value={lang.code}>{lang.name}</option>
                ))}
              </select>
            </div>
            <button className="btn btn-success" onClick={() => speakText(translatedText || gestureText, targetLanguage === 'hi' ? 'hi-IN' : 'en-US')}>🔊 Speak</button>
          </div>

          {/* Output */}
          <div className="output-box-container">
            <div className="output-box">
              <p className="output-label">English (Source)</p>
              <h3 className={`output-text ${!gestureText ? 'waiting' : ''}`}>
                {gestureText || "Show a hand gesture to begin..."}
                {gestureText && <span className="cursor"></span>}
              </h3>
            </div>
            
            <div className="output-box translation-box">
              <p className="output-label">Translated ({indianLanguages.find(l => l.code === targetLanguage)?.name})</p>
              <h3 className={`output-text translated ${!translatedText ? 'waiting' : ''}`}>
                {isTranslatingText ? "Translating..." : (translatedText || "Translation will appear here...")}
              </h3>
            </div>
          </div>
        </section>

        {/* ----- RIGHT: Voice → Text → Animation ----- */}
        <section className="card voice-section">
          <h2>
            <span className="emoji">🎙️</span>
            Voice to Sign
            <span className="section-tag tag-green">STT</span>
          </h2>

          <p>Tap the mic and speak naturally.<br/>Your words will be translated to sign language.</p>

          {/* Mic Button */}
          <button
            className={`mic-btn ${listening ? 'recording' : ''}`}
            onClick={toggleListening}
          >
            {listening ? "🔴" : "🎤"}
          </button>

          {/* Voice output */}
          <div className="output-box">
            <p className="output-label">Recognized Speech</p>
            <h3 className={`output-text ${!voiceText ? 'waiting' : ''}`}>
              {voiceText || "Waiting for voice input..."}
            </h3>
          </div>

          {/* Avatar animation placeholder */}
          <div className="avatar-display">
            <span className="avatar-icon">🧏</span>
            <p>
              {voiceText
                ? `Signing: "${voiceText}"`
                : "Sign animation will appear here"
              }
            </p>
          </div>
        </section>

        {/* ----- BOTTOM: Gesture History ----- */}
        <section className="card history-section">
          <h2>
            <span className="emoji">📋</span>
            Recognition History
            <span className="section-tag tag-blue">LOG</span>
          </h2>

          {history.length > 0 ? (
            <div className="history-list">
              {history.map((item, index) => (
                <div key={index} className="history-item">
                  <div className="history-char">{item.char}</div>
                  <div className="history-time">{item.time}</div>
                  <div className="history-confidence">{item.confidence}% match</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-history">
              No gestures recognized yet. Start translating to see history here ✨
            </div>
          )}
        </section>
      </main>

      <footer className="footer">
        Built with 💖 using MediaPipe + TensorFlow • Signify.AI © 2026
      </footer>
    </div>
  );
}
