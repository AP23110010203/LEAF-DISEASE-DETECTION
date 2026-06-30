"""
Image Preprocessing Module - Digital Image Processing (DIP) techniques
Includes denoising, normalization, segmentation, and enhancement
"""

import cv2
import numpy as np
from pathlib import Path
import logging
from config import PREPROCESSING_CONFIG, SEGMENTATION_CONFIG

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class ImagePreprocessor:
    """Handle all image preprocessing operations"""
    
    def __init__(self, target_size=None):
        """
        Initialize image preprocessor
        
        Args:
            target_size: tuple (height, width) for resizing
        """
        self.target_size = target_size or PREPROCESSING_CONFIG['target_size']
    
    def load_image(self, image_path):
        """Load image from file"""
        try:
            image = cv2.imread(str(image_path))
            if image is None:
                raise ValueError(f"Cannot load image from {image_path}")
            return image
        except Exception as e:
            logger.error(f"Error loading image: {e}")
            raise
    
    def preprocess(self, image):
        """
        Complete preprocessing pipeline
        
        Args:
            image: Input image (BGR format)
            
        Returns:
            Preprocessed image
        """
        # 1. Resize
        image = self.resize_image(image)
        
        # 2. Denoise if enabled
        if PREPROCESSING_CONFIG['denoise']:
            image = self.denoise_image(image)
        
        # 3. CLAHE for contrast enhancement
        if PREPROCESSING_CONFIG['clahe']:
            image = self.apply_clahe(image)
        
        # 4. Normalize
        if PREPROCESSING_CONFIG['normalize']:
            image = self.normalize_image(image)
        
        return image
    
    def resize_image(self, image):
        """Resize image to target size"""
        try:
            resized = cv2.resize(image, self.target_size, interpolation=cv2.INTER_AREA)
            logger.info(f"Image resized to {self.target_size}")
            return resized
        except Exception as e:
            logger.error(f"Error resizing image: {e}")
            raise
    
    def denoise_image(self, image):
        """
        Remove noise from image using bilateral filtering
        Preserves edges while removing noise
        """
        try:
            denoised = cv2.bilateralFilter(image, 9, 75, 75)
            logger.info("Denoising applied")
            return denoised
        except Exception as e:
            logger.error(f"Error in denoising: {e}")
            return image
    
    def apply_clahe(self, image):
        """
        Apply Contrast Limited Adaptive Histogram Equalization
        Improves local contrast without color distortion
        """
        try:
            # Convert to LAB color space
            lab = cv2.cvtColor(image, cv2.COLOR_BGR2LAB)
            
            # Apply CLAHE to L channel
            clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
            lab[:, :, 0] = clahe.apply(lab[:, :, 0])
            
            # Convert back to BGR
            enhanced = cv2.cvtColor(lab, cv2.COLOR_LAB2BGR)
            logger.info("CLAHE enhancement applied")
            return enhanced
        except Exception as e:
            logger.error(f"Error in CLAHE: {e}")
            return image
    
    def normalize_image(self, image):
        """Normalize image to 0-1 range"""
        try:
            normalized = image.astype(np.float32) / 255.0
            logger.info("Image normalization applied")
            return normalized
        except Exception as e:
            logger.error(f"Error in normalization: {e}")
            return image


