# Signify.AI — AI-Powered Two-Way Sign Language Translation 🤟

[![Status](https://img.shields.io/badge/Status-Portfolio--Ready-brightgreen?style=for-the-badge)](https://github.com/adityabhiste12/Sign-translator)
[![React](https://img.shields.io/badge/React-18.2.0-61DAFB?style=for-the-badge&logo=react)](https://reactjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-009688?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![TensorFlow](https://img.shields.io/badge/TensorFlow-2.x-FF6F00?style=for-the-badge&logo=tensorflow)](https://tensorflow.org/)
[![MediaPipe](https://img.shields.io/badge/MediaPipe-Hands-007ACC?style=for-the-badge)](https://developers.google.com/mediapipe)
[![Three.js](https://img.shields.io/badge/Three.js-3D_Visuals-black?style=for-the-badge&logo=three.js)](https://threejs.org/)

**Signify.AI** is a modern, portfolio-grade two-way sign language translation system designed to bridge communication between the Deaf community and the hearing world. Inspired by modern obsidian & neon AI product aesthetics, Signify.AI features real-time computer vision recognition (**Sign → Text**) and an interactive alphabet/fingerspelling animation studio (**Text → Sign**).

---

## ✨ Key Features

### 1. 🔤 Text → Sign (Fingerspelling Studio)
- **Alphabet / Fingerspelling Translation**: Translates any English text into sequential fingerspelling sign language.
- **Interactive Player Controls**:
  - ▶ **Play / ⏸ Pause**: Automatic sign-by-sign animation loop.
  - ◀ **Previous / ▶ Next**: Manual step-by-step gesture navigation.
  - ⚡ **Variable Playback Speed**: `0.5x` (slow practice), `1.0x` (normal), `1.5x` (fast), `2.0x` (turbo).
  - 🔄 **Replay & Reset**: Return to the beginning with one click.
  - 🔁 **Auto-Loop Toggle**: Continuous practice mode.
- **Visual Progress & Highlighting**:
  - Focused **Spotlight Card** showcasing high-res sign images, mnemonics, and category tags (Vowels / Consonants).
  - Interactive **Sign Sequence Strip** with active card spotlighting and click-to-jump navigation.
  - Progress percentage & step tracker.
- **Robust Text Normalization**: Case-insensitive (converts lowercase to uppercase), handles multi-word spaces, and gracefully ignores unsupported symbols with user alerts.
- **Quick Prompts**: One-click chips for common phrases (`HELLO`, `THANK YOU`, `SIGNIFY AI`, `WELCOME`, `GOOD MORNING`, `PEACE`, `HOW ARE YOU`).

### 2. ✋ Sign → Text (Live AI Camera Studio)
- **Real-Time Landmark Extraction**: Powered by Google **MediaPipe Hands** detecting 21 3D hand keypoints normalized relative to the wrist for distance and orientation invariance.
- **Deep Learning Classification**: TensorFlow / Keras deep neural network model trained on 29 sign classes (`A–Z`, `space`, `del`, `nothing`).
- **Cyberpunk / AI HUD Overlay**:
  - Live animated scanning laser and corner brackets.
  - Center target reticle.
  - Dynamic neural confidence gauge with color-coded safety thresholds.
  - Recording watermark and live sign badge.
- **Multi-Lingual Translation**: Real-time translation of recognized English text into **9 Indian Languages**:
  - *Hindi (हिंदी), Marathi (मराठी), Gujarati (ગુજરાતી), Tamil (தமிழ்), Telugu (తెలుగు), Bengali (বাংলা), Kannada (ಕನ್ನಡ), Malayalam (മലയാളം), Punjabi (ਪੰਜਾਬੀ)*.
- **Text-to-Speech (TTS)**: Instant native voice synthesis in English and regional Indian language accents.
- **Voice-to-Text (STT)**: Built-in Web Speech API mic assistant allowing voice input into the translator.
- **Recognition Feed & History**: Live chronological feed of detected signs with timestamp and accuracy metrics.

### 3. 🌐 Visual A–Z Sign Dictionary Chart
- Interactive modal reference chart displaying all 26 alphabet signs.
- Instant search filter by letter or gesture mnemonic hint.
- Category pills (All, Vowels, Consonants).

### 4. 🎨 Portfolio-Grade 3D UI Aesthetics
- Inspired by `buildwithadityabhiste.vercel.app`.
- **Three.js 3D Hero Visualization**: Interactive particle hand constellation responding smoothly to mouse parallax with graceful WebGL fallback.
- Deep obsidian palette (`#030303`, `#07070d`) with neon purple (`#aa3bff`) & neon cyan (`#00f0ff`) glows.
- Glassmorphic translucent cards with 1px border highlights.
- Typography: `Outfit`, `Space Grotesk`, and `JetBrains Mono`.
- Three responsive view modes: `Dual Studio`, `Text → Sign`, and `Sign → Text`.

---

## 🏛️ System Architecture

```
                                    ┌────────────────────────────────────────────────┐
                                    │               Signify.AI Frontend              │
                                    │          (React 18 + Three.js 3D)              │
                                    └───────┬────────────────────────┬───────────────┘
                                            │                        │
                    1. POST /predict (Webcam Frame)     2. GET /translate (Target Lang)
                                            │                        │
                                            ▼                        ▼
┌────────────────────────────────────────────────────────────────────────────────────┐
│                             FastAPI Python Backend (:8000)                         │
│                                                                                    │
│   ┌────────────────────────┐   ┌────────────────────────┐   ┌──────────────────┐   │
│   │   MediaPipe Hands      │   │   TensorFlow / Keras   │   │  Deep Translator │   │
│   │ 21 Normalized 3D Pts   │──▶│  Custom Sign Model.h5  │   │ Indian Languages │   │
│   │  (Distance Invariance) │   │     (29 Classes)       │   │  (9 Languages)   │   │
│   └────────────────────────┘   └────────────────────────┘   └──────────────────┘   │
└────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Start Guide

### Prerequisites
- Python 3.8+
- Node.js 16+ & npm

### 1. Backend Setup
```bash
# Navigate to backend directory
cd backend

# Create and activate virtual environment
python -m venv venv
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt

# Start FastAPI server
python app.py
# Server runs at http://localhost:8000
```

### 2. Frontend Setup
```bash
# In a separate terminal, navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start React development server
npm start
# App opens automatically at http://localhost:3000
```

### 3. Extracting / Syncing Dataset Signs (Optional)
If you add or update dataset images in `backend/data/raw_images/`:
```bash
cd frontend
node scripts/extract_representative_signs.js
```

---

## 📁 Repository Structure

```
sign_translator/
├── backend/
│   ├── app.py                      # FastAPI server routes (/predict, /translate, /health)
│   ├── extract_landmarks.py        # MediaPipe landmark extraction pipeline
│   ├── train_model.py              # TensorFlow/Keras training script
│   ├── hand_tracking.py            # Real-time OpenCV hand tracking utility
│   ├── requirements.txt            # Python backend dependencies
│   ├── data/
│   │   ├── labels.txt              # Dataset class mappings
│   │   └── raw_images/             # Raw dataset folders (A-Z, space, del, nothing)
│   └── model/
│       ├── sign_model.h5           # Trained deep learning Keras model
│       └── labels.json             # Model class JSON labels
│
├── frontend/
│   ├── public/
│   │   ├── index.html              # HTML shell & Google Fonts
│   │   └── signs/                  # Extracted representative fingerspelling sign images (A-Z, SPACE)
│   ├── scripts/
│   │   └── extract_representative_signs.js  # Node script to sync representative dataset images
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx          # Header with mode switcher & backend health status
│   │   │   ├── Hero3D.jsx          # Three.js 3D particle constellation hero canvas
│   │   │   ├── TextToSign.jsx      # Fingerspelling studio with player & sequence strip
│   │   │   ├── SignToText.jsx      # Live webcam studio with cyberpunk HUD, STT & TTS
│   │   │   ├── SignDictionaryModal.jsx # A-Z visual sign reference chart
│   │   │   └── Footer.jsx          # Portfolio links and tech metadata
│   │   ├── utils/
│   │   │   └── signMapping.js      # Dictionary, tokenizer & quick prompt definitions
│   │   ├── App.jsx                 # Main application layout
│   │   ├── styles.css              # Obsidian & neon glassmorphism CSS design system
│   │   └── index.js                # React DOM entry point
│   └── package.json                # Frontend dependencies and scripts
└── README.md
```

---

## 🤝 Contributing & License

Built with 💖 for accessibility and human connection.
Created by [Aditya Bhiste](https://buildwithadityabhiste.vercel.app/).
