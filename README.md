# 🗞️ TruthCheck — AI Fake News Classifier

A full-stack NLP application that classifies news articles as **Real** or **Fake** using Machine Learning.

**Features:**
- Paste article text (headline + body) and classify instantly
- **Paste any news article URL** — the app fetches and classifies it automatically
- Dark-mode UI with confidence score breakdown

**Stack:** Python · Flask · React · TF-IDF · Logistic Regression · BeautifulSoup4

---

## 📁 Project Structure

```
fake-news-classifier/
├── model/
│   ├── train_model.ipynb     ← Run this FIRST to train the model
│   ├── model.pkl             ← Generated after training
│   └── vectorizer.pkl        ← Generated after training
├── backend/
│   ├── app.py                ← Flask REST API (predict text + predict from URL)
│   └── requirements.txt
└── frontend/
    └── src/
        ├── App.jsx
        └── components/
            ├── Classifier.jsx  ← Text tab + URL tab
            └── About.jsx
```

---

## 🚀 Setup from Scratch

### Prerequisites

Make sure you have these installed:
- **Python 3.8+** → https://www.python.org/downloads/
- **Node.js 18+** → https://nodejs.org/
- **pip** (comes with Python)
- **Jupyter Notebook** (optional, for retraining)

---

### Step 1 — Get the Dataset

1. Go to → https://www.kaggle.com/datasets/clmentbisaillon/fake-and-real-news-dataset
2. Download and unzip
3. Move `Fake.csv` and `True.csv` into the `/model` folder

> **Note:** If `model.pkl` and `vectorizer.pkl` already exist in `/model`, skip to Step 3.

---

### Step 2 — Train the Model (skip if .pkl files exist)

```bash
pip install jupyter scikit-learn pandas numpy nltk joblib
cd model
jupyter notebook train_model.ipynb
# Run all cells top to bottom (takes 1–2 minutes)
# Creates model.pkl and vectorizer.pkl
```

---

### Step 3 — Set Up the Flask Backend

```bash
cd backend
pip install -r requirements.txt
```

This installs Flask, scikit-learn, NLTK, BeautifulSoup4, requests, and other dependencies.

**Start the backend:**

```bash
python app.py
# ✅ Model and vectorizer loaded successfully
# Running on http://127.0.0.1:5000
```

**Test it:**
```bash
curl http://localhost:5000/health
# → {"model_loaded": true, "status": "ok"}
```

---

### Step 4 — Set Up and Start the React Frontend

Open a **new terminal**:

```bash
cd frontend
npm install
npm run dev
# ➜ Local:   http://localhost:5173/
```

Open **http://localhost:5173** in your browser ✅

---

## 🔌 API Reference

### `POST /predict`
Classify from raw text.

**Request:**
```json
{
  "title": "SHOCKING: Politicians Caught in Major Scandal",
  "text":  "Full article text here..."
}
```

**Response:**
```json
{
  "label":      "FAKE",
  "confidence": 96.4,
  "fake_score": 96.4,
  "real_score": 3.6,
  "word_count": 42
}
```

---

### `POST /predict-url`
Fetch a news article URL and classify it.

**Request:**
```json
{
  "url": "https://www.bbc.com/news/some-article"
}
```

**Response:**
```json
{
  "label":             "REAL",
  "confidence":        91.2,
  "fake_score":        8.8,
  "real_score":        91.2,
  "word_count":        312,
  "extracted_title":   "Article title extracted from the page",
  "extracted_preview": "First 400 characters of the extracted article text..."
}
```

---

## 🧠 How the ML Pipeline Works

```
Raw Text
   ↓
Preprocessing  →  lowercase, remove URLs, stopwords, stemming
   ↓
TF-IDF         →  50,000 features (unigrams + bigrams)
   ↓
Logistic Regression  →  trained on 44,000 articles
   ↓
Prediction     →  REAL (98.6% accuracy) / FAKE
```

---

## 📊 Model Performance

| Metric    | Score  |
|-----------|--------|
| Accuracy  | ~98.6% |
| Precision | ~98.7% |
| Recall    | ~98.5% |
| F1 Score  | ~98.6% |

---

## 🔗 URL Classification Notes

- Works best with **public, non-paywalled** English news articles
- Pages that require JavaScript rendering (SPAs) may not extract well
- If a URL fails, copy-paste the article text into the **Enter Text** tab instead
- The backend sets a 10-second timeout per request

---

## ⚠️ Limitations

- Trained on English-language news only
- Results are probabilistic — always verify through trusted sources
- The URL scraper may not work on all sites (paywalls, anti-bot measures, JS-heavy pages)

---

*Built as a portfolio project using AI + Web Systems coursework from Bahria University.*
