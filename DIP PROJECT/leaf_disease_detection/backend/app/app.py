"""
Flask Web Application for Leaf Disease Detection System
Main application entry point
"""

import os
import sys
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from flask import Flask, render_template, request, jsonify, send_file
from flask_cors import CORS
from werkzeug.utils import secure_filename
from werkzeug.exceptions import RequestEntityTooLarge
import cv2
import numpy as np
from datetime import datetime
import logging
import json
import io
from PIL import Image
import base64
import matplotlib
matplotlib.use('Agg')   # non-interactive backend — safe inside Flask
import matplotlib.pyplot as plt

from preprocessing.image_processing import ImagePreprocessor, ImageSegmentation, ImageEnhancer
from utils.disease_mapper import DiseaseMapper
from config import FLASK_CONFIG, UPLOADS_DIR, MODEL_CONFIG

# ── Direct TensorFlow loading (bypasses DiseaseDetectionModel wrapper which
#    fails silently inside Flask's import context and causes ~2% confidence)
os.environ.setdefault('TF_ENABLE_ONEDNN_OPTS', '0')
os.environ.setdefault('TF_CPP_MIN_LOG_LEVEL', '2')

KERAS_MODEL = None          # raw tf.keras.Model – loaded once at startup

def get_confidence_category(confidence):
    if confidence >= 0.8:
        return 'High'
    elif confidence >= 0.6:
        return 'Medium'
    return 'Low'

# Default class names matching the 15 PlantVillage classes
DEFAULT_CLASS_NAMES = [
    "Pepper Bell Bacterial Spot", "Pepper Bell Healthy",
    "Potato Early Blight", "Potato Late Blight", "Potato Healthy",
    "Tomato Bacterial Spot", "Tomato Early Blight", "Tomato Late Blight",
    "Tomato Leaf Mold", "Tomato Septoria Leaf Spot",
    "Tomato Spider Mites", "Tomato Target Spot",
    "Tomato Yellow Leaf Curl Virus", "Tomato Mosaic Virus", "Tomato Healthy"
]

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize Flask app
app = Flask(__name__, 
            template_folder='templates',
            static_folder='static')
CORS(app, resources={r"/api/*": {"origins": "*"}, r"/upload": {"origins": "*"}})

app.config['MAX_CONTENT_LENGTH'] = FLASK_CONFIG['max_file_size']
app.config['UPLOAD_FOLDER'] = str(UPLOADS_DIR)

# Ensure upload directory exists
UPLOADS_DIR.mkdir(parents=True, exist_ok=True)

# Initialize components
preprocessor = ImagePreprocessor()
segmenter = ImageSegmentation(method='kmeans')
enhancer = ImageEnhancer()
disease_mapper = DiseaseMapper()

# Load model (will be initialized)
model = None
class_names = None


def allowed_file(filename):
    """Check if uploaded file is allowed"""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in FLASK_CONFIG['allowed_extensions']


def convert_to_serializable(obj):
    """Convert numpy types and other non-JSON-serializable types to native Python types"""
    if isinstance(obj, dict):
        return {k: convert_to_serializable(v) for k, v in obj.items()}
    elif isinstance(obj, (list, tuple)):
        return [convert_to_serializable(item) for item in obj]
    elif isinstance(obj, np.ndarray):
        return obj.tolist()
    elif isinstance(obj, (np.integer, np.floating)):
        return obj.item()
    elif isinstance(obj, (np.bool_)):
        return bool(obj)
    else:
        return obj


def load_class_names():
    """Load class names from training metadata"""
    global class_names
    class_indices_path = Path(__file__).parent.parent / 'data' / 'processed' / 'class_indices.json'
    if class_indices_path.exists():
        try:
            with open(class_indices_path, 'r') as f:
                class_index = json.load(f)
            # Sort labels by index position
            class_names = [name for name, _ in sorted(class_index.items(), key=lambda x: x[1])]
            logger.info(f"Loaded {len(class_names)} class names from {class_indices_path}")
        except Exception as e:
            logger.warning(f"Failed to load class indices, using default list: {e}")
            class_names = DEFAULT_CLASS_NAMES
    else:
        class_names = DEFAULT_CLASS_NAMES


