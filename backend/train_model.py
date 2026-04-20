import pandas as pd
import numpy as np
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Dense, Dropout, BatchNormalization
from tensorflow.keras.callbacks import EarlyStopping, ReduceLROnPlateau
from sklearn.model_selection import train_test_split
from tensorflow.keras.utils import to_categorical
import os

def train_landmark_model():
    print("Loading landmark data...")

    # --- Load Dataset ---
    try:
        df = pd.read_csv('data/landmarks.csv')
    except FileNotFoundError:
        print("ERROR: data/landmarks.csv not found!")
        print("Run extract_landmarks.py first.")
        return

    X = df.iloc[:, 1:].values
    y = df.iloc[:, 0].values

    if len(y) == 0:
        print("ERROR: landmarks.csv is empty! Run extract_landmarks.py with actual images first.")
        return

    # --- Load Label Names ---
    labels_path = 'data/labels.txt'
    if os.path.exists(labels_path):
        LABELS = {}
        with open(labels_path) as f:
            for line in f:
                idx, name = line.strip().split(',')
                LABELS[int(idx)] = name
        print(f"Classes loaded: {list(LABELS.values())}")
    else:
        # Fallback: assume 0–25 = A–Z
        LABELS = {i: chr(65 + i) for i in range(26)}
        print("Warning: labels.txt not found, assuming A-Z mapping.")

    num_classes = len(np.unique(y))
    print(f"Total samples: {len(y)} | Classes: {num_classes}")

    # One-hot encode labels
    y_cat = to_categorical(y, num_classes)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y_cat, test_size=0.2, random_state=42, stratify=y_cat
    )

    print(f"Train: {len(X_train)} samples | Test: {len(X_test)} samples")

    # --- Build Model ---
    model = Sequential([
        Dense(256, activation='relu', input_shape=(X_train.shape[1],)),
        BatchNormalization(),
        Dropout(0.3),

        Dense(128, activation='relu'),
        BatchNormalization(),
        Dropout(0.3),

        Dense(64, activation='relu'),
        Dropout(0.2),

        Dense(num_classes, activation='softmax')
    ])

    model.compile(
        optimizer='adam',
        loss='categorical_crossentropy',
        metrics=['accuracy']
    )

    model.summary()

    # --- Callbacks ---
    early_stop = EarlyStopping(
        monitor='val_accuracy',
        patience=8,          # Stop if no improvement for 8 epochs
        restore_best_weights=True,
        verbose=1
    )

    reduce_lr = ReduceLROnPlateau(
        monitor='val_loss',
        factor=0.5,
        patience=4,
        min_lr=1e-6,
        verbose=1
    )

    # --- Train ---
    print("\nTraining Model...")
    history = model.fit(
        X_train, y_train,
        epochs=100,           # High ceiling, early stopping will kick in
        batch_size=32,
        validation_data=(X_test, y_test),
        callbacks=[early_stop, reduce_lr]
    )

    # --- Evaluate ---
    loss, accuracy = model.evaluate(X_test, y_test, verbose=0)
    print(f"\n✅ Final Test Accuracy: {accuracy * 100:.2f}%")
    print(f"   Final Test Loss:     {loss:.4f}")

    if accuracy < 0.75:
        print("⚠️  Accuracy below 75%. Consider adding more training images per class.")
    elif accuracy >= 0.90:
        print("🎉 Excellent! Accuracy above 90% - model is production-ready.")

    # --- Save Model + Labels ---
    os.makedirs('model', exist_ok=True)
    model.save('model/sign_model.h5')

    # Save label map as JSON for app.py to load
    import json
    with open('model/labels.json', 'w') as f:
        json.dump(LABELS, f)

    print(f"\nModel saved to: model/sign_model.h5")
    print(f"Labels saved to: model/labels.json")
    print(f"\nNext step → Run: python app.py")


if __name__ == "__main__":
    train_landmark_model()
