# Installation and Setup Guide

## System Requirements

- **Python**: 3.8 or higher
- **RAM**: Minimum 8GB (16GB recommended)
- **Storage**: 5GB (for models and data)
- **GPU**: NVIDIA GPU with CUDA support (optional but recommended)

## Step-by-Step Installation

### 1. Download and Install Python

Download from https://www.python.org/downloads/

Make sure to check "Add Python to PATH" during installation.

### 2. Clone or Download the Project

```bash
# Using git
git clone https://github.com/yourname/leaf-disease-detection.git
cd leaf_disease_detection

# Or manually download and extract
cd path/to/leaf_disease_detection
```

### 3. Create Virtual Environment

**Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

**Linux/Mac:**
```bash
python3 -m venv venv
source venv/bin/activate
```

### 4. Upgrade pip, setuptools, and wheel

```bash
python -m pip install --upgrade pip setuptools wheel
```

### 5. Install Dependencies

```bash
pip install -r requirements.txt
```

This will install:
- TensorFlow 2.13.0 (Deep Learning)
- OpenCV 4.8.0 (Image Processing)
- Flask 2.3.0 (Web Framework)
- NumPy, Pandas, Scikit-learn (Data Processing)
- Pillow (Image Manipulation)
- Matplotlib (Visualization)

**Installation might take 5-15 minutes depending on your internet speed.**

### 6. Verify Installation

```python
python -c "import tensorflow as tf; print('TensorFlow:', tf.__version__)"
python -c "import cv2; print('OpenCV:', cv2.__version__)"
python -c "import flask; print('Flask:', flask.__version__)"
```

All should print their versions without errors.

## Optional: GPU Support (NVIDIA)

### Prerequisites
- NVIDIA GPU (GeForce GTX 960 or better)
- NVIDIA CUDA Toolkit 11.2 or higher
- NVIDIA cuDNN 8.1 or higher

### Installation Steps

1. **Download CUDA Toolkit**
   - Visit https://developer.nvidia.com/cuda-downloads
   - Download CUDA 11.8 or higher
   - Install with default settings

2. **Download cuDNN**
   - Visit https://developer.nvidia.com/cudnn
   - Download cuDNN 8.1 or higher
   - Extract to CUDA folder (usually C:\Program Files\NVIDIA GPU Computing Toolkit\CUDA\v11.8)

3. **Install TensorFlow GPU**
   ```bash
   pip install tensorflow-gpu==2.13.0
   ```

4. **Verify GPU Support**
   ```python
   import tensorflow as tf
   print(tf.config.list_physical_devices('GPU'))
   ```

## Project Structure

After installation, your project structure should look like:

```
leaf_disease_detection/
├── app/                          # Flask web app
│   ├── app.py                    # Main application
│   ├── templates/
│   │   └── index.html           # Web interface
│   └── static/
│       ├── css/style.css
│       ├── js/app.js
│       └── uploads/             # User uploads (auto-created)
├── preprocessing/               # Image processing
│   └── image_processing.py
├── models/                      # Deep learning models
│   ├── model.py
│   └── disease_model.h5         # (Will be created after training)
├── utils/                       # Utility modules
│   └── disease_mapper.py
├── data/                        # Data directory
│   ├── raw/                     # Raw training images
│   └── processed/               # Processed images
├── notebooks/                   # Jupyter notebooks
├── config.py                    # Configuration
├── train.py                     # Training script
├── predict.py                   # Prediction script
├── requirements.txt
└── README.md
```

## Getting Started

### Option 1: Run Web Application (Recommended for first-time users)

```bash
cd app
python app.py
```

Then open your browser and go to: **http://localhost:5000**

**Note:** First time might be slow as it initializes components.

### Option 2: Prepare Your Dataset

**Directory Structure:**
```
data/raw/
├── Apple___Apple_scab/
│   ├── image1.jpg
│   ├── image2.jpg
│   └── ...
├── Apple___Black_rot/
│   ├── image1.jpg
│   └── ...
├── Healthy/
│   └── ...
└── ... (other disease classes)
```

