# 🌿 Leaf Disease Detection System

A deep learning-based web application to detect leaf diseases using image classification (MobileNetV2 + Flask + React).

---

## 📁 Project Structure

```
leaf_disease_detection/
│
├── backend/                    # Python / Flask backend
│   ├── app/
│   │   ├── app.py              # Flask API server (main entry point)
│   │   ├── static/             # Static files (uploads, CSS, JS)
│   │   └── templates/          # HTML templates
│   ├── models/
│   │   ├── disease_model.h5    # Trained Keras model
│   │   └── model.py            # Model architecture definition
│   ├── preprocessing/
│   │   └── image_processing.py # Image preprocessing pipeline
│   ├── utils/
│   │   └── disease_mapper.py   # Disease → treatment mapping
│   ├── data/                   # Training/processed datasets
│   ├── notebooks/              # Jupyter notebooks
│   ├── config.py               # App configuration
│   ├── train.py                # Model training script
│   ├── predict.py              # Standalone prediction script
│   ├── run_app.py              # Flask startup script
│   └── requirements.txt        # Python dependencies
│
├── frontend/                   # React / Vite frontend
│   ├── src/
│   │   ├── App.jsx             # Root React component
│   │   ├── main.jsx            # Entry point
│   │   └── components/         # UI components
│   ├── index.html
│   ├── package.json
│   └── vite.config.js          # Vite + proxy config (→ port 5000)
│
├── venv/                       # Python virtual environment
└── README.md                   # This file
```

---

## 🚀 How to Run

> Open **two terminals** — one for the backend, one for the frontend.

---

### 🔧 Terminal 1 — Backend (Flask API)

```powershell
# Navigate to the backend folder
cd "c:\Users\murah\OneDrive\Dokumenty\Desktop\DIP PROJECT\leaf_disease_detection"

# Activate the virtual environment
.\venv\Scripts\activate

# Go into the backend directory
cd backend

# Start the Flask server
python run_app.py
```

✅ Backend runs at: **http://localhost:5000**

---

### 🎨 Terminal 2 — Frontend (React + Vite)

```powershell
# Navigate to the frontend folder
cd "c:\Users\murah\OneDrive\Dokumenty\Desktop\DIP PROJECT\leaf_disease_detection\frontend"

# Install dependencies (only first time)
npm install

# Start the dev server
npm run dev
```

✅ Frontend runs at: **http://localhost:5173**

---

## 📦 Install Python Dependencies (First Time Only)

```powershell
cd "c:\Users\murah\OneDrive\Dokumenty\Desktop\DIP PROJECT\leaf_disease_detection"
.\venv\Scripts\activate
pip install -r backend\requirements.txt
```

---

## 🧠 Tech Stack

| Layer        | Technology                     |
|--------------|-------------------------------|
| Frontend     | React 18, Vite, TailwindCSS   |
| Backend API  | Flask, Flask-CORS             |
| ML Model     | TensorFlow / Keras (MobileNetV2) |
| Image Processing | OpenCV, Pillow, scikit-image |
| Dataset      | PlantVillage (15 classes)     |
