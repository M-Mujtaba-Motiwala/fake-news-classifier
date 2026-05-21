export default function About() {
  const steps = [
    {
      icon: "📥",
      title: "1. Data Collection",
      desc: "44,000+ real and fake news articles from the ISOT dataset. Fake articles were scraped from unreliable sources flagged by PolitiFact; real articles came from Reuters.",
    },
    {
      icon: "🧹",
      title: "2. Text Preprocessing",
      desc: "Raw text → lowercase → remove URLs & punctuation → remove stopwords (common words like 'the', 'is') → stem words to their root form (e.g. 'running' → 'run').",
    },
    {
      icon: "📊",
      title: "3. TF-IDF Vectorization",
      desc: "Converts text into numbers. TF-IDF scores each word by how often it appears in an article (TF) vs how rare it is across all articles (IDF). Captures 1-word and 2-word phrases.",
    },
    {
      icon: "🤖",
      title: "4. Logistic Regression",
      desc: "A classic ML classifier that learns which words/phrases statistically correlate with fake vs real news. Outputs a probability score between 0% and 100% for each class.",
    },
    {
      icon: "⚡",
      title: "5. Flask REST API",
      desc: "The trained model is saved as model.pkl and loaded by a Flask server. When you submit text, it preprocesses and vectorizes it identically to training, then returns the prediction.",
    },
    {
      icon: "🎨",
      title: "6. React Frontend",
      desc: "A React app calls the Flask API via fetch(), displays the verdict, confidence score, and a breakdown bar showing fake vs real probability — all in real time.",
    },
  ];

  const metrics = [
    { label: "Accuracy",  value: "~98.6%" },
    { label: "Precision", value: "~98.7%" },
    { label: "Recall",    value: "~98.5%" },
    { label: "F1 Score",  value: "~98.6%" },
  ];

  return (
    <div style={{ maxWidth: "760px", margin: "0 auto", padding: "2rem 1.5rem" }}>
      <h2 style={{ fontSize: "26px", fontWeight: 800, margin: "0 0 6px" }}>
        How it works
      </h2>
      <p style={{ color: "#64748b", marginBottom: "2rem" }}>
        A full NLP pipeline from raw text to prediction.
      </p>

      {/* Steps */}
      <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "2rem" }}>
        {steps.map(s => (
          <div key={s.title} style={{
            background: "#1e293b", border: "1px solid #334155",
            borderRadius: "14px", padding: "1rem 1.25rem",
            display: "flex", gap: "14px", alignItems: "flex-start"
          }}>
            <span style={{ fontSize: "24px", marginTop: "2px" }}>{s.icon}</span>
            <div>
              <p style={{ margin: "0 0 4px", fontWeight: 700, fontSize: "15px" }}>{s.title}</p>
              <p style={{ margin: 0, fontSize: "13px", color: "#94a3b8", lineHeight: 1.6 }}>{s.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Model metrics */}
      <div style={{
        background: "#1e293b", border: "1px solid #334155",
        borderRadius: "14px", padding: "1.25rem"
      }}>
        <p style={{ margin: "0 0 1rem", fontWeight: 700 }}>📈 Model Performance (test set)</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "10px" }}>
          {metrics.map(m => (
            <div key={m.label} style={{
              background: "#0f172a", borderRadius: "10px",
              padding: "12px", textAlign: "center"
            }}>
              <p style={{ margin: "0 0 4px", fontSize: "20px", fontWeight: 800,
                color: "#6366f1" }}>{m.value}</p>
              <p style={{ margin: 0, fontSize: "12px", color: "#64748b" }}>{m.label}</p>
            </div>
          ))}
        </div>
        <p style={{ margin: "12px 0 0", fontSize: "12px", color: "#475569" }}>
          * Metrics on ISOT English-language dataset. Performance may vary on other news sources or mixed-language text.
        </p>
      </div>
    </div>
  );
}
