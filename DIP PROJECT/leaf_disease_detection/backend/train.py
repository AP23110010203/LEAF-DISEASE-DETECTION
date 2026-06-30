"""
Training script for Leaf Disease Detection Model
Usage: python train.py --model mobilenet_v2 --epochs 20 --batch-size 32
"""

import os
import sys
import argparse
from pathlib import Path
import json
import numpy as np
from datetime import datetime

# Lazy load TensorFlow
def _import_tensorflow_train():
    import tensorflow as tf  # type: ignore
    try:
        from tensorflow.keras.preprocessing.image import ImageDataGenerator  # type: ignore
    except (ImportError, AttributeError):
        try:
            # Fallback for Keras 3.x compatibility
            from tensorflow.python.keras.preprocessing.image import ImageDataGenerator  # type: ignore
        except (ImportError, AttributeError):
            raise ImportError("Could not import ImageDataGenerator from TensorFlow. Please reinstall TensorFlow with: pip install --force-reinstall tensorflow==2.15.0")
    return tf, ImageDataGenerator

tf = ImageDataGenerator = None

# Add project root to path
sys.path.insert(0, str(Path(__file__).parent))

from models.model import DiseaseDetectionModel, DataAugmentation
from preprocessing.image_processing import ImagePreprocessor
from config import MODEL_CONFIG, PROCESSED_DATA_DIR, RAW_DATA_DIR, MODELS_DIR, DATA_DIR
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class ModelTrainer:
    """Handle model training pipeline"""
    
    def __init__(self, model_name='mobilenet_v2', num_classes=15):
        """Initialize trainer"""
        self.model_name = model_name
        self.num_classes = num_classes
        self.model = None
        self.history = None
    
    def prepare_data(self, data_dir, batch_size=32, validation_split=0.2):
        """
        Prepare training and validation data
        
        Args:
            data_dir: Directory containing training data with subdirs for each class
            batch_size: Batch size for training
            validation_split: Validation split ratio (only used if no separate val/ dir)
        """
        global tf, ImageDataGenerator
        if tf is None:
            tf, ImageDataGenerator = _import_tensorflow_train()
        
        logger.info(f"Preparing data from {data_dir}")
        base_dir = Path(data_dir)
        
        # Check if we have train/val/test directory structure
        has_split_structure = (base_dir / 'train').exists() and (base_dir / 'val').exists()
        
        if has_split_structure:
            logger.info("Detected train/val/test split structure")
            
            # Data augmentation for training
            train_datagen = ImageDataGenerator(
                rescale=1./255,
                rotation_range=20,
                width_shift_range=0.2,
                height_shift_range=0.2,
                shear_range=0.2,
                zoom_range=0.2,
                horizontal_flip=True,
                fill_mode='nearest'
            )
            
            # Validation data (no augmentation, only rescaling)
            val_datagen = ImageDataGenerator(rescale=1./255)
            
            # Load from separate train and val directories
            train_generator = train_datagen.flow_from_directory(
                str(base_dir / 'train'),
                target_size=(224, 224),
                batch_size=batch_size,
                class_mode='categorical'
            )
            
            validation_generator = val_datagen.flow_from_directory(
                str(base_dir / 'val'),
                target_size=(224, 224),
                batch_size=batch_size,
                class_mode='categorical'
            )
        else:
            # Fallback: single directory with validation split
            logger.info("Using single directory with validation split")
            
            # Check if there's nested train/ 
            if (base_dir / 'train').exists():
                base_dir = base_dir / 'train'
                logger.info(f"Using nested train directory: {base_dir}")
            
            # Data augmentation for training
            train_datagen = ImageDataGenerator(
                rescale=1./255,
                rotation_range=20,
                width_shift_range=0.2,
                height_shift_range=0.2,
                shear_range=0.2,
                zoom_range=0.2,
                horizontal_flip=True,
                fill_mode='nearest',
                validation_split=validation_split
            )
            
            val_datagen = ImageDataGenerator(rescale=1./255)
            
            # Load with split
            train_generator = train_datagen.flow_from_directory(
                str(base_dir),
                target_size=(224, 224),
                batch_size=batch_size,
                class_mode='categorical',
                subset='training'
            )
            
            validation_generator = train_datagen.flow_from_directory(
                str(base_dir),
                target_size=(224, 224),
                batch_size=batch_size,
                class_mode='categorical',
                subset='validation'
            )
        
        # If separate test folder exists, use it
        test_generator = None
        if (base_dir.parent / 'test').exists() if has_split_structure else (base_dir.parent / 'test').exists():
            test_dir = base_dir.parent / 'test' if has_split_structure else base_dir.parent / 'test'
            val_datagen_test = ImageDataGenerator(rescale=1./255)
            test_generator = val_datagen_test.flow_from_directory(
                str(test_dir),
                target_size=(224, 224),
                batch_size=batch_size,
                class_mode='categorical',
                shuffle=False
            )
            logger.info(f"Found test set in {test_dir}: {test_generator.samples} samples")
        
        # Update num_classes based on actual training data
        self.num_classes = len(train_generator.class_indices)
        logger.info(f"Found {self.num_classes} disease classes")
        logger.info(f"Training samples: {train_generator.samples}")
        logger.info(f"Validation samples: {validation_generator.samples}")
        
        # Save class indices
        class_indices_path = PROCESSED_DATA_DIR / 'class_indices.json'
        with open(str(class_indices_path), 'w') as f:
            json.dump(train_generator.class_indices, f, indent=2)
        logger.info(f"Class indices saved to {class_indices_path}")
        
        return train_generator, validation_generator, test_generator
    
    def train(self, train_generator, validation_generator, epochs=50, fine_tune_epochs=None, learning_rate=1e-4):
        """
        Train model
        
        Args:
            train_generator: Training data generator
            validation_generator: Validation data generator
            epochs: Number of epochs
            fine_tune_epochs: Number of fine-tuning epochs (after initial train)
            learning_rate: Initial learning rate
        """
        logger.info(f"Building {self.model_name} model...")
        
        # Build model
        self.model = DiseaseDetectionModel(
            model_name=self.model_name,
            num_classes=self.num_classes
        )
        self.model.build()
        self.model.compile(learning_rate=learning_rate)
        
        logger.info("Model built successfully")
        self.model.show_summary()
        
        # Determine fine tune epochs
        if fine_tune_epochs is None:
            fine_tune_epochs = int(epochs * 0.5)

        initial_epochs = epochs - fine_tune_epochs
        if initial_epochs < 1:
            initial_epochs = max(1, epochs // 2)
        
        # Train model
        logger.info(f"Starting initial training for {initial_epochs} epochs (learning_rate={learning_rate})...")
        self.history = self.model.train(
            train_data=train_generator,
            validation_data=validation_generator,
            epochs=epochs,
            initial_epochs=initial_epochs,
            fine_tune_epochs=fine_tune_epochs
        )
        
        logger.info("Training completed")
    
    def evaluate(self, test_generator):
        """Evaluate model on test data"""
        logger.info("Evaluating model...")
        evaluation = self.model.evaluate(test_generator)
        
        logger.info("\n=== EVALUATION RESULTS ===")
        logger.info(f"Loss: {evaluation['loss']:.4f}")
        logger.info(f"Accuracy: {evaluation['accuracy']:.4f}")
        if evaluation['precision']:
            logger.info(f"Precision: {evaluation['precision']:.4f}")
        if evaluation['recall']:
            logger.info(f"Recall: {evaluation['recall']:.4f}")
        
        return evaluation
    
    def save_model(self, filepath=None):
        """Save trained model"""
        if filepath is None:
            filepath = MODELS_DIR / f'disease_model_{self.model_name}_{datetime.now().strftime("%Y%m%d_%H%M%S")}.h5'
        
        self.model.save(str(filepath))
        logger.info(f"Model saved to {filepath}")
        return filepath


def main():
    """Main training function"""
    parser = argparse.ArgumentParser(description='Train Leaf Disease Detection Model')
    parser.add_argument('--model', default='mobilenet_v2', 
                       choices=['mobilenet_v2', 'resnet50', 'inception_v3'],
                       help='Base model architecture')
    parser.add_argument('--epochs', type=int, default=50, help='Number of training epochs')
    parser.add_argument('--fine-tune-epochs', type=int, default=None, help='Number of fine-tuning epochs after initial training')
    parser.add_argument('--batch-size', type=int, default=32, help='Batch size')
    parser.add_argument('--learning-rate', type=float, default=1e-4, help='Initial learning rate')
    parser.add_argument('--data-dir', type=Path, default=DATA_DIR / 'train_val_test', 
                       help='Training data directory')
    parser.add_argument('--output', type=Path, default=None, help='Output model path')
    parser.add_argument('--gpu', action='store_true', help='Use GPU acceleration')
    
    args = parser.parse_args()
    
    # Set up GPU if requested
    if args.gpu:
        global tf, ImageDataGenerator
        if tf is None:
            tf, ImageDataGenerator = _import_tensorflow_train()
        logger.info("Configuring GPU...")
        gpus = tf.config.list_physical_devices('GPU')
        if gpus:
            logger.info(f"Found {len(gpus)} GPU(s)")
            for gpu in gpus:
                tf.config.experimental.set_memory_growth(gpu, True)
        else:
            logger.warning("No GPU found, using CPU")
    
    # Check if data directory exists
    if not args.data_dir.exists():
        logger.error(f"Data directory not found: {args.data_dir}")
        logger.info("Please organize your data in data/raw/ with subdirectories for each disease class")
        return
    
    # Initialize trainer
    trainer = ModelTrainer(model_name=args.model)
    
    # Prepare data
    logger.info("\n=== DATA PREPARATION ===")
    train_gen, val_gen, test_gen = trainer.prepare_data(
        data_dir=args.data_dir,
        batch_size=args.batch_size,
        validation_split=0.2
    )
    
    # Train model
    logger.info("\n=== MODEL TRAINING ===")
    trainer.train(
        train_generator=train_gen,
        validation_generator=val_gen,
        epochs=args.epochs,
        fine_tune_epochs=args.fine_tune_epochs,
        learning_rate=args.learning_rate
    )
    
    # Evaluate model
    logger.info("\n=== MODEL EVALUATION ===")
    evaluate_generator = test_gen if test_gen is not None else val_gen
    trainer.evaluate(evaluate_generator)
    
    # Save model
    logger.info("\n=== SAVING MODEL ===")
    model_path = trainer.save_model(filepath=args.output)
    
    logger.info("\n" + "="*50)
    logger.info("✓ Training completed successfully!")
    logger.info(f"Model saved to: {model_path}")
    logger.info("="*50)
    
    # Save training configuration
    config = {
        'model_name': args.model,
        'epochs': args.epochs,
        'batch_size': args.batch_size,
        'num_classes': trainer.num_classes,
        'training_date': datetime.now().isoformat()
    }
    
    config_path = MODELS_DIR / 'training_config.json'
    with open(str(config_path), 'w') as f:
        json.dump(config, f, indent=2)
    logger.info(f"Training config saved to {config_path}")


if __name__ == '__main__':
    main()
