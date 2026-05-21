"""
Fake News Classifier — Flask API
=================================
Run:  python app.py
Port: http://localhost:5000

Endpoints:
  POST /predict       → classify a news article (title + text)
  POST /predict-url   → fetch a URL and classify its content
  GET  /health        → check server is running
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import re
import nltk
from nltk.corpus import stopwords
from nltk.stem import PorterStemmer
import os
import requests
from bs4 import BeautifulSoup

# ── Setup ──────────────────────────────────────────────────────────────────────
app = Flask(__name__)
CORS(app)  # Allows React (port 5173) to talk to Flask (port 5000)

nltk.download('stopwords', quiet=True)

stemmer    = PorterStemmer()
stop_words = set(stopwords.words('english'))

# ── Load model & vectorizer ────────────────────────────────────────────────────
MODEL_PATH      = os.path.join(os.path.dirname(__file__), '..', 'model', 'model.pkl')
VECTORIZER_PATH = os.path.join(os.path.dirname(__file__), '..', 'model', 'vectorizer.pkl')

try:
    model      = joblib.load(MODEL_PATH)
    vectorizer = joblib.load(VECTORIZER_PATH)
    print("✅ Model and vectorizer loaded successfully")
except FileNotFoundError:
    print("❌ model.pkl or vectorizer.pkl not found.")
    print("   Run train_model.ipynb first, then restart this server.")
    model = vectorizer = None

# ── Text preprocessing (must match notebook exactly) ──────────────────────────
def preprocess(text: str) -> str:
    text = str(text).lower()
    text = re.sub(r'http\S+|www\S+', '', text)   # remove URLs
    text = re.sub(r'[^a-z\s]', '', text)          # letters only
    text = re.sub(r'\s+', ' ', text).strip()
    tokens = [
        stemmer.stem(w)
        for w in text.split()
        if w not in stop_words and len(w) > 2
    ]
    return ' '.join(tokens)


def do_prediction(title: str, text: str):
    """Shared prediction logic. Returns a dict or raises an exception."""
    combined = title + ' ' + text
    cleaned  = preprocess(combined)

    if not cleaned:
        raise ValueError('Text too short after preprocessing')

    vec        = vectorizer.transform([cleaned])
    prediction = model.predict(vec)[0]
    proba      = model.predict_proba(vec)[0]

    fake_conf = round(float(proba[0]) * 100, 2)
    real_conf = round(float(proba[1]) * 100, 2)
    label     = 'REAL' if prediction == 1 else 'FAKE'
    confidence = real_conf if prediction == 1 else fake_conf

    return {
        'label':       label,
        'confidence':  confidence,
        'fake_score':  fake_conf,
        'real_score':  real_conf,
        'word_count':  len(text.split()) if text.strip() else len(title.split())
    }


def fetch_article_from_url(url: str):
    """
    Fetches a news article URL and extracts title + body text.
    Returns (title, text) tuple.
    """
    headers = {
        'User-Agent': (
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) '
            'AppleWebKit/537.36 (KHTML, like Gecko) '
            'Chrome/120.0.0.0 Safari/537.36'
        )
    }
    response = requests.get(url, headers=headers, timeout=10)
    response.raise_for_status()

    soup = BeautifulSoup(response.text, 'html.parser')

    # Extract title
    title = ''
    if soup.find('meta', property='og:title'):
        title = soup.find('meta', property='og:title').get('content', '')
    elif soup.find('title'):
        title = soup.find('title').get_text()

    # Remove script, style, nav, footer noise
    for tag in soup(['script', 'style', 'nav', 'footer', 'header',
                     'aside', 'form', 'noscript', 'iframe']):
        tag.decompose()

    # Try to find article body in common article containers
    article_text = ''
    for selector in ['article', 'main', '[class*="article"]',
                     '[class*="content"]', '[class*="story"]',
                     '[class*="post"]', '.entry-content']:
        el = soup.select_one(selector)
        if el:
            article_text = el.get_text(separator=' ', strip=True)
            if len(article_text) > 200:
                break

    # Fallback: grab all paragraphs
    if len(article_text) < 200:
        paragraphs = soup.find_all('p')
        article_text = ' '.join(p.get_text(strip=True) for p in paragraphs)

    # Clean up whitespace
    article_text = re.sub(r'\s+', ' ', article_text).strip()

    return title.strip(), article_text


# ── Routes ─────────────────────────────────────────────────────────────────────
@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'ok',
        'model_loaded': model is not None
    })


@app.route('/predict', methods=['POST'])
def predict():
    if model is None:
        return jsonify({'error': 'Model not loaded. Run the training notebook first.'}), 503

    data = request.get_json()
    if not data:
        return jsonify({'error': 'No JSON body received'}), 400

    title = data.get('title', '').strip()
    text  = data.get('text', '').strip()

    if not title and not text:
        return jsonify({'error': 'Provide at least a title or article text'}), 400

    try:
        result = do_prediction(title, text)
        return jsonify(result)
    except ValueError as e:
        return jsonify({'error': str(e)}), 400


@app.route('/predict-url', methods=['POST'])
def predict_url():
    if model is None:
        return jsonify({'error': 'Model not loaded. Run the training notebook first.'}), 503

    data = request.get_json()
    if not data:
        return jsonify({'error': 'No JSON body received'}), 400

    url = data.get('url', '').strip()
    if not url:
        return jsonify({'error': 'Provide a URL'}), 400

    # Basic URL validation
    if not re.match(r'https?://', url):
        return jsonify({'error': 'URL must start with http:// or https://'}), 400

    try:
        title, text = fetch_article_from_url(url)
    except requests.exceptions.Timeout:
        return jsonify({'error': 'Request timed out. The URL took too long to respond.'}), 504
    except requests.exceptions.ConnectionError:
        return jsonify({'error': 'Could not connect to the URL. Check if it is valid and accessible.'}), 502
    except requests.exceptions.HTTPError as e:
        return jsonify({'error': f'HTTP error fetching URL: {e}'}), 502
    except Exception as e:
        return jsonify({'error': f'Failed to fetch article: {str(e)}'}), 502

    if not title and not text:
        return jsonify({'error': 'Could not extract any text from the URL.'}), 422

    if len(text.split()) < 30 and len(title.split()) < 5:
        return jsonify({'error': 'Extracted text is too short. The page may be paywalled or require JavaScript.'}), 422

    try:
        result = do_prediction(title, text)
        # Include what was extracted so the frontend can show it
        result['extracted_title'] = title[:200]
        result['extracted_preview'] = text[:400] + ('...' if len(text) > 400 else '')
        return jsonify(result)
    except ValueError as e:
        return jsonify({'error': str(e)}), 400


# ── Run ────────────────────────────────────────────────────────────────────────
if __name__ == '__main__':
    app.run(debug=True, port=5000)
