#!/usr/bin/env python
"""Start the Flask application"""

import os
import sys

# Set environment variables to avoid TensorFlow warnings
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '2'
os.environ['TF_ENABLE_ONEDNN_OPTS'] = '0'

# Import and run the app
from app.app import app

if __name__ == '__main__':
    print("Starting Leaf Disease Detection Web Application...")
    print("Open your browser and go to: http://127.0.0.1:5000/")
    app.run(debug=False, host='127.0.0.1', port=5000)
