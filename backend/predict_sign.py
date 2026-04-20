import cv2
import numpy as np
from tensorflow.keras.models import load_model

model = load_model('model/isl_model.h5')
class_names = ['A', 'B', 'C', 'D', 'E', 'F']  # Update based on your dataset

def predict(frame):
    img = cv2.resize(frame, (64, 64))
    img = img / 255.0
    img = np.expand_dims(img, axis=0)
    prediction = model.predict(img)
    index = np.argmax(prediction)
    return class_names[index]
