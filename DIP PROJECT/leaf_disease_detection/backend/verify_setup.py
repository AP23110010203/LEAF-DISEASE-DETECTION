"""Quick verification script to confirm training setup is correct."""
import os
os.environ['TF_ENABLE_ONEDNN_OPTS'] = '0'
os.environ['PYTHONIOENCODING'] = 'utf-8'

from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).parent))

print("=== VERIFYING TRAINING SETUP ===\n")

# 1. Check data directory
data_dir = Path('data/train_val_test')
print(f"Data dir exists: {data_dir.exists()}")
print(f"  train/ exists: {(data_dir / 'train').exists()}")
print(f"  val/ exists:   {(data_dir / 'val').exists()}")
print(f"  test/ exists:  {(data_dir / 'test').exists()}")

# Count classes
train_dir = data_dir / 'train'
if train_dir.exists():
    classes = [d.name for d in train_dir.iterdir() if d.is_dir()]
    print(f"\n  Training classes ({len(classes)}):")
    for c in classes:
        num_images = len(list((train_dir / c).glob('*')))
        print(f"    {c}: {num_images} images")

# 2. Check config
from config import MODEL_CONFIG, DATA_DIR
print(f"\nMODEL_CONFIG num_classes: {MODEL_CONFIG['num_classes']}")
print(f"DATA_DIR: {DATA_DIR}")

# 3. Check TensorFlow
try:
    import tensorflow as tf
    print(f"\nTensorFlow: {tf.__version__} OK")
    from tensorflow.keras.preprocessing.image import ImageDataGenerator
    print("ImageDataGenerator: importable OK")
except Exception as e:
    print(f"\nTensorFlow ERROR: {e}")

# 4. Check class_indices.json
ci_path = Path('data/processed/class_indices.json')
if ci_path.exists():
    import json
    with open(ci_path) as f:
        ci = json.load(f)
    print(f"\nclass_indices.json: {len(ci)} classes OK")
else:
    print(f"\nclass_indices.json: NOT FOUND (will be created during training)")

print("\n=== VERIFICATION COMPLETE ===")