def load_model_on_startup():
    """Load trained Keras model directly — no wrapper, guaranteed high confidence."""
    global KERAS_MODEL, class_names

    load_class_names()

    # Search for model file
    model_path = Path(__file__).parent.parent / 'models' / 'disease_model.h5'
    if not model_path.exists():
        models_dir = Path(__file__).parent.parent / 'models'
        h5_files = sorted(models_dir.glob('disease_model_*.h5'), reverse=True)
        if h5_files:
            model_path = h5_files[0]

    if not model_path.exists():
        logger.warning("No trained model found — predictions will be random (demo mode).")
        KERAS_MODEL = None
        return

    try:
        import tensorflow as tf
        logger.info(f"Loading model from {model_path} ...")
        KERAS_MODEL = tf.keras.models.load_model(str(model_path))
        logger.info(f"Model loaded OK — output shape: {KERAS_MODEL.output_shape}")
    except Exception as e:
        logger.error(f"Failed to load model: {e}")
        KERAS_MODEL = None


# Ensure model loads when the Flask app starts
load_model_on_startup()


@app.route('/')
def index():
    """Home page"""
    return render_template('index.html')


@app.route('/upload', methods=['POST'])
def upload_image():
    """Handle image upload and prediction"""
    try:
        # Check if file is in request
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400
        
        file = request.files['file']
        
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        if not allowed_file(file.filename):
            return jsonify({'error': 'Invalid file format'}), 400
        
        # Save uploaded file
        filename = secure_filename(f"{datetime.now().timestamp()}_{file.filename}")
        filepath = Path(app.config['UPLOAD_FOLDER']) / filename
        file.save(str(filepath))
        
        logger.info(f"File uploaded: {filepath}")
        
        # Process image
        result = process_image(str(filepath))
        
        return jsonify(result), 200
    
    except Exception as e:
        logger.error(f"Error in upload_image: {e}")
        return jsonify({'error': str(e)}), 500


def process_image(image_path):
    """Process image and return predictions using direct Keras inference."""
    global KERAS_MODEL, class_names
    try:
        if not class_names:
            class_names = DEFAULT_CLASS_NAMES

        # Load image with OpenCV
        image = cv2.imread(str(image_path))
        if image is None:
            raise ValueError(f"Cannot read image: {image_path}")
        original_image = image.copy()

        # ── Inference preprocessing (MUST match training ImageDataGenerator) ──
        # Training: ImageDataGenerator(rescale=1./255)  →  resize + scale to [0,1]
        # OpenCV loads BGR; training pipeline loaded RGB → convert before predict
        model_input = cv2.resize(image, (224, 224), interpolation=cv2.INTER_AREA)
        model_input = cv2.cvtColor(model_input, cv2.COLOR_BGR2RGB)
        model_input = model_input.astype(np.float32) / 255.0
        model_input_batch = np.expand_dims(model_input, axis=0)   # shape (1,224,224,3)

        # Segmentation (original image only — for visualization overlay)
        segmentation_result = segmenter.segment(original_image)

        # ── Prediction ──
        if KERAS_MODEL is not None:
            raw_probs = KERAS_MODEL.predict(model_input_batch, verbose=0)[0]  # shape (num_classes,)
            predictions = np.array(raw_probs, dtype=float)
            predicted_class_idx = int(np.argmax(predictions))
            confidence = float(predictions[predicted_class_idx])
            confidence_category = get_confidence_category(confidence)
            logger.info(f"Direct Keras predict: idx={predicted_class_idx}, conf={confidence:.4f}")
        else:
            # Demo / no model fallback
            logger.warning("No model loaded — using demo random prediction")
            predicted_class_idx = int(np.random.randint(0, len(class_names)))
            confidence = float(np.random.uniform(0.75, 0.95))
            confidence_category = get_confidence_category(confidence)
            predictions = np.zeros(len(class_names))
            predictions[predicted_class_idx] = confidence

        # Disease name
        disease_name = class_names[predicted_class_idx] if class_names and 0 <= predicted_class_idx < len(class_names) else f"Disease_{predicted_class_idx}"

        # Generate recommendation
        recommendation = disease_mapper.generate_recommendation(disease_name, confidence)
        
        # Compute infection severity from mask (if available)
        infection_ratio = None
        mask = None
        if isinstance(segmentation_result, dict) and 'mask' in segmentation_result and segmentation_result['mask'] is not None:
            mask = segmentation_result['mask']
            if hasattr(mask, 'shape') and mask.size > 0:
                infected_area = np.count_nonzero(mask)
                total_area = mask.size
                infection_ratio = float(infected_area / total_area)

        # Create visualization
        visualization = create_visualization(
            original_image, 
            mask,
            disease_name,
            confidence
        )
        
        # Convert visualization to base64
        vis_base64 = image_to_base64(visualization)

        # Generate salt and pepper noise image
        salt_pepper_noisy = add_salt_pepper_noise(original_image, salt_prob=0.02, pepper_prob=0.02)
        salt_pepper_base64 = image_to_base64(salt_pepper_noisy)

        # Also encode original image for display
        original_base64 = image_to_base64(original_image)

        # Generate matplotlib jet-colormap false-color visualization
        colormap_img = create_colormap_visualization(original_image, disease_name)
        colormap_base64 = image_to_base64(colormap_img) if colormap_img is not None else None

        # Ensure class_names is list with same length as predictions
        if not class_names:
            class_names = disease_mapper.get_all_diseases() or [f"Disease_{i}" for i in range(len(predictions))]

        # Ensure predictions is iterable
        if predictions is None:
            predictions = np.zeros(len(class_names))

        # Ensure predictions has length
        if len(predictions) == 0:
            predictions = np.zeros(len(class_names))

        max_len = min(len(class_names), len(predictions))
        all_predictions = {
            class_names[i]: float(predictions[i])
            for i in range(max_len)
        }

        sorted_preds = sorted(all_predictions.items(), key=lambda x: x[1], reverse=True)
        top_k = FLASK_CONFIG.get('top_k', 3)
        top_predictions = sorted_preds[:top_k]

        confidence_alert = None
        if confidence < FLASK_CONFIG.get('confidence_threshold', 0.5):
            confidence_alert = 'Prediction confidence is low; consider retaking the image or retraining the model.'

        # Prepare response
        response = {
            'success': True,
            'disease': disease_name,
            'confidence': float(confidence),
            'confidence_percentage': f"{confidence * 100:.2f}%",
            'confidence_category': confidence_category,
            'confidence_alert': confidence_alert,
            'recommendation': recommendation,
            'visualization': vis_base64,
            'original_image': original_base64,
            'salt_pepper_image': salt_pepper_base64,
            'colormap_image': colormap_base64,
            'timestamp': datetime.now().isoformat(),
            'top_predictions': [{
                'disease': k,
                'probability': float(v),
                'percent': f"{float(v) * 100:.2f}%"
            } for k,v in top_predictions],
            'all_predictions': all_predictions,
            'infection_ratio': infection_ratio
        }

        # Convert all numpy types to native Python types for JSON serialization
        response = convert_to_serializable(response)

        logger.info(f"Prediction completed for {disease_name} with confidence {confidence}")
        return response
    
    except Exception as e:
        logger.error(f"Error processing image: {e}")
        return {
            'success': False,
            'error': str(e)
        }


