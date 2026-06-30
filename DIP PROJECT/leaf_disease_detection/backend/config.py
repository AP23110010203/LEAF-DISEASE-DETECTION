"""
Configuration file for Leaf Disease Detection System
"""

import os
from pathlib import Path

# Project paths
PROJECT_ROOT = Path(__file__).parent
DATA_DIR = PROJECT_ROOT / "data"
RAW_DATA_DIR = DATA_DIR / "raw"
PROCESSED_DATA_DIR = DATA_DIR / "processed"
MODELS_DIR = PROJECT_ROOT / "models"
UPLOADS_DIR = PROJECT_ROOT / "app/static/uploads"

# Create directories if they don't exist
for directory in [RAW_DATA_DIR, PROCESSED_DATA_DIR, MODELS_DIR, UPLOADS_DIR]:
    directory.mkdir(parents=True, exist_ok=True)

# Model configuration
MODEL_CONFIG = {
    'model_name': 'mobilenet_v2',  # Can be 'mobilenet_v2', 'resnet50', 'inception_v3'
    'input_shape': (224, 224, 3),
    'num_classes': 15,  # Matches actual PlantVillage dataset classes
    'batch_size': 32,
    'epochs': 20,
    'learning_rate': 1e-4,
    'validation_split': 0.2,
}

# Image preprocessing configuration
PREPROCESSING_CONFIG = {
    'target_size': (224, 224),
    'normalize': True,
    'clahe': True,  # Contrast Limited Adaptive Histogram Equalization
    'denoise': True,
}
# Flask display configuration
FLASK_CONFIG = {
    'max_file_size': 16 * 1024 * 1024,
    'allowed_extensions': {'png', 'jpg', 'jpeg', 'bmp', 'gif'},
    'confidence_threshold': 0.50,
    'top_k': 3
}
# Segmentation configuration
SEGMENTATION_CONFIG = {
    'method': 'kmeans',  # 'kmeans', 'watershed', or 'grabcut'
    'num_clusters': 3,
    'threshold_value': 100,
    'morph_kernel_size': 5,
}

# Disease-to-treatment mapping
DISEASE_TREATMENTS = {
    'Healthy': {
        'treatments': ['Regular monitoring', 'Maintain proper watering'],
        'severity': 'None',
        'action': 'Continue normal care'
    },
    'Powdery Mildew': {
        'treatments': ['Sulfur spray', 'Neem oil', 'Potassium bicarbonate'],
        'severity': 'Medium',
        'action': 'Apply fungicide immediately'
    },
    'Leaf Spot': {
        'treatments': ['Copper fungicide', 'Mancozeb', 'Chlorothalonil'],
        'severity': 'Medium',
        'action': 'Remove affected leaves, apply fungicide'
    },
    'Rust': {
        'treatments': ['Sulfur dust', 'Tebuconazole', 'Myclobutanil'],
        'severity': 'High',
        'action': 'Increase air circulation, apply fungicide'
    },
    'Blight': {
        'treatments': ['Copper oxychloride', 'Metalaxyl', 'Chlorothalonil'],
        'severity': 'High',
        'action': 'Urgent treatment required, remove infected parts'
    },
    'Anthracnose': {
        'treatments': ['Benomyl', 'Carbendazim', 'Mancozeb'],
        'severity': 'High',
        'action': 'Improve drainage, apply fungicide'
    },
    'Mosaic Virus': {
        'treatments': ['No chemical cure', 'Remove infected plant', 'Prevention recommended'],
        'severity': 'Critical',
        'action': 'Remove plant to prevent spread'
    }
}

# Flask configuration
FLASK_CONFIG = {
    'max_file_size': 16 * 1024 * 1024,  # 16MB
    'allowed_extensions': {'png', 'jpg', 'jpeg', 'gif', 'bmp'},
    'upload_timeout': 300,  # 5 minutes
}

# Confidence threshold for predictions
CONFIDENCE_THRESHOLD = 0.5

# Logging
LOG_LEVEL = 'INFO'
LOG_FILE = PROJECT_ROOT / 'logs' / 'app.log'