class ImageSegmentation:
    """Segment and identify infected regions in leaf images"""
    
    def __init__(self, method='kmeans'):
        """
        Initialize segmentation
        
        Args:
            method: 'kmeans', 'watershed', or 'grabcut'
        """
        self.method = method
    
    def segment(self, image):
        """
        Perform image segmentation
        
        Args:
            image: Input image (BGR format)
            
        Returns:
            Dictionary with mask and segmented regions
        """
        if self.method == 'kmeans':
            return self.kmeans_segmentation(image)
        elif self.method == 'watershed':
            return self.watershed_segmentation(image)
        else:
            logger.warning(f"Unsupported method: {self.method}, using kmeans")
            return self.kmeans_segmentation(image)
    
    def kmeans_segmentation(self, image):
        """
        K-means clustering for color-based segmentation
        Identifies healthy and diseased regions
        """
        try:
            num_clusters = SEGMENTATION_CONFIG['num_clusters']
            
            # Reshape image to 2D array
            pixel_values = image.reshape((-1, 3))
            pixel_values = np.float32(pixel_values)
            
            # Apply K-means
            criteria = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 100, 0.2)
            _, labels, centers = cv2.kmeans(
                pixel_values, num_clusters, None, criteria, 10, cv2.KMEANS_RANDOM_CENTERS
            )
            
            # Convert centers to uint8
            centers = np.uint8(centers)
            segmented_image = centers[labels.flatten()]
            segmented_image = segmented_image.reshape(image.shape)
            
            # Create mask for potential disease regions (darker colors typically)
            mask = self._create_disease_mask(segmented_image, image)
            
            logger.info("K-means segmentation completed")
            return {
                'segmented': segmented_image,
                'mask': mask,
                'labels': labels.reshape(image.shape[:2])
            }
        except Exception as e:
            logger.error(f"Error in K-means segmentation: {e}")
            return {'segmented': image, 'mask': np.zeros(image.shape[:2]), 'labels': None}
    
    def watershed_segmentation(self, image):
        """Watershed algorithm for precise region segmentation"""
        try:
            gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
            
            # Threshold
            _, thresh = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
            
            # Morphological operations
            kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (5, 5))
            opening = cv2.morphologyEx(thresh, cv2.MORPH_OPEN, kernel, iterations=2)
            
            # Dilate to get background
            sure_bg = cv2.dilate(opening, kernel, iterations=3)
            
            # Distance transform
            dist_transform = cv2.distanceTransform(opening, cv2.DIST_L2, 5)
            _, sure_fg = cv2.threshold(dist_transform, 0.7 * dist_transform.max(), 255, 0)
            
            # Unknown region
            sure_fg = np.uint8(sure_fg)
            unknown = cv2.subtract(sure_bg, sure_fg)
            
            # Marker labeling
            _, markers = cv2.connectedComponents(sure_fg)
            markers = markers + 1
            markers[unknown == 255] = 0
            
            # Apply watershed
            markers = cv2.watershed(image, markers)
            
            logger.info("Watershed segmentation completed")
            return {
                'segmented': image,
                'mask': markers,
                'labels': markers
            }
        except Exception as e:
            logger.error(f"Error in watershed segmentation: {e}")
            return {'segmented': image, 'mask': np.zeros(image.shape[:2]), 'labels': None}
    
    def _create_disease_mask(self, segmented, original):
        """Create binary mask highlighting potential disease regions"""
        try:
            # Convert to HSV for better color identification
            hsv = cv2.cvtColor(original.astype(np.uint8), cv2.COLOR_BGR2HSV)
            
            # Define disease-like color ranges (adjust based on observations)
            lower_brown = np.array([10, 50, 50])
            upper_brown = np.array([25, 255, 255])
            
            lower_yellow = np.array([20, 100, 100])
            upper_yellow = np.array([40, 255, 255])
            
            lower_dark = np.array([0, 0, 0])
            upper_dark = np.array([180, 255, 100])
            
            # Create masks
            mask1 = cv2.inRange(hsv, lower_brown, upper_brown)
            mask2 = cv2.inRange(hsv, lower_yellow, upper_yellow)
            mask3 = cv2.inRange(hsv, lower_dark, upper_dark)
            
            # Combine masks
            combined_mask = cv2.bitwise_or(mask1, mask2)
            combined_mask = cv2.bitwise_or(combined_mask, mask3)
            
            # Clean up mask with morphological operations
            kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
            mask = cv2.morphologyEx(combined_mask, cv2.MORPH_CLOSE, kernel)
            
            return mask
        except Exception as e:
            logger.error(f"Error creating disease mask: {e}")
            return np.zeros(original.shape[:2], dtype=np.uint8)


class ImageEnhancer:
    """Enhance images for better visualization and analysis"""
    
    @staticmethod
    def apply_edge_detection(image, method='canny'):
        """Apply edge detection to highlight leaf boundaries"""
        try:
            gray = cv2.cvtColor(image.astype(np.uint8), cv2.COLOR_BGR2GRAY)
            
            if method == 'canny':
                edges = cv2.Canny(gray, 100, 200)
            elif method == 'sobel':
                sobelx = cv2.Sobel(gray, cv2.CV_64F, 1, 0, ksize=5)
                sobely = cv2.Sobel(gray, cv2.CV_64F, 0, 1, ksize=5)
                edges = np.sqrt(sobelx**2 + sobely**2).astype(np.uint8)
            else:
                edges = cv2.Canny(gray, 100, 200)
            
            return edges
        except Exception as e:
            logger.error(f"Error in edge detection: {e}")
            return np.zeros(image.shape[:2], dtype=np.uint8)
    
    @staticmethod
    def overlay_mask_on_image(image, mask, alpha=0.5, color=(0, 0, 255)):
        """Overlay segmentation mask on original image"""
        try:
            # Ensure image is uint8
            image_uint8 = (image * 255).astype(np.uint8) if image.dtype == np.float32 else image.astype(np.uint8)
            
            # Create colored mask
            colored_mask = np.zeros_like(image_uint8)
            colored_mask[mask > 0] = color
            
            # Blend
            overlay = cv2.addWeighted(image_uint8, 1 - alpha, colored_mask, alpha, 0)
            return overlay
        except Exception as e:
            logger.error(f"Error overlaying mask: {e}")
            return image


if __name__ == "__main__":
    # Example usage
    preprocessor = ImagePreprocessor()
    segmenter = ImageSegmentation()
    
    # Load test image
    test_image_path = "data/raw/test_image.jpg"
    if Path(test_image_path).exists():
        image = preprocessor.load_image(test_image_path)
        preprocessed = preprocessor.preprocess(image)
        segmentation_result = segmenter.segment(image)
        print("Preprocessing and segmentation completed!")