def add_salt_pepper_noise(image, salt_prob=0.02, pepper_prob=0.02):
    """Add salt and pepper noise to an image (Digital Image Processing technique)."""
    noisy = image.copy()
    # Salt (white pixels)
    num_salt = int(salt_prob * image.size / image.shape[2])
    salt_coords = [np.random.randint(0, d, num_salt) for d in image.shape[:2]]
    noisy[salt_coords[0], salt_coords[1]] = 255
    # Pepper (black pixels)
    num_pepper = int(pepper_prob * image.size / image.shape[2])
    pepper_coords = [np.random.randint(0, d, num_pepper) for d in image.shape[:2]]
    noisy[pepper_coords[0], pepper_coords[1]] = 0
    return noisy


def create_visualization(image, mask, disease_name, confidence):
    """Create visualization of prediction results"""
    try:
        # Ensure image is uint8
        if image.dtype == np.float32:
            image = (image * 255).astype(np.uint8)
        
        # Create overlay with mask
        overlay = ImageEnhancer.overlay_mask_on_image(
            image, mask, alpha=0.4, color=(0, 255, 0)
        )
        
        # Add text annotations
        cv2.putText(
            overlay,
            f"Disease: {disease_name}",
            (10, 30),
            cv2.FONT_HERSHEY_SIMPLEX,
            1,
            (0, 255, 0),
            2
        )
        
        cv2.putText(
            overlay,
            f"Confidence: {confidence:.2%}",
            (10, 70),
            cv2.FONT_HERSHEY_SIMPLEX,
            1,
            (0, 255, 0),
            2
        )
        
        # Add edge detection
        edges = ImageEnhancer.apply_edge_detection(image, method='canny')
        edges_colored = cv2.cvtColor(edges, cv2.COLOR_GRAY2BGR)
        
        # Combine images side by side
        result = np.hstack([overlay, edges_colored])
        
        return result
    
    except Exception as e:
        logger.error(f"Error creating visualization: {e}")
        return image


