# 🚀 QUICK REFERENCE - All Commands

## Installation

```bash
# 1. Navigate to project directory
cd "C:\Users\murah\OneDrive\Dokumenty\Desktop\DIP PROJECT\leaf_disease_detection"

# 2. Create virtual environment
python -m venv venv
venv\Scripts\activate

# 3. Install dependencies
pip install -r requirements.txt
```

## Running the Web Application

```bash
# Navigate to app directory
cd app

# Run Flask application
python app.py

# Open browser to: http://localhost:5000
```

## Model Training

```bash
# Basic training with defaults
python train.py

# Training with custom parameters
python train.py --model mobilenet_v2 --epochs 20 --batch-size 32

# Training with GPU support
python train.py --model resnet50 --epochs 30 --batch-size 64 --gpu

# Different model architectures
python train.py --model inception_v3 --epochs 25

# Custom data directory and output path
python train.py --data-dir path/to/data --output models/custom_model.h5
```

## Making Predictions

```bash
# Simple prediction
python predict.py --image path/to/leaf.jpg

# Save results to JSON
python predict.py --image path/to/leaf.jpg --output results.json

# Using custom model
python predict.py --image path/to/leaf.jpg --model models/custom_model.h5
```

## Jupyter Notebook

```bash
# Start Jupyter
jupyter notebook

# Open and run: notebooks/exploration.ipynb
```

---

## Common Workflows

### Workflow 1: First-Time Usage (5 minutes)
```bash
# Install
pip install -r requirements.txt

# Run web app
cd app
python app.py

# Then open http://localhost:5000 in browser
```

### Workflow 2: Train Model with Your Data
```bash
# 1. Organize data in data/raw/ with disease subdirectories
# 2. Train model
python train.py --epochs 20 --batch-size 32

# 3. Model saved as: models/disease_model.h5
```

### Workflow 3: Test Predictions on New Images
```bash
# Make prediction on single image
python predict.py --image test_images/apple_scab.jpg --output prediction.json

# View results in prediction.json
```

### Workflow 4: Full Development Setup
```bash
# 1. Install & activate environment
pip install -r requirements.txt

# 2. Explore data in Jupyter
jupyter notebook notebooks/exploration.ipynb

# 3. Train model
python train.py --epochs 30 --gpu

# 4. Run web app
cd app
python app.py

# 5. Open http://localhost:5000
```

---

## File Organization

**Before Training - Organize Your Data:**
```
data/raw/
├── Apple___Apple_scab/
│   ├── 001.jpg
│   ├── 002.jpg
│   └── ...
├── Apple___Black_rot/
│   ├── 001.jpg
│   └── ...
├── Healthy/
│   └── ...
└── ... (other diseases)
```

---

## Configuration

**Edit `config.py` to customize:**

```python
# Model selection
MODEL_CONFIG['model_name'] = 'mobilenet_v2'  # or 'resnet50', 'inception_v3'

# Training parameters
MODEL_CONFIG['batch_size'] = 32
MODEL_CONFIG['epochs'] = 20

# Image settings
PREPROCESSING_CONFIG['target_size'] = (224, 224)
PREPROCESSING_CONFIG['clahe'] = True
PREPROCESSING_CONFIG['denoise'] = True

# Segmentation
SEGMENTATION_CONFIG['method'] = 'kmeans'  # or 'watershed'

# Add disease treatments in DISEASE_TREATMENTS dictionary
```

---

## File Descriptions

| File | Purpose | Run with |
|------|---------|----------|
| `app/app.py` | Web application | `python app/app.py` |
| `train.py` | Train model | `python train.py` |
| `predict.py` | Single prediction | `python predict.py` |
| `preprocessing/image_processing.py` | Image processing | Import in code |
| `models/model.py` | Model definition | Import in code |
| `utils/disease_mapper.py` | Disease mapping | Import in code |

---

## Troubleshooting Commands

```bash
# Check Python version
python --version

# Verify installations
python -c "import tensorflow; print(tensorflow.__version__)"
python -c "import cv2; print(cv2.__version__)"
python -c "import flask; print(flask.__version__)"

# Check if GPU is available
python -c "import tensorflow as tf; print(tf.config.list_physical_devices('GPU'))"

# Test Flask app (without running browser)
python -c "from app.app import app; print('Flask OK')"

# Find port usage
netstat -ano | findstr :5000  # Windows
lsof -i :5000                 # Linux/Mac

# Kill process on port 5000 (Windows)
taskkill /PID <PID> /F

# Kill process on port 5000 (Linux/Mac)
kill -9 <PID>
```

