from fastapi import FastAPI, UploadFile, File, Query
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import cv2
import numpy as np
from tensorflow.keras.models import load_model
import mediapipe as mp
import json
import os
from deep_translator import GoogleTranslator

app = FastAPI(title="Signify.AI Backend", version="1.1.0")

# ─── CORS ───────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],          # Lock this to your Vercel domain in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── MEDIAPIPE (initialized once at startup, not per-request) ────────────────
mp_hands = mp.solutions.hands
hands = mp_hands.Hands(
    static_image_mode=True,
    max_num_hands=1,
    min_detection_confidence=0.5
)

# ─── LOAD MODEL + LABELS ────────────────────────────────────────────────────
model = None
LABELS = {}

model_path  = 'model/sign_model.h5'
labels_path = 'model/labels.json'

if os.path.exists(model_path):
    model = load_model(model_path)
    print(f"✅ Model loaded from {model_path}")
else:
    print("⚠️  Warning: model/sign_model.h5 not found. Run train_model.py first.")

if os.path.exists(labels_path):
    with open(labels_path) as f:
        raw = json.load(f)
        # JSON keys are always strings; convert back to int keys
        LABELS = {int(k): v for k, v in raw.items()}
    print(f"✅ Labels loaded: {list(LABELS.values())}")
else:
    # Fallback: hardcode A–Z if labels.json doesn't exist yet
    LABELS = {i: chr(65 + i) for i in range(26)}
    print("⚠️  Warning: model/labels.json not found. Using default A–Z mapping.")

# Confidence threshold — predictions below this are ignored
CONFIDENCE_THRESHOLD = 0.60

# ─── LANDMARK EXTRACTION ────────────────────────────────────────────────────
def extract_normalized_landmarks(image: np.ndarray):
    """
    Given a BGR image, run MediaPipe and return a (1, 63) float array,
    or None if no hand is detected.
    """
    img_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
    results = hands.process(img_rgb)

    if not results.multi_hand_landmarks:
        return None

    landmarks = results.multi_hand_landmarks[0].landmark

    x_pts = [lm.x for lm in landmarks]
    y_pts = [lm.y for lm in landmarks]
    z_pts = [lm.z for lm in landmarks]

    # Shift origin to wrist (landmark 0)
    bx, by, bz = x_pts[0], y_pts[0], z_pts[0]

    features = []
    for i in range(len(landmarks)):
        features.append(x_pts[i] - bx)
        features.append(y_pts[i] - by)
        features.append(z_pts[i] - bz)

    # Normalize scale (hand distance invariance)
    max_val = max(map(abs, features)) or 1.0
    features = [f / max_val for f in features]

    return np.array(features, dtype=np.float32).reshape(1, -1)


# ─── ROUTES ─────────────────────────────────────────────────────────────────

@app.get("/")
def root():
    return {
        "status": "running",
        "model_loaded": model is not None,
        "classes": list(LABELS.values()),
    }


@app.get("/health")
def health():
    return {"ok": True, "model_ready": model is not None}


@app.post("/predict")
async def predict_sign(file: UploadFile = File(...)):
    """
    Accepts a webcam frame (JPEG/PNG), extracts hand landmarks,
    and returns the predicted sign letter + confidence score.
    """
    if model is None:
        return {"error": "Model not loaded. Please run train_model.py first."}

    # Decode uploaded image
    contents = await file.read()
    nparr = np.frombuffer(contents, np.uint8)   # fix: frombuffer, not fromstring
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    if img is None:
        return {"error": "Could not decode image. Send a valid JPEG/PNG."}

    # Extract landmarks
    features = extract_normalized_landmarks(img)
    if features is None:
        return {"prediction": None, "confidence": 0, "message": "No hand detected"}

    # Predict (suppress per-call TF output)
    import os as _os
    _os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'

    probs = model.predict(features, verbose=0)[0]
    class_idx  = int(np.argmax(probs))
    confidence = float(np.max(probs))

    # Apply confidence threshold — don't return low-quality guesses
    if confidence < CONFIDENCE_THRESHOLD:
        return {
            "prediction": None,
            "confidence": round(confidence, 4),
            "message": f"Low confidence ({confidence*100:.1f}%) - hold gesture steady"
        }

    char = LABELS.get(class_idx, "?")
    return {
        "prediction": char,
        "confidence": round(confidence, 4),
        "message": "ok"
    }


@app.get("/translate")
def translate_text(text: str = Query(...), target_lang: str = Query("hi")):
    """
    Translates English text to a target Indian language.
    target_lang defaults to 'hi' (Hindi).
    """
    try:
        translated = GoogleTranslator(source='auto', target=target_lang).translate(text)
        return {"original": text, "translated": translated, "target": target_lang}
    except Exception as e:
        return {"error": str(e)}


# ─── ENTRY POINT ─────────────────────────────────────────────────────────────
if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000, log_level="warning")
