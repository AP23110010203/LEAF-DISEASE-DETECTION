"""Diagnostic script to debug low confidence predictions."""
import os, sys, json
os.environ['TF_ENABLE_ONEDNN_OPTS'] = '0'
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'

import numpy as np
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))

lines = []
def log(msg):
    lines.append(str(msg))

log("LEAF DISEASE MODEL DIAGNOSTIC")

# 1. Model file
model_path = Path('models/disease_model.h5')
log(f"Model exists: {model_path.exists()}, Size: {model_path.stat().st_size/(1024*1024):.1f}MB")

# 2. Class indices
with open('data/processed/class_indices.json') as f:
    class_index = json.load(f)
class_names = [name for name, _ in sorted(class_index.items(), key=lambda x: x[1])]
log(f"Classes ({len(class_names)}): {class_names}")

# 3. Load model
import tensorflow as tf
loaded_model = tf.keras.models.load_model(str(model_path))
log(f"Input shape: {loaded_model.input_shape}")
log(f"Output shape: {loaded_model.output_shape}")
num_out = loaded_model.output_shape[-1]
log(f"Output classes: {num_out}")
if num_out != len(class_names):
    log(f"MISMATCH! Model={num_out} vs indices={len(class_names)}")

# 4. Test images
import cv2
test_dir = Path('data/train_val_test/test')
results = []
for class_dir in sorted(test_dir.iterdir()):
    if not class_dir.is_dir():
        continue
    imgs = list(class_dir.glob('*.jpg')) + list(class_dir.glob('*.JPG')) + list(class_dir.glob('*.png'))
    if not imgs:
        continue
    img = cv2.imread(str(imgs[0]))
    img = cv2.resize(img, (224, 224))
    img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    img = img.astype(np.float32) / 255.0
    img = np.expand_dims(img, axis=0)
    pred = loaded_model.predict(img, verbose=0)[0]
    pred_idx = int(np.argmax(pred))
    pred_conf = float(pred[pred_idx])
    pred_name = class_names[pred_idx] if pred_idx < len(class_names) else f"Class_{pred_idx}"
    results.append(f"True: {class_dir.name:45s} Pred: {pred_name:35s} Conf: {pred_conf*100:.1f}%")

log("")
log("PREDICTION RESULTS:")
for r in results:
    log(r)

# Write raw probabilities for first test
log("")
log("RAW PROBS for first test image:")
first_class = sorted(test_dir.iterdir())[0]
first_img = list(first_class.glob('*.jpg'))[0]
img = cv2.imread(str(first_img))
img = cv2.resize(img, (224, 224))
img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
img = img.astype(np.float32) / 255.0
img = np.expand_dims(img, axis=0)
pred = loaded_model.predict(img, verbose=0)[0]
log(f"Sum: {np.sum(pred):.4f}")
for i, p in enumerate(pred):
    name = class_names[i] if i < len(class_names) else f"Class_{i}"
    log(f"  {name}: {p:.6f} ({p*100:.2f}%)")

with open('diagnose_output.txt', 'w', encoding='utf-8') as f:
    f.write('\n'.join(lines))
print("Done. Results in diagnose_output.txt")
