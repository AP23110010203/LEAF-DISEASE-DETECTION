🌿 Leaf Disease Detection System
A deep learning-based web application for automated detection and diagnosis of leaf diseases using image classification. Built with TensorFlow/Keras, Flask, and React.

Overview
PlantLife is an intelligent system that detects plant leaf diseases from images and provides actionable insights for farmers and researchers. The system uses advanced computer vision techniques combined with deep learning to classify diseases across multiple crop types including peppers, potatoes, and tomatoes.

Key Features
✅ Real-time Disease Detection - Upload leaf images for instant disease classification ✅ Multi-crop Support - Trained on 15 disease classes from the PlantVillage dataset ✅ Advanced Visualizations - Segmentation masks, edge detection, and false-color heatmaps ✅ Treatment Recommendations - Disease-specific care and prevention strategies ✅ Confidence Scoring - Categorized prediction confidence (High/Medium/Low) ✅ Digital Image Processing - Bilateral filtering, CLAHE, K-means segmentation, Canny/Sobel edge detection

Tech Stack
Backend:

Python 3.x
Flask 3.0.0
TensorFlow/Keras 2.15.0
OpenCV, NumPy, Pandas, SciKit-Learn
Frontend:

React 18.3.1
Vite 5.0
Tailwind CSS, Bootstrap 5
Recharts for data visualization
ML Model:

MobileNetV2 transfer learning
224x224 image input
15-class disease classification
Project Structure
leaf_disease_detection/ ├── backend/ │ ├── app.py # Flask API server │ ├── models/disease_model.h5 # Trained Keras model │ ├── preprocessing/ # Image processing pipeline │ ├── utils/disease_mapper.py # Disease database & recommendations │ ├── requirements.txt │ └── run_app.py ├── frontend/ │ ├── src/components/ # React UI components │ ├── vite.config.js │ └── package.json └── README.md

Quick Start
Prerequisites
Python 3.8+
Node.js 16+
Virtual environment (venv)
Installation & Running
Backend (Terminal 1): cd "DIP PROJECT/leaf_disease_detection/backend" pip install -r requirements.txt python run_app.py

Backend runs at: http://localhost:5000

Frontend (Terminal 2): cd "DIP PROJECT/leaf_disease_detection/frontend" npm install npm run dev

Frontend runs at: http://localhost:5173

Supported Disease Classes
Pepper Bell Bacterial Spot
Pepper Bell Healthy
Potato Early Blight
Potato Late Blight
Potato Healthy
Tomato Bacterial Spot
Tomato Early Blight
Tomato Late Blight
Tomato Leaf Mold
Tomato Septoria Leaf Spot
Tomato Spider Mites (Two-Spotted)
Tomato Target Spot
Tomato Yellow Leaf Curl Virus
Tomato Mosaic Virus
Tomato Healthy
Features
Image Processing Pipeline
Bilateral filtering for noise reduction
CLAHE (Contrast Limited Adaptive Histogram Equalization)
K-means & Watershed segmentation
Canny & Sobel edge detection
Morphological operations
API Endpoints
POST /upload - Upload and analyze leaf images
GET /api/diseases - Get all disease classifications
GET /api/treatment/<disease_name> - Get treatment recommendations
GET /health - Health check
Response Data
Disease classification with confidence score
Top 3 predictions with probabilities
Segmentation mask visualization
Colormap heatmap visualization
Edge detection overlay
Infection severity ratio
Treatment recommendations
Model Performance
Architecture: MobileNetV2 + Custom Dense Layers
Input Size: 224x224 RGB
Confidence Threshold: 50%
Training Data: PlantVillage Dataset
Contributing
Contributions are welcome! Areas for enhancement:

Model accuracy improvements
Mobile app development
Real-time camera feed detection
Multi-language support
Cloud deployment
License
[Add your license here]

Author
Leaf disease detection team

Acknowledgments
PlantVillage Dataset
TensorFlow & Keras communities
Transfer Learning techniques
For detailed documentation, see PROJECT_SUMMARY.md and SETUP_GUIDE.md