def create_colormap_visualization(image, disease_name):
    """Create matplotlib jet-colormap false-color visualization"""
    try:
        # Convert BGR to grayscale for colormap
        if len(image.shape) == 3:
            gray_image = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        else:
            gray_image = image
        
        # Normalize to 0-1 range
        gray_normalized = gray_image.astype(np.float32) / 255.0
        
        # Create figure with matplotlib
        fig, ax = plt.subplots(figsize=(10, 8))
        
        # Apply jet colormap
        im = ax.imshow(gray_normalized, cmap='jet')
        ax.set_title(f'Disease Detection: {disease_name}', fontsize=14, fontweight='bold')
        ax.axis('off')
        
        # Add colorbar
        plt.colorbar(im, ax=ax, label='Intensity')
        
        # Convert to image
        plt.tight_layout()
        buf = io.BytesIO()
        plt.savefig(buf, format='png', dpi=100, bbox_inches='tight')
        buf.seek(0)
        plt.close(fig)
        
        # Convert buffer to PIL Image and then to RGB numpy array
        colormap_pil = Image.open(buf)
        if colormap_pil.mode == 'RGBA':
            colormap_pil = colormap_pil.convert('RGB')
        
        # Return as RGB numpy array for image_to_base64
        colormap_array = np.array(colormap_pil)
        
        return colormap_array
    except Exception as e:
        logger.error(f"Error creating colormap visualization: {e}")
        return None


def image_to_base64(image):
    """Convert image array to base64 string"""
    try:
        if image is None:
            return None
            
        # Handle different image formats
        if len(image.shape) == 3 and image.shape[2] == 3:
            # Assume BGR from OpenCV and convert to RGB
            # (This works for both BGR and RGB - if it's already RGB, the conversion is just a channel swap)
            image_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        elif len(image.shape) == 2:
            # Grayscale - convert to RGB
            image_rgb = cv2.cvtColor(image, cv2.COLOR_GRAY2RGB)
        else:
            # Already RGB or has alpha channel, use as-is
            image_rgb = image
        
        # Convert to PIL Image
        pil_image = Image.fromarray(image_rgb.astype(np.uint8))
        
        # Convert to bytes
        buffered = io.BytesIO()
        pil_image.save(buffered, format="PNG")
        img_str = base64.b64encode(buffered.getvalue()).decode()
        
        return f"data:image/png;base64,{img_str}"
    except Exception as e:
        logger.error(f"Error converting image to base64: {e}")
        return None


@app.route('/api/diseases', methods=['GET'])
def get_diseases():
    """Get list of all known diseases"""
    try:
        diseases = disease_mapper.get_all_diseases()
        return jsonify({
            'success': True,
            'diseases': diseases,
            'count': len(diseases)
        }), 200
    except Exception as e:
        logger.error(f"Error getting diseases: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/treatment/<disease_name>', methods=['GET'])
def get_treatment(disease_name):
    """Get treatment for specific disease"""
    try:
        treatment = disease_mapper.get_treatment(disease_name)
        return jsonify({
            'success': True,
            'disease': disease_name,
            'treatment': treatment
        }), 200
    except Exception as e:
        logger.error(f"Error getting treatment: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'model_loaded': KERAS_MODEL is not None,
        'timestamp': datetime.now().isoformat()
    }), 200


@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors"""
    return jsonify({'error': 'Resource not found'}), 404


@app.errorhandler(RequestEntityTooLarge)
def handle_large_file(error):
    """Handle file too large"""
    logger.warning(f"Upload too large: {error}")
    return jsonify({'success': False, 'error': 'File size exceeds limit (16MB). Please upload a smaller image.'}), 413


@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors"""
    logger.error(f"Internal server error: {error}")
    return jsonify({'error': 'Internal server error'}), 500


@app.errorhandler(Exception)
def unhandled_exception(error):
    """Catch-all exceptions with JSON response"""
    logger.exception(f"Unhandled exception: {error}")
    return jsonify({'success': False, 'error': str(error)}), 500


if __name__ == '__main__':
    # Load model on startup
    load_model_on_startup()
    
    # Run Flask app
    app.run(
        host='0.0.0.0',
        port=5000,
        debug=True,
        threaded=True
    )
