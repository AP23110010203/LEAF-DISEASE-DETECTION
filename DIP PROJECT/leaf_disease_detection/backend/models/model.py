"""
Deep Learning Model - Transfer Learning with Pre-trained CNNs
Supports MobileNet, ResNet, and InceptionV3
"""

import numpy as np
import logging
from pathlib import Path
from config import MODEL_CONFIG, PROCESSED_DATA_DIR

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Lazy load TensorFlow to avoid initialization errors
def _import_tensorflow():
    try:
        import tensorflow as tf  # type: ignore
        
        # Try different Keras import methods
        try:
            from tensorflow import keras  # type: ignore
        except (ImportError, AttributeError):
            try:
                import tensorflow.keras as keras  # type: ignore
            except (ImportError, AttributeError):
                try:
                    import keras  # type: ignore
                except ImportError:
                    raise ImportError("Could not import Keras")
        
        # Import layers and regularizers
        try:
            from tensorflow.keras import layers, regularizers  # type: ignore
        except (ImportError, AttributeError):
            from tensorflow.python.keras import layers, regularizers  # type: ignore
        
        # Import applications
        try:
            from tensorflow.keras.applications import (  # type: ignore
                MobileNetV2, ResNet50, InceptionV3
            )
        except (ImportError, AttributeError):
            from tensorflow.python.keras.applications import (  # type: ignore
                MobileNetV2, ResNet50, InceptionV3
            )
        
        # Import ImageDataGenerator
        try:
            from tensorflow.keras.preprocessing.image import ImageDataGenerator  # type: ignore
        except (ImportError, AttributeError):
            try:
                from tensorflow.python.keras.preprocessing.image import ImageDataGenerator  # type: ignore
            except (ImportError, AttributeError):
                raise ImportError("Could not import ImageDataGenerator")
        
        return tf, keras, layers, regularizers, MobileNetV2, ResNet50, InceptionV3, ImageDataGenerator
    except ImportError as e:
        logger.error(f"Failed to import TensorFlow/Keras: {e}")
        logger.error("Please reinstall TensorFlow with: pip install --force-reinstall tensorflow==2.15.0")
        raise

tf = keras = layers = regularizers = None
MobileNetV2 = ResNet50 = InceptionV3 = ImageDataGenerator = None