Download datasets from:
- **PlantVillage**: https://github.com/spMohanty/PlantVillage-Dataset
- **Kaggle**: https://www.kaggle.com/datasets

### Option 3: Train a Model

**Command:**
```bash
python train.py --model mobilenet_v2 --epochs 20 --batch-size 32
```

**Parameters:**
- `--model`: mobilenet_v2, resnet50, or inception_v3
- `--epochs`: Number of training epochs (20-30 recommended)
- `--batch-size`: Batch size (32 for 8GB RAM, 16 for 4GB)
- `--gpu`: Add this flag to use GPU
- `--data-dir`: Path to training data (default: data/raw)

**Example with GPU:**
```bash
python train.py --model mobilenet_v2 --epochs 30 --batch-size 64 --gpu
```

**Training Time:**
- MobileNetV2: ~1-2 hours (GPU), ~4-6 hours (CPU)
- ResNet50: ~2-3 hours (GPU), ~6-8 hours (CPU)
- InceptionV3: ~3-4 hours (GPU), ~8-10 hours (CPU)

### Option 4: Run Predictions

**Command:**
```bash
python predict.py --image path/to/leaf.jpg --output results.json
```

**Output:**
```json
{
    "disease": "Powdery Mildew",
    "confidence": 0.92,
    "recommendation": {...},
    "probabilities": {...}
}
```

## Troubleshooting

### Issue 1: ModuleNotFoundError: No module named 'tensorflow'

**Solution:**
```bash
pip install tensorflow==2.13.0
```

### Issue 2: ImportError: DLL load failed for CUDA libraries

**Solution:** Install CUDA and cuDNN (see GPU Support section above)

### Issue 3: Out of Memory Error

**Solution:** Reduce batch size in training:
```bash
python train.py --batch-size 16 --epochs 20
```

### Issue 4: No images found in data directory

**Solution:** Make sure images are organized in subdirectories:
```
data/raw/
├── Disease_1/
│   └── *.jpg
├── Disease_2/
│   └── *.jpg
```

### Issue 5: Flask app won't start

**Solution:** Check if port 5000 is already in use:
```bash
netstat -ano | findstr :5000  # Windows
lsof -i :5000                 # Linux/Mac
```

Kill the process or use a different port:
```bash
python app.py --port 5001
```

### Issue 6: Very slow predictions

**Cause:** Using CPU instead of GPU

**Solution:** Install TensorFlow GPU or use a smaller model (MobileNetV2)

## Environment Variables (Optional)

Create a `.env` file in the project root:

```
FLASK_ENV=development
FLASK_DEBUG=1
TF_CPP_MIN_LOG_LEVEL=2
GPU_MEMORY_FRACTION=0.8
```

## Docker Setup (Advanced)

### Dockerfile

```dockerfile
FROM python:3.10-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 5000

CMD ["python", "app/app.py"]
```

### Build and Run

```bash
docker build -t leaf-disease-detection .
docker run -p 5000:5000 leaf-disease-detection
```

## Next Steps

1. **Prepare Dataset**: Download and organize training images
2. **Train Model**: Run `python train.py` with your data
3. **Test Predictions**: Use `python predict.py` on test images
4. **Deploy**: Run web app with `python app/app.py`
5. **Customize**: Edit `config.py` for your specific needs

## Additional Resources

- **TensorFlow Documentation**: https://www.tensorflow.org/
- **OpenCV Documentation**: https://docs.opencv.org/
- **Flask Documentation**: https://flask.palletsprojects.com/
- **PlantVillage Dataset**: https://plantvillage.psu.edu/

## Performance Tips

1. **Use GPU**: 5-10x faster training
2. **Use MobileNetV2**: Fastest inference, good accuracy
3. **Reduce image size**: Increase batch size for faster training
4. **Data augmentation**: Improves model generalization
5. **Early stopping**: Prevents overfitting

## Getting Help

1. Check README.md for detailed documentation
2. Run examples in notebooks/
3. Enable debug logging: `logging.basicConfig(level=logging.DEBUG)`
4. Check tensorflow/opencv documentation

---

**Installation Complete!** Ready to detect leaf diseases! 🌿
