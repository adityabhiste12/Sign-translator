import os
import cv2
import mediapipe as mp
import pandas as pd

# Initialize MediaPipe ONCE at the top (not inside the loop - huge speed boost)
mp_hands = mp.solutions.hands
hands = mp_hands.Hands(
    static_image_mode=True,
    max_num_hands=1,
    min_detection_confidence=0.5
)

def extract_normalized_landmarks(image):
    """Converts image to normalized 63-point array using wrist as origin."""
    img_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
    results = hands.process(img_rgb)

    if not results.multi_hand_landmarks:
        return None

    landmarks = results.multi_hand_landmarks[0].landmark
    x_points = [lm.x for lm in landmarks]
    y_points = [lm.y for lm in landmarks]
    z_points = [lm.z for lm in landmarks]

    # Normalize relative to wrist (point 0)
    base_x, base_y, base_z = x_points[0], y_points[0], z_points[0]

    features = []
    for i in range(len(landmarks)):
        features.append(x_points[i] - base_x)
        features.append(y_points[i] - base_y)
        features.append(z_points[i] - base_z)

    # Standardize scale (hand distance invariance)
    max_val = max(map(abs, features)) if max(map(abs, features)) != 0 else 1
    features = [f / max_val for f in features]

    return features


def process_dataset():
    data_dir = 'data/raw_images'
    output_file = 'data/landmarks.csv'
    labels_file = 'data/labels.txt'   # Save label→index mapping

    if not os.path.exists(data_dir):
        print(f"ERROR: '{data_dir}' folder not found!")
        print("Please place your ASL alphabet image dataset folders (A/, B/, C/...) inside backend/data/raw_images/")
        os.makedirs(data_dir, exist_ok=True)
        return

    # Get sorted folder names (A, B, C... or whatever classes you have)
    class_names = sorted([
        d for d in os.listdir(data_dir)
        if os.path.isdir(os.path.join(data_dir, d))
    ])

    if not class_names:
        print("ERROR: No subfolders found in data/raw_images/")
        print("Your structure should be: data/raw_images/A/, data/raw_images/B/, etc.")
        return

    print(f"Found {len(class_names)} classes: {class_names}")

    dataset = []
    total_processed = 0
    total_failed = 0

    # Loop through each class folder
    for folder_idx, folder_name in enumerate(class_names):
        folder_path = os.path.join(data_dir, folder_name)
        folder_count = 0

        for img_name in os.listdir(folder_path):
            # Skip non-image files
            if not img_name.lower().endswith(('.jpg', '.jpeg', '.png', '.bmp')):
                continue

            img_path = os.path.join(folder_path, img_name)
            image = cv2.imread(img_path)

            if image is None:
                total_failed += 1
                continue

            features = extract_normalized_landmarks(image)
            if features is not None:
                row = [folder_idx] + features
                dataset.append(row)
                folder_count += 1
                total_processed += 1
            else:
                total_failed += 1  # MediaPipe couldn't find a hand

        print(f"  [{folder_idx+1}/{len(class_names)}] '{folder_name}': {folder_count} samples extracted")

    if total_processed == 0:
        print("\nERROR: 0 samples extracted! MediaPipe could not detect hands in any image.")
        print("Tips:")
        print("  - Make sure images show a CLEAR hand with decent lighting")
        print("  - Try lowering min_detection_confidence from 0.5 to 0.3")
        return

    # Save landmark CSV
    headers = ['label'] + [f'p{i}_{axis}' for i in range(21) for axis in ('x', 'y', 'z')]
    df = pd.DataFrame(dataset, columns=headers)
    os.makedirs('data', exist_ok=True)
    df.to_csv(output_file, index=False)

    # Save label mapping so app.py can load exact names (not hardcoded A-Z)
    with open(labels_file, 'w') as f:
        for idx, name in enumerate(class_names):
            f.write(f"{idx},{name}\n")

    print(f"\n✅ Done!")
    print(f"   Total samples: {total_processed}")
    print(f"   Failed (no hand detected): {total_failed}")
    print(f"   CSV saved to: {output_file}")
    print(f"   Label map saved to: {labels_file}")
    print(f"\nNext step → Run: python train_model.py")


if __name__ == "__main__":
    process_dataset()
