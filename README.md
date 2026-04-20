# Signify.AI - Real-Time Sign Language Translator 🤟

Signify.AI is a premium, AI-powered communication tool designed to bridge the gap between sign language users and the world. It uses computer vision to translate hand gestures into English and subsequently into various Indian languages.

![Signify.AI Demo](https://img.shields.io/badge/Status-Live-brightgreen)
![Tech Stack](https://img.shields.io/badge/Tech-React%20%7C%20FastAPI%20%7C%20TensorFlow-blue)

## ✨ Features

- **Real-Time Gesture Recognition**: Uses MediaPipe and TensorFlow to translate hand signs into text instantly.
- **Indian Language Translation**: Support for **Hindi, Marathi, Gujarati, Tamil, Telugu, Bengali, Kannada, Malayalam, and Punjabi**.
- **Dual-Way Communication**: 
  - **Sign to Text/Speech**: Translate gestures into spoken words.
  - **Voice to Sign**: (Experimental) Visualize spoken words in sign language formats.
- **Premium UI**: Modern dark-mode interface with glassmorphic design and real-time confidence metrics.
- **Intelligent Text-to-Speech**: Speaks the translated text in the native accent of the selected language.

## 🛠️ Technology Stack

- **Frontend**: React.js, CSS3 (Glassmorphism), Web Speech API.
- **Backend**: FastAPI (Python), Uvicorn.
- **AI/ML**: TensorFlow, Keras, MediaPipe.
- **Translation**: Deep Translator API.

## 🚀 Getting Started

### Prerequisites
- Python 3.8+
- Node.js & npm

### 1. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows use: venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## 📂 Project Structure
- `/backend`: FastAPI server, AI model, and translation logic.
- `/frontend`: React application and modern UI components.
- `/model`: Trained TensorFlow models and labels.

## 📝 Future Scope
- Integration of 3D Avatars for smooth sign animations.
- Support for more regional dialects.
- Mobile application for on-the-go translation.

## 🤝 Contributing
Contributions are welcome! Feel free to open an issue or submit a pull request.

---
Built with 💖 for accessibility.
