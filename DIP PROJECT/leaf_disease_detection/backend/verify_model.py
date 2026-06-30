"""Verify the saved model file directly gives correct predictions."""
import os, json
os.environ['TF_ENABLE_ONEDNN_OPTS'] = '0'
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '2'

import numpy as np, cv2
import tensorflow as tf
from pathlib import Path

print(f"TF: {tf.__version__}")

# Load JUST the model file
model = tf.keras.models.load_model('models/disease_model.h5')
print(f"Output shape: {model.output_shape}")

# Load class indices
with open('data/processed/class_indices.json') as f:
    ci = json.load(f)
names = [n for n, _ in sorted(ci.items(), key=lambda x: x[1])]
print(f"Classes: {len(names)}")

# Test 5 images
test_dir = Path('data/train_val_test/test')
correct = 0
total = 0
for cd in sorted(test_dir.iterdir()):
    if not cd.is_dir():
        continue
    imgs = list(cd.glob('*.jpg')) + list(cd.glob('*.JPG'))
    if not imgs:
        continue
    img = cv2.imread(str(imgs[0]))
    img = cv2.resize(img, (224, 224))
    img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    img = img.astype(np.float32) / 255.0
    img = np.expand_dims(img, 0)
    pred = model.predict(img, verbose=0)[0]
    idx = int(np.argmax(pred))
    conf = float(pred[idx])
    pred_name = names[idx] if idx < len(names) else f"Cls{idx}"
    is_right = cd.name == pred_name
    if is_right: correct += 1
    total += 1
    status = "OK" if is_right else "WRONG"
    print(f"{status} True:{cd.name:40s} Pred:{pred_name:40s} {conf*100:.1f}%")

print(f"\nAccuracy: {correct}/{total} = {correct/total*100:.0f}%")
