"""
Prediction script for real-time disease detection
Usage: python predict.py --image path/to/image.jpg
"""

import sys
from pathlib import Path
import argparse
import json

# Add project root to path
sys.path.insert(0, str(Path(__file__).parent))

from preprocessing.image_processing import ImagePreprocessor, ImageSegmentation
from models.model import DiseaseDetectionModel
from utils.disease_mapper import DiseaseMapper
import cv2
import numpy as np
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def predict_disease(image_path, model_path=None):
    """
    Predict disease from image
    
    Args:
        image_path: Path to leaf image
        model_path: Path to trained model
    """
    # Initialize components
    preprocessor = ImagePreprocessor()
    segmenter = ImageSegmentation()
    disease_mapper = DiseaseMapper()
    
    # Load model
    if model_path is None:
        model_path = Path(__file__).parent / 'models' / 'disease_model.h5'
    
    model = DiseaseDetectionModel()
    
    try:
        model.load(str(model_path))
        logger.info(f"Model loaded from {model_path}")
    except FileNotFoundError:
        logger.error(f"Model not found at {model_path}")
        logger.info("Please train a model first using: python train.py")
        return None
    
    # Load and preprocess image
    logger.info(f"Processing image: {image_path}")
    image = preprocessor.load_image(image_path)
    original_image = image.copy()
    
    preprocessed = preprocessor.preprocess(image)
    
    # Perform segmentation
    segmentation_result = segmenter.segment(original_image)
    
    # Make prediction
    predicted_class_idx, confidence, confidence_category, probabilities = model.predict(preprocessed)
    
    # Get disease name
    disease_names = disease_mapper.get_all_diseases()
    disease_name = disease_names[predicted_class_idx]
    
    # Generate recommendation
    recommendation = disease_mapper.generate_recommendation(disease_name, confidence)
    
    # Display results
    logger.info("\n" + "="*60)
    logger.info("DISEASE DETECTION RESULTS")
    logger.info("="*60)
    logger.info(f"Detected Disease: {disease_name}")
    logger.info(f"Confidence: {confidence:.2%}")
    logger.info(f"Severity: {recommendation['severity']}")
    logger.info(f"Urgency: {recommendation['urgency']}")
    logger.info("\nImmediate Action:")
    logger.info(f"  {recommendation['immediate_action']}")
    logger.info("\nRecommended Treatments:")
    for i, treatment in enumerate(recommendation['recommended_treatments'], 1):
        logger.info(f"  {i}. {treatment}")
    logger.info("\nAdditional Tips:")
    for tip in recommendation['additional_tips']:
        logger.info(f"  • {tip}")
    logger.info("="*60 + "\n")
    
    return {
        'disease': disease_name,
        'confidence': float(confidence),
        'recommendation': recommendation,
        'probabilities': {
            disease_names[i]: float(probabilities[i])
            for i in range(len(disease_names))
        }
    }


def main():
    """Main prediction function"""
    parser = argparse.ArgumentParser(description='Predict leaf disease from image')
    parser.add_argument('--image', required=True, help='Path to leaf image')
    parser.add_argument('--model', default=None, help='Path to trained model')
    parser.add_argument('--output', default=None, help='Save results to JSON file')
    
    args = parser.parse_args()
    
    # Verify image exists
    image_path = Path(args.image)
    if not image_path.exists():
        logger.error(f"Image not found: {image_path}")
        return
    
    # Make prediction
    results = predict_disease(str(image_path), args.model)
    
    # Save results if requested
    if results and args.output:
        output_path = Path(args.output)
        with open(str(output_path), 'w') as f:
            json.dump(results, f, indent=2)
        logger.info(f"Results saved to {output_path}")


if __name__ == '__main__':
    main()