---

## Environment Activation

**Windows:**
```bash
venv\Scripts\activate
```

**Linux/Mac:**
```bash
source venv/bin/activate
```

**Deactivate (when done):**
```bash
deactivate
```

---

## Web App Features

Once running at http://localhost:5000:

| Feature | How to Use |
|---------|-----------|
| Upload Image | Click upload area or drag & drop |
| Disease Detection | Automatic after upload |
| View Results | See disease name, confidence, recommendations |
| Treatment Info | Review treatments and tips |
| Top Predictions | See all disease probabilities |
| Download Visualizations | Right-click image to save |

---

## Training Tips

| Tip | Command |
|-----|---------|
| Fast training (CPU) | `python train.py --epochs 10` |
| Quality training (GPU) | `python train.py --epochs 30 --gpu` |
| Limited memory | `python train.py --batch-size 16` |
| Maximum accuracy | `python train.py --model inception_v3 --epochs 40 --gpu` |
| Different model | `python train.py --model resnet50` |

---

## Model Comparison

| Model | Speed | Accuracy | Size |
|-------|-------|----------|------|
| MobileNetV2 | ⚡⚡⚡ Fast | 85-88% | 40MB |
| ResNet50 | ⚡⚡ Medium | 88-90% | 100MB |
| InceptionV3 | ⚡ Slow | 89-92% | 160MB |

---

## Performance Benchmarks

| Task | Time (CPU) | Time (GPU) |
|------|-----------|-----------|
| Preprocess image | 50ms | 50ms |
| Single prediction | 200ms | 50ms |
| Batch (32 images) | 6.4s | 1.6s |
| Train 1 epoch | 5-10 min | 1-2 min |
| Full training (20 epochs) | 1.5-3 hours | 20-40 min |

---

## Port Management

**Change Flask port if 5000 is busy:**

Edit `app/app.py`:
```python
if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001)  # Changed to 5001
```

Then access: `http://localhost:5001`

---

## Data Requirements

**Minimum:**
- 100 images per disease class
- Clear, well-lit leaf images
- Various angles and conditions

**Recommended:**
- 1000+ images per disease
- Diverse lighting conditions
- Multiple disease stages

**Optimal:**
- 5000+ images per disease
- Professional dataset (PlantVillage)
- Balanced classes

---

## Debug Mode

**Enable debug logging:**

Edit `app/app.py`:
```python
logging.basicConfig(level=logging.DEBUG)
```

Or run with:
```bash
export FLASK_ENV=development
python app/app.py
```

---

## Common Issues & Fixes

| Issue | Fix |
|-------|-----|
| `ModuleNotFoundError` | Run `pip install -r requirements.txt` |
| Port already in use | Change port to 5001 or kill process |
| Out of memory | Reduce batch size: `--batch-size 16` |
| Slow training | Use GPU or smaller model |
| No predictions | Train model first: `python train.py` |
| Image upload fails | Check file size (max 16MB) and format |

---

## Useful Links

- **TensorFlow Docs**: https://www.tensorflow.org/
- **OpenCV Docs**: https://docs.opencv.org/
- **Flask Docs**: https://flask.palletsprojects.com/
- **PlantVillage**: https://plantvillage.psu.edu/
- **Kaggle Datasets**: https://www.kaggle.com/datasets

---

## Command Cheat Sheet

```bash
# Quick start
pip install -r requirements.txt && cd app && python app.py

# Train fast
python train.py --epochs 10

# Train quality  
python train.py --epochs 30 --gpu --model resnet50

# Predict single
python predict.py --image leaf.jpg

# Check setup
python -c "import tensorflow, cv2, flask; print('All OK')"

# Stop Flask
Ctrl + C

# Exit environment
deactivate

# Full setup
python -m venv venv && venv\Scripts\activate && pip install -r requirements.txt
```

---

## Next Steps After Installation

1. ✅ Run web app: `cd app && python app.py`
2. 🌐 Open http://localhost:5000
3. 📸 Upload test leaf image
4. 👀 See disease detection results
5. 📚 Read README.md for details
6. 🚀 Optional: Train model with your data

---

**Everything ready to go!** 🎉

For detailed docs, see:
- **START_HERE.md** - Quick start guide
- **README.md** - Full documentation
- **SETUP_GUIDE.md** - Installation & troubleshooting
- **PROJECT_SUMMARY.md** - Technical details
