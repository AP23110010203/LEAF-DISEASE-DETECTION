"""Simplified test following app.py code path exactly. Output to file."""
import os, sys, json, traceback
os.environ['TF_ENABLE_ONEDNN_OPTS'] = '0'
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'

import numpy as np
import cv2
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))

output = []
def log(msg):
    output.append(str(msg))
    print(msg)

try:
    import tensorflow as tf
    log(f"TF: {tf.__version__}")
    
    model_path = 'models/disease_model.h5'
    loaded = tf.keras.models.load_model(model_path)
    log(f"Model output shape: {loaded.output_shape}")
    
    with open('data/processed/class_indices.json') as f:
        ci = json.load(f)
    class_names = [n for n, _ in sorted(ci.items(), key=lambda x: x[1])]
    log(f"Classes: {len(class_names)}")
    
    test_dir = Path('data/train_val_test/test')
    for cd in sorted(test_dir.iterdir()):
        if cd.is_dir():
            imgs = list(cd.glob('*.jpg')) + list(cd.glob('*.JPG'))
            if imgs:
                test_path = str(imgs[0])
                true_class = cd.name
                break
    
    log(f"True: {true_class}")
    
    # Test A: Direct keras
    img_a = cv2.imread(test_path)
    img_a = cv2.resize(img_a, (224, 224))
    img_a = cv2.cvtColor(img_a, cv2.COLOR_BGR2RGB)
    img_a = img_a.astype(np.float32) / 255.0
    img_a = np.expand_dims(img_a, axis=0)
    pred_a = loaded.predict(img_a, verbose=0)[0]
    log(f"Test A (direct keras): idx={np.argmax(pred_a)}, conf={np.max(pred_a)*100:.1f}%, sum={np.sum(pred_a):.4f}")
    
    # Test B: DiseaseDetectionModel wrapper
    from models.model import DiseaseDetectionModel
    ddm = DiseaseDetectionModel(num_classes=len(class_names))
    ddm.load(model_path)
    log(f"DDM model output: {ddm.model.output_shape}")
    
    img_b = cv2.imread(test_path)
    img_b = cv2.resize(img_b, (224, 224))
    img_b = cv2.cvtColor(img_b, cv2.COLOR_BGR2RGB)
    img_b = img_b.astype(np.float32) / 255.0
    
    result = ddm.predict(img_b)
    log(f"Test B (DDM): idx={result[0]}, conf={result[1]*100:.1f}%, cat={result[2]}")
    log(f"  probs sum={np.sum(result[3]):.4f}, max={np.max(result[3])*100:.1f}%")
    
    # Test C: preprocessor.load_image path
    from preprocessing.image_processing import ImagePreprocessor
    preprocessor = ImagePreprocessor()
    img_c = preprocessor.load_image(test_path) 
    log(f"Test C load_image: shape={img_c.shape}, dtype={img_c.dtype}")
    
    mi = cv2.resize(img_c, (224, 224), interpolation=cv2.INTER_AREA)
    mi = cv2.cvtColor(mi, cv2.COLOR_BGR2RGB)
    mi = mi.astype(np.float32) / 255.0
    result_c = ddm.predict(mi)
    log(f"Test C: idx={result_c[0]}, conf={result_c[1]*100:.1f}%, cat={result_c[2]}")
    pred_name = class_names[result_c[0]] if result_c[0] < len(class_names) else "Unknown"
    log(f"Predicted: {pred_name}")

except Exception as e:
    log(f"ERROR: {traceback.format_exc()}")

with open('diagnose3_output.txt', 'w', encoding='utf-8') as f:
    f.write('\n'.join(output))
