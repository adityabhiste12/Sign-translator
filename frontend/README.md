# Sign Language Translator (ISL to Text & Voice)

A real-time Indian Sign Language (ISL) translator using MediaPipe, TensorFlow, and text-to-speech. Detects ISL gestures via webcam and converts them to spoken language.

## Features
- Real-time ISL gesture recognition
- Text and voice output
- Built for future mobile (Android) deployment

## How to Use
1. Place your ISL alphabet images in `data/` folder.
2. Train the model using `train_model.py`.
3. Run `src/app.py` to use webcam, detect gesture, and hear output.

## Tech Stack
- Python, OpenCV, TensorFlow, MediaPipe, TTS

## Future Plans
- Mobile version (TFLite)
- Multilingual sign support
- User-defined gesture training
