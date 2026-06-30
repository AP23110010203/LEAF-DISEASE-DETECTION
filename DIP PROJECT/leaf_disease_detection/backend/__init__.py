"""
Leaf Disease Detection System
A comprehensive AI-powered plant disease diagnosis system combining DIP and Deep Learning
"""

__version__ = "1.0.0"
__author__ = "DIP Project Team"

from .config import (
    MODEL_CONFIG,
    PREPROCESSING_CONFIG,
    SEGMENTATION_CONFIG,
    DISEASE_TREATMENTS,
    FLASK_CONFIG
)

__all__ = [
    'MODEL_CONFIG',
    'PREPROCESSING_CONFIG',
    'SEGMENTATION_CONFIG',
    'DISEASE_TREATMENTS',
    'FLASK_CONFIG'
]
