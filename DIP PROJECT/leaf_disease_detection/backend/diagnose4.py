"""Directly test KERAS_MODEL through Flask app import to mimic exact server behavior."""
import os, sys, json
os.environ['TF_ENABLE_ONEDNN_OPTS'] = '0'
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '2'

from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))

# Import KERAS_MODEL exactly as Flask does
from app.app import KERAS_MODEL, class_names, process_image

print(f"KERAS_MODEL: {KERAS_MODEL}")
print(f"class_names: {class_names}")

if KERAS_MODEL is not None:
    import numpy as np, cv2
    test_dir = Path('data/train_val_test/test')
    for cd in sorted(test_dir.iterdir()):
        if cd.is_dir():
            imgs = list(cd.glob('*.jpg')) + list(cd.glob('*.JPG'))
            if imgs:
                test_path = str(imgs[0])
                true_class = cd.name
                break
    
    print(f"\nTrue class: {true_class}")
    
    # Direct KERAS_MODEL predict (same as process_image)
    image = cv2.imread(test_path)
    model_input = cv2.resize(image, (224, 224), interpolation=cv2.INTER_AREA)
    model_input = cv2.cvtColor(model_input, cv2.COLOR_BGR2RGB)
    model_input = model_input.astype(np.float32) / 255.0
    model_input_batch = np.expand_dims(model_input, axis=0)
    
    raw = KERAS_MODEL.predict(model_input_batch, verbose=0)
    print(f"KERAS_MODEL output shape: {raw.shape}")
    print(f"KERAS_MODEL max conf: {np.max(raw[0])*100:.1f}%")
    print(f"KERAS_MODEL argmax: {np.argmax(raw[0])}")
    
    # Full process_image test
    result = process_image(test_path)
    print(f"\nprocess_image result:")
    print(f"  disease: {result.get('disease', 'N/A')}")
    print(f"  confidence: {result.get('confidence', 0)*100:.1f}%")
    print(f"  alert: {result.get('confidence_alert', 'None')}")
