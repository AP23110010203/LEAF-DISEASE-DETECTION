"""Test that follows EXACT same code path as app.py process_image."""
import os, sys, json
os.environ['TF_ENABLE_ONEDNN_OPTS'] = '0'
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'

import numpy as np
import cv2
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))

lines = []
def log(msg): lines.append(str(msg))

# Load class names same way as app.py
ci_path = Path('data/processed/class_indices.json')
with open(ci_path) as f:
    class_index = json.load(f)
class_names = [name for name, _ in sorted(class_index.items(), key=lambda x: x[1])]
num_classes = len(class_names)
log(f"Class names ({num_classes}): {class_names[:3]}...")

# Load model same way as app.py
from models.model import DiseaseDetectionModel
model = DiseaseDetectionModel(num_classes=num_classes)
model_path = Path('models/disease_model.h5')
model.load(str(model_path))
log(f"Model loaded. Internal model output shape: {model.model.output_shape}")

# Find test image
test_dir = Path('data/train_val_test/test')
for cd in sorted(test_dir.iterdir()):
    if cd.is_dir():
        imgs = list(cd.glob('*.jpg')) + list(cd.glob('*.JPG'))
        if imgs:
            test_img_path = str(imgs[0])
            true_class = cd.name
            break

log(f"Test image: {test_img_path}")
log(f"True class: {true_class}")

# Step 1: Load with OpenCV (same as preprocessor.load_image)
image = cv2.imread(test_img_path)
log(f"Step1 cv2.imread: shape={image.shape}, dtype={image.dtype}, min={image.min()}, max={image.max()}")

# Step 2: Resize
model_input = cv2.resize(image, (224, 224), interpolation=cv2.INTER_AREA)
log(f"Step2 resize: shape={model_input.shape}, dtype={model_input.dtype}")

# Step 3: BGR->RGB
model_input = cv2.cvtColor(model_input, cv2.COLOR_BGR2RGB)
log(f"Step3 BGR2RGB: shape={model_input.shape}")

# Step 4: Normalize
model_input = model_input.astype(np.float32) / 255.0
log(f"Step4 normalize: min={model_input.min():.3f}, max={model_input.max():.3f}")

# Step 5: Call model.predict (DiseaseDetectionModel.predict)
log(f"Step5: Calling model.predict(model_input) with shape={model_input.shape}")
result = model.predict(model_input)
log(f"  Result length: {len(result)}")
if len(result) == 4:
    pred_idx, conf, conf_cat, probs = result
    log(f"  pred_idx={pred_idx}, confidence={conf:.4f} ({conf*100:.2f}%), category={conf_cat}")
    log(f"  probs shape: {np.array(probs).shape}")
    log(f"  probs sum: {np.sum(probs):.4f}")
    log(f"  All probs:")
    for i, p in enumerate(probs):
        name = class_names[i] if i < len(class_names) else f"Cls{i}"
        log(f"    {name}: {p:.6f} ({p*100:.2f}%)")

# Step 6: Also test direct keras model predict (bypass DiseaseDetectionModel)
log(f"\nStep6: Direct keras predict (bypass DiseaseDetectionModel wrapper):")
img_batch = np.expand_dims(model_input, axis=0)
raw = model.model.predict(img_batch, verbose=0)
log(f"  raw shape: {raw.shape}, sum: {np.sum(raw[0]):.4f}")
log(f"  argmax: {np.argmax(raw[0])}, max: {np.max(raw[0]):.4f}")
for i, p in enumerate(raw[0]):
    name = class_names[i] if i < len(class_names) else f"Cls{i}"
    log(f"    {name}: {p:.6f} ({p*100:.2f}%)")

with open('diagnose2_output.txt', 'w', encoding='utf-8') as f:
    f.write('\n'.join(lines))
print("Done. Results in diagnose2_output.txt")