class DiseaseDetectionModel:
    """Build and train disease detection model using transfer learning"""
    
    def __init__(self, model_name='mobilenet_v2', num_classes=38, input_shape=(224, 224, 3)):
        global tf, keras, layers, regularizers, MobileNetV2, ResNet50, InceptionV3, ImageDataGenerator
        if tf is None:
            tf, keras, layers, regularizers, MobileNetV2, ResNet50, InceptionV3, ImageDataGenerator = _import_tensorflow()
        """
        Initialize model
        
        Args:
            model_name: 'mobilenet_v2', 'resnet50', or 'inception_v3'
            num_classes: Number of disease classes
            input_shape: Input image shape (height, width, channels)
        """
        self.model_name = model_name.lower()
        self.num_classes = num_classes
        self.input_shape = input_shape
        self.model = None
        self.history = None
        self.base_model = None
    
    def build(self):
        """Build model architecture with transfer learning"""
        logger.info(f"Building {self.model_name} model...")
        
        # Load pre-trained model
        if self.model_name == 'mobilenet_v2':
            self.base_model = MobileNetV2(
                input_shape=self.input_shape,
                include_top=False,
                weights='imagenet'
            )
        elif self.model_name == 'resnet50':
            self.base_model = ResNet50(
                input_shape=self.input_shape,
                include_top=False,
                weights='imagenet'
            )
        elif self.model_name == 'inception_v3':
            self.base_model = InceptionV3(
                input_shape=self.input_shape,
                include_top=False,
                weights='imagenet'
            )
        else:
            logger.warning(f"Unknown model: {self.model_name}, using MobileNetV2")
            self.base_model = MobileNetV2(
                input_shape=self.input_shape,
                include_top=False,
                weights='imagenet'
            )
        
        # Freeze base model layers
        self.base_model.trainable = False
        
        # Build custom top layers
        model = keras.Sequential([
            layers.Input(shape=self.input_shape),
            self.base_model,
            
            # Custom layers on top
            layers.GlobalAveragePooling2D(),
            layers.Dense(512, activation='relu', 
                        kernel_regularizer=regularizers.l2(1e-4)),
            layers.BatchNormalization(),
            layers.Dropout(0.5),
            
            layers.Dense(256, activation='relu',
                        kernel_regularizer=regularizers.l2(1e-4)),
            layers.BatchNormalization(),
            layers.Dropout(0.4),
            
            layers.Dense(128, activation='relu',
                        kernel_regularizer=regularizers.l2(1e-4)),
            layers.Dropout(0.3),
            
            layers.Dense(self.num_classes, activation='softmax')
        ])
        
        self.model = model
        logger.info(f"Model built successfully")
        return model
    
    def compile(self, learning_rate=0.001):
        """Compile model"""
        if self.model is None:
            raise ValueError("Model not built. Call build() first.")
        
        optimizer = keras.optimizers.Adam(learning_rate=learning_rate)
        
        self.model.compile(
            optimizer=optimizer,
            loss='categorical_crossentropy',
            metrics=['accuracy', keras.metrics.Precision(), keras.metrics.Recall()]
        )
        
        logger.info("Model compiled successfully")
    
    def show_summary(self):
        """Display model architecture"""
        if self.model is None:
            raise ValueError("Model not built. Call build() first.")
        self.model.summary()
    
    def train(self, train_data, validation_data, epochs=20, 
              initial_epochs=10, fine_tune_epochs=10):
        """
        Train model with optional fine-tuning
        
        Args:
            train_data: Training data generator
            validation_data: Validation data generator
            epochs: Total epochs to train
            initial_epochs: Epochs to train with frozen base
            fine_tune_epochs: Epochs to train with unfrozen base
        
        Returns:
            Training history
        """
        if self.model is None:
            raise ValueError("Model not built. Call build() first.")
        
        # Initial training with frozen base model
        logger.info(f"Training for {initial_epochs} epochs with frozen base model...")
        history1 = self.model.fit(
            train_data,
            validation_data=validation_data,
            epochs=initial_epochs,
            callbacks=[
                keras.callbacks.EarlyStopping(
                    monitor='val_loss',
                    patience=3,
                    restore_best_weights=True
                ),
                keras.callbacks.ReduceLROnPlateau(
                    monitor='val_loss',
                    factor=0.2,
                    patience=2,
                    min_lr=1e-7
                )
            ]
        )
        
        # Fine-tuning: unfreeze some layers of base model
        logger.info("Fine-tuning: unfreezing base model layers...")
        self.base_model.trainable = True
        
        # Freeze early layers, unfreeze later layers
        if self.model_name == 'mobilenet_v2':
            for layer in self.base_model.layers[:-30]:
                layer.trainable = False
        elif self.model_name == 'resnet50':
            for layer in self.base_model.layers[:-30]:
                layer.trainable = False
        else:  # InceptionV3
            for layer in self.base_model.layers[:-30]:
                layer.trainable = False
        
        # Compile with lower learning rate for fine-tuning
        optimizer = keras.optimizers.Adam(learning_rate=1e-5)
        self.model.compile(
            optimizer=optimizer,
            loss='categorical_crossentropy',
            metrics=['accuracy']
        )
        
        # Fine-tune
        logger.info(f"Fine-tuning for {fine_tune_epochs} epochs...")
        history2 = self.model.fit(
            train_data,
            validation_data=validation_data,
            epochs=initial_epochs + fine_tune_epochs,
            initial_epoch=initial_epochs,
            callbacks=[
                keras.callbacks.EarlyStopping(
                    monitor='val_loss',
                    patience=3,
                    restore_best_weights=True
                )
            ]
        )
        
        # Combine histories
        self.history = self._combine_histories(history1, history2)
        logger.info("Training completed")
        
        return self.history
    
    def _combine_histories(self, history1, history2):
        """Combine two training histories"""
        combined = {}
        keys = set(history1.history.keys()) | set(history2.history.keys())
        for key in keys:
            values1 = history1.history.get(key, [])
            values2 = history2.history.get(key, [])
            combined[key] = values1 + values2
        return combined
    
    def _softmax(self, logits):
        """Apply softmax normalization to logits."""
        exp = np.exp(logits - np.max(logits))
        return exp / np.sum(exp)

    def get_top_k(self, probabilities, k=3):
        """Return top-k predictions (idx, prob)."""
        idxs = np.argsort(probabilities)[::-1][:k]
        return [(int(i), float(probabilities[i])) for i in idxs]

    def get_confidence_category(self, confidence):
        """Categorize confidence level."""
        if confidence >= 0.8:
            return 'High'
        elif confidence >= 0.6:
            return 'Medium'
        return 'Low'

    def predict(self, image, preprocess=True):
        """
        Make prediction on single image
        
        Args:
            image: Image array
            preprocess: Whether to preprocess image first
            
        Returns:
            Tuple of (predicted_class, confidence, probabilities)
        """
        if self.model is None:
            raise ValueError("Model not built. Call build() first.")
        
        # Ensure image has batch dimension
        if len(image.shape) == 3:
            image = np.expand_dims(image, axis=0)

        # Make prediction
        output = self.model.predict(image, verbose=0)
        logits = np.asarray(output[0])

        # Ensure probabilities are normalized
        if not np.isclose(np.sum(logits), 1.0, atol=1e-3):
            probabilities = self._softmax(logits)
        else:
            probabilities = logits

        predicted_class_idx = int(np.argmax(probabilities))
        confidence = float(probabilities[predicted_class_idx])
        confidence_category = self.get_confidence_category(confidence)

        return predicted_class_idx, confidence, confidence_category, probabilities

    def grad_cam(self, image, last_conv_layer_name=None):
        """Generate Grad-CAM heatmap for explainability."""
        if self.model is None:
            raise ValueError("Model not built. Call build() first.")

        # Add batch dimension if needed
        if len(image.shape) == 3:
            image_batch = np.expand_dims(image, axis=0)
        else:
            image_batch = image

        model = self.model
        if last_conv_layer_name is None:
            # heuristic: take last conv layer
            for layer in reversed(model.layers):
                if 'conv' in layer.name:
                    last_conv_layer_name = layer.name
                    break
        if last_conv_layer_name is None:
            raise ValueError('No conv layer found for Grad-CAM')

        last_conv_layer = model.get_layer(last_conv_layer_name)
        heatmap_model = tf.keras.models.Model([model.inputs], [last_conv_layer.output, model.output])

        with tf.GradientTape() as tape:
            conv_outputs, predictions = heatmap_model(image_batch)
            pred_index = tf.argmax(predictions[0])
            loss = predictions[:, pred_index]

        grads = tape.gradient(loss, conv_outputs)
        pooled_grads = tf.reduce_mean(grads, axis=(0, 1, 2))

        conv_outputs = conv_outputs[0]
        heatmap = conv_outputs @ pooled_grads[..., tf.newaxis]
        heatmap = tf.squeeze(heatmap)
        heatmap = tf.maximum(heatmap, 0) / (tf.math.reduce_max(heatmap) + tf.keras.backend.epsilon())

        return np.array(heatmap)

    
    def evaluate(self, test_data):
        """Evaluate model on test data"""
        if self.model is None:
            raise ValueError("Model not built. Call build() first.")
        
        logger.info("Evaluating model...")
        results = self.model.evaluate(test_data, verbose=0)
        
        evaluation = {
            'loss': results[0],
            'accuracy': results[1],
            'precision': results[2] if len(results) > 2 else None,
            'recall': results[3] if len(results) > 3 else None
        }
        
        logger.info(f"Evaluation results: {evaluation}")
        return evaluation
    
    def save(self, filepath):
        """Save model"""
        if self.model is None:
            raise ValueError("Model not built. Call build() first.")
        
        filepath = Path(filepath)
        filepath.parent.mkdir(parents=True, exist_ok=True)
        
        self.model.save(str(filepath))
        logger.info(f"Model saved to: {filepath}")
    
    def load(self, filepath):
        """Load model"""
        filepath = Path(filepath)
        if not filepath.exists():
            raise FileNotFoundError(f"Model file not found: {filepath}")
        
        self.model = keras.models.load_model(str(filepath))
        logger.info(f"Model loaded from: {filepath}")
        return self.model


class DataAugmentation:
    """Data augmentation for training"""
    
    @staticmethod
    def create_train_generator(batch_size=32, augment=True):
        """Create training data generator with augmentation"""
        if augment:
            generator = ImageDataGenerator(
                rescale=1./255,
                rotation_range=20,
                width_shift_range=0.2,
                height_shift_range=0.2,
                shear_range=0.2,
                zoom_range=0.2,
                horizontal_flip=True,
                fill_mode='nearest'
            )
        else:
            generator = ImageDataGenerator(rescale=1./255)
        
        return generator
    
    @staticmethod
    def create_validation_generator():
        """Create validation data generator"""
        generator = ImageDataGenerator(rescale=1./255)
        return generator


if __name__ == "__main__":
    # Example usage
    logger.info("Creating model...")
    model = DiseaseDetectionModel(
        model_name='mobilenet_v2',
        num_classes=38,
        input_shape=(224, 224, 3)
    )
    
    model.build()
    model.compile(learning_rate=0.001)
    model.show_summary()
    
    logger.info("Model created successfully!")
