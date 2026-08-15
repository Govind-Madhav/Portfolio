# 🫁 Multi-Model AI Lung Cancer Detection System

[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![PyTorch](https://img.shields.io/badge/PyTorch-EE4C2C?style=for-the-badge&logo=pytorch&logoColor=white)](https://pytorch.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

A medical-grade, full-stack decision support web platform designed for AI-assisted lung cancer detection from CT scans. Built with a **FastAPI + PyTorch** backend delivering multi-model inference and Grad-CAM explainability heatmaps, alongside a **React 18 + TypeScript** frontend adhering strictly to clinical UX and data safety standards.

---

## 🌟 Key Features

### 🧠 AI & Backend Capabilities
- **Multi-Model Inference Pipeline:** Deep Learning models for binary risk classification (Benign / Malignant) and nodule risk staging (Low / Medium / High).
- **Explainable AI (XAI):** Integrated Grad-CAM spatial activation heatmaps overlaid onto CT scans, allowing medical professionals to inspect regions of interest.
- **Medical Imaging Support:** Capable of ingesting 2D/3D CT image formats (NIfTI via `nibabel`, DICOM, standard image formats).
- **Robust Persistence & Logging:** SQLAlchemy ORM database layer supporting MySQL and SQLite, with audit logging and patient reference abstraction (`external_ref`).

### ⚕️ Clinical UX & Safety Design
- **Deterministic UI Matrix:** Every backend state (`SUCCESS`, `INCONCLUSIVE`, `MODEL_ERROR`, `INPUT_INVALID`) maps strictly to a single pre-defined clinical UI rendering.
- **Explicit Uncertainty Handling:** Treats `INCONCLUSIVE` as a valid, first-class prediction outcome rather than forcing low-confidence guesses.
- **Privacy-First Architecture:** Zero Protected Health Information (PHI) storage. CT scan images are processed in-memory and discarded.
- **Accessibility & Clinical Styling:** High-contrast WCAG AA compliant palette, solid UI components (no distracting glassmorphism on diagnostic result cards), and mandatory ethical disclaimer modals.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[User / Clinician] -->|Uploads CT Scan| B[React 18 + TypeScript Frontend]
    B -->|Mandatory Medical Disclaimer Check| C{Disclaimer Accepted?}
    C -- No --> D[Block Interface / Show Modal]
    C -- Yes --> E[POST /api/v1/predict]
    E --> F[FastAPI REST API]
    F -->|In-Memory Image Buffer| G[PyTorch Deep Learning Engine]
    G -->|Binary + Staging Classification| H[Inference Engine]
    G -->|Spatial Activation Mapping| I[Grad-CAM Heatmap Service]
    H --> J[SQLAlchemy DB Audit Log]
    I --> K[Prediction Response JSON]
    H --> K
    K --> L[Frontend Deterministic UI Matrix]
    L -->|SUCCESS| M[Show Image + Risk Badge + Heatmap]
    L -->|INCONCLUSIVE| N[Show Locked Guidance Text - No Risk Badge]
    L -->|MODEL_ERROR| O[Show Retry Guidance Error Boundary]
```

---

## 📂 Project Structure

```
lung_cancer_project/
├── backend/                  # FastAPI & PyTorch Backend
│   ├── app/
│   │   ├── api/             # REST Endpoints (predict, health, metrics, patients)
│   │   ├── core/            # Config, Security, Exception Handlers
│   │   ├── db/              # SQLAlchemy Models & DB Session Management
│   │   ├── services/        # Inference Engine & Grad-CAM Services
│   │   └── main.py          # FastAPI App Entrypoint
│   ├── ml_train/            # Model Training Scripts & Notebooks
│   ├── models/              # Pretrained PyTorch Weights (.pth / .onnx)
│   ├── Dockerfile           # Backend Container Specification
│   ├── requirements.txt     # Python Dependencies
│   └── setup_mysql.py       # Database Initialization Utility
│
├── frontend/                 # React 18 + TypeScript Frontend
│   ├── src/
│   │   ├── pages/           # Home, Predict, Result, Metrics, Ethics
│   │   ├── components/      # Medical UI components (ResultCard, ExplainabilityViewer)
│   │   ├── services/        # Axios API Client & Prediction Services
│   │   ├── hooks/           # Custom React Hooks (usePrediction, useDisclaimer)
│   │   └── schemas/         # TypeScript API Data Contracts
│   ├── package.json         # Node Dependencies
│   ├── tailwind.config.js   # Custom Clinical Color Palette
│   └── vite.config.ts       # Vite Build Configuration
│
└── README.md                 # Project Documentation
```

---

## 🚀 Getting Started

### Prerequisites
- **Python:** 3.10 or higher
- **Node.js:** v18 or higher
- **Package Managers:** `pip` and `npm`
- *(Optional)* **Docker:** For containerized execution

---

### 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create and activate virtual environment
python -m venv .venv
# On Windows:
.venv\Scripts\activate
# On Linux/macOS:
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run database setup (SQLite / MySQL)
python setup_mysql.py

# Start the FastAPI development server
uvicorn app.main:app --reload --port 8000
```
> The API will be available at `http://localhost:8000`.  
> Interactive OpenAPI documentation: `http://localhost:8000/docs`

---

### 2. Frontend Setup

```bash
# Open a new terminal and navigate to frontend directory
cd frontend

# Install Node packages
npm install

# Start Vite dev server
npm run dev
```
> The web application will be available at `http://localhost:3000`.

---

### 3. Docker Deployment (Optional)

```bash
# Build backend image
docker build -t lung-cancer-backend ./backend

# Run container
docker run -d -p 8000:8000 --name lung_cancer_api lung-cancer-backend
```

---

## 🔌 API Reference Highlights

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `POST /api/v1/predict` | `POST` | Upload CT scan file to receive prediction status, risk level, confidence scores, and Grad-CAM heatmap. |
| `GET /api/v1/health` | `GET` | API health check and DB connection verification. |
| `GET /api/v1/metrics` | `GET` | Fetch model performance evaluation metrics (Sensitivity, Specificity, AUC-ROC). |
| `GET /api/v1/patients/` | `GET` | Retrieve anonymized patient reference logs. |

---

## 🛡️ Medical Ethics & Clinical Safety Disclosures

1. **Decision Support Tool Only:** This software is designed strictly as a clinical decision-support assistant and is **not** an autonomous diagnostic device. Final medical diagnoses must always be performed by licensed radiologists.
2. **Explicit Handling of Uncertainty:** When confidence metrics fall below clinical safety thresholds, the system defaults to an `INCONCLUSIVE` state, explicitly directing the user toward further expert evaluation.
3. **Data Privacy:** Patient imagery is processed strictly in-memory during inference and is never stored on disk or shared with third parties.

---

## 📄 License

Distributed under the MIT License. See [`LICENSE`](file:///e:/My%20projects/lung_cancer_project/LICENSE) for more information.
