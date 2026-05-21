import { useState } from "react";

const API = "http://localhost:5000";

// ── Sub-components ────────────────────────────────────────────────────────────
function ConfidenceBar({ value, color, label }) {
  return (
    <div style={{ marginBottom: "10px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
        <span style={{ fontSize: "13px", color: "#94a3b8" }}>{label}</span>
        <span style={{ fontSize: "13px", fontWeight: 600, color }}>{value.toFixed(1)}%</span>
      </div>
      <div style={{ background: "#1e293b", borderRadius: "999px", height: "8px", overflow: "hidden" }}>
        <div style={{
          width: `${value}%`, height: "100%", borderRadius: "999px",
          background: color, transition: "width 0.8s ease"
        }} />
      </div>
    </div>
  );
}

function ResultCard({ result }) {
  const isReal = result.label === "REAL";
  const accent = isReal ? "#22c55e" : "#ef4444";
  const bg     = isReal ? "rgba(34,197,94,0.08)" : "rgba(239,68,68,0.08)";
  const icon   = isReal ? "✅" : "❌";

  return (
    <div style={{
      background: bg, border: `1.5px solid ${accent}`,
      borderRadius: "16px", padding: "1.5rem",
      marginTop: "1.5rem", animation: "fadeIn .4s ease"
    }}>
      {/* Verdict header */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "1rem" }}>
        <span style={{ fontSize: "36px" }}>{icon}</span>
        <div>
          <p style={{ margin: 0, fontSize: "13px", color: "#94a3b8", fontWeight: 500 }}>
            VERDICT
          </p>
          <p style={{ margin: 0, fontSize: "26px", fontWeight: 800, color: accent }}>
            {result.label} NEWS
          </p>
        </div>
        <div style={{ marginLeft: "auto", textAlign: "right" }}>
          <p style={{ margin: 0, fontSize: "12px", color: "#64748b" }}>Model confidence</p>
          <p style={{ margin: 0, fontSize: "28px", fontWeight: 700, color: accent }}>
            {result.confidence.toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Extracted article preview (URL mode only) */}
      {result.extracted_title && (
        <div style={{
          background: "#0f172a", borderRadius: "10px",
          padding: "0.875rem 1rem", marginBottom: "1rem",
          border: "1px solid #1e293b"
        }}>
          <p style={{ margin: "0 0 6px", fontSize: "11px", fontWeight: 600,
            color: "#64748b", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Extracted Article
          </p>
          <p style={{ margin: "0 0 6px", fontSize: "14px", fontWeight: 600, color: "#e2e8f0" }}>
            {result.extracted_title}
          </p>
          <p style={{ margin: 0, fontSize: "12px", color: "#64748b", lineHeight: 1.6 }}>
            {result.extracted_preview}
          </p>
        </div>
      )}

      {/* Score bars */}
      <div style={{
        background: "#0f172a", borderRadius: "12px",
        padding: "1rem 1.25rem", marginBottom: "1rem"
      }}>
        <p style={{ margin: "0 0 10px", fontSize: "12px", fontWeight: 600,
          color: "#64748b", textTransform: "uppercase", letterSpacing: "0.06em" }}>
          Score Breakdown
        </p>
        <ConfidenceBar value={result.real_score} color="#22c55e" label="Real score" />
        <ConfidenceBar value={result.fake_score} color="#ef4444" label="Fake score" />
      </div>

      {/* Badges */}
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
        <span style={{
          fontSize: "12px", padding: "3px 10px", borderRadius: "999px",
          background: "#1e293b", color: "#94a3b8"
        }}>
          📝 {result.word_count} words analyzed
        </span>
        <span style={{
          fontSize: "12px", padding: "3px 10px", borderRadius: "999px",
          background: "#1e293b", color: "#94a3b8"
        }}>
          🤖 TF-IDF + Logistic Regression
        </span>
      </div>

      <p style={{
        marginTop: "12px", fontSize: "11px",
        color: "#475569", lineHeight: 1.6
      }}>
        ⚠️ This model was trained on English-language news. Results are probabilistic —
        always verify important news through trusted sources.
      </p>
    </div>
  );
}

// ── Examples ──────────────────────────────────────────────────────────────────
const EXAMPLES = [
  {
    label: "Try a fake example",
    color: "#ef4444",
    title: "SHOCKING: Obama Secretly Funded Terrorist Groups With $5 Billion",
    text:  "According to leaked documents from deep state insiders, former President Barack Obama secretly transferred $5 billion in taxpayer money to fund overseas terrorist organizations. The mainstream media is covering this up but patriots are spreading the truth."
  },
  {
    label: "Try a real example",
    color: "#22c55e",
    title: "Scientists Develop New mRNA Vaccine Targeting Multiple Flu Strains",
    text:  "Researchers at the National Institutes of Health have announced promising results from early clinical trials of a new mRNA-based influenza vaccine that targets multiple strains simultaneously. The study, published in the New England Journal of Medicine, showed 87% efficacy in phase 2 trials."
  }
];

const EXAMPLE_URLS = [
  { label: "Try BBC News", color: "#94a3b8", url: "https://www.bbc.com/news/world" },
  { label: "Try Reuters", color: "#94a3b8", url: "https://www.reuters.com/world/" },
];

// ── Tab Button ─────────────────────────────────────────────────────────────────
function TabBtn({ active, onClick, children }) {
  return (
    <button onClick={onClick} style={{
      padding: "8px 20px",
      background: active ? "#6366f1" : "transparent",
      color: active ? "white" : "#64748b",
      border: active ? "none" : "1px solid #334155",
      borderRadius: "8px", cursor: "pointer",
      fontSize: "13px", fontWeight: 600,
      transition: "all .15s"
    }}>
      {children}
    </button>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function Classifier() {
  const [tab,     setTab]     = useState("text");  // "text" | "url"
  const [title,   setTitle]   = useState("");
  const [text,    setText]    = useState("");
  const [url,     setUrl]     = useState("");
  const [result,  setResult]  = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");

  const clearAll = () => {
    setTitle(""); setText(""); setUrl("");
    setResult(null); setError("");
  };

  const switchTab = (t) => { setTab(t); clearAll(); };

  const classify = async () => {
    setError("");
    setResult(null);
    setLoading(true);

    try {
      let res, data;

      if (tab === "text") {
        if (!title.trim() && !text.trim()) {
          setError("Please enter a headline or article text.");
          setLoading(false);
          return;
        }
        res = await fetch(`${API}/predict`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, text })
        });
      } else {
        if (!url.trim()) {
          setError("Please enter a URL.");
          setLoading(false);
          return;
        }
        res = await fetch(`${API}/predict-url`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url })
        });
      }

      data = await res.json();
      if (!res.ok) throw new Error(data.error || "Server error");
      setResult(data);
    } catch (e) {
      setError(
        e.message.includes("fetch")
          ? "Cannot reach the Flask server. Make sure app.py is running on port 5000."
          : e.message
      );
    } finally {
      setLoading(false);
    }
  };

  const loadExample = (ex) => {
    setTitle(ex.title); setText(ex.text);
    setResult(null); setError("");
  };

  const loadExampleUrl = (ex) => {
    setUrl(ex.url);
    setResult(null); setError("");
  };

  return (
    <div style={{ maxWidth: "760px", margin: "0 auto", padding: "2rem 1.5rem" }}>
      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: "2rem" }}>
        <h1 style={{
          fontSize: "32px", fontWeight: 800, margin: "0 0 8px",
          background: "linear-gradient(135deg, #6366f1, #06b6d4)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent"
        }}>
          Fake News Detector
        </h1>
        <p style={{ color: "#64748b", fontSize: "15px", margin: 0 }}>
          Paste article text or paste a news URL — let AI classify it instantly.
        </p>
      </div>

      {/* Tab switcher */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "1.25rem" }}>
        <TabBtn active={tab === "text"} onClick={() => switchTab("text")}>
          ✏️ Enter Text
        </TabBtn>
        <TabBtn active={tab === "url"} onClick={() => switchTab("url")}>
          🔗 Paste URL
        </TabBtn>
      </div>

      {/* ── TEXT tab ── */}
      {tab === "text" && (
        <>
          <div style={{ display: "flex", gap: "8px", marginBottom: "1rem", flexWrap: "wrap" }}>
            {EXAMPLES.map(ex => (
              <button key={ex.label} onClick={() => loadExample(ex)} style={{
                fontSize: "13px", padding: "6px 14px",
                background: "transparent",
                border: `1px solid ${ex.color}`,
                color: ex.color, borderRadius: "8px", cursor: "pointer",
                transition: "all .15s"
              }}>
                {ex.label}
              </button>
            ))}
          </div>

          <div style={{
            background: "#1e293b", borderRadius: "16px",
            padding: "1.5rem", border: "1px solid #334155"
          }}>
            <label style={labelStyle}>Headline / Title</label>
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Enter the news headline..."
              style={inputStyle}
            />

            <label style={labelStyle}>
              Article Body <span style={{ fontWeight: 400, textTransform: "none" }}>(optional)</span>
            </label>
            <textarea
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="Paste the full article text here for better accuracy..."
              rows={6}
              style={textareaStyle}
            />

            {error && <ErrorBox msg={error} />}

            <Buttons loading={loading} classify={classify} clear={clearAll} />
          </div>
        </>
      )}

      {/* ── URL tab ── */}
      {tab === "url" && (
        <>
          <div style={{
            background: "#1e293b", borderRadius: "12px",
            padding: "12px 16px", marginBottom: "1rem",
            border: "1px solid #334155", fontSize: "13px", color: "#94a3b8",
            lineHeight: 1.6
          }}>
            <strong style={{ color: "#e2e8f0" }}>How it works:</strong> Paste any news article URL below.
            The app fetches the page, extracts the article text, and classifies it.
            Works best with public, non-paywalled articles.
          </div>

          <div style={{ display: "flex", gap: "8px", marginBottom: "1rem", flexWrap: "wrap" }}>
            {EXAMPLE_URLS.map(ex => (
              <button key={ex.label} onClick={() => loadExampleUrl(ex)} style={{
                fontSize: "12px", padding: "5px 12px",
                background: "transparent",
                border: `1px solid ${ex.color}`,
                color: ex.color, borderRadius: "8px", cursor: "pointer",
              }}>
                {ex.label}
              </button>
            ))}
          </div>

          <div style={{
            background: "#1e293b", borderRadius: "16px",
            padding: "1.5rem", border: "1px solid #334155"
          }}>
            <label style={labelStyle}>Article URL</label>
            <input
              value={url}
              onChange={e => setUrl(e.target.value)}
              placeholder="https://www.bbc.com/news/article-example"
              style={{ ...inputStyle, marginBottom: "0" }}
              onKeyDown={e => e.key === "Enter" && classify()}
            />

            {error && <ErrorBox msg={error} />}

            <Buttons loading={loading} classify={classify} clear={clearAll}
              classifyLabel="🔗 Fetch & Classify"
              loadingLabel="⏳ Fetching article..." />
          </div>
        </>
      )}

      {/* Result */}
      {result && <ResultCard result={result} />}

      <style>{`
        @keyframes fadeIn { from { opacity:0; transform:translateY(10px) } to { opacity:1; transform:none } }
        input::placeholder, textarea::placeholder { color: #475569 }
      `}</style>
    </div>
  );
}

// ── Shared styles ─────────────────────────────────────────────────────────────
const labelStyle = {
  display: "block", fontSize: "12px", fontWeight: 600,
  color: "#64748b", textTransform: "uppercase", letterSpacing: "0.06em",
  marginBottom: "6px"
};

const inputStyle = {
  width: "100%", padding: "10px 14px",
  background: "#0f172a", border: "1px solid #334155",
  borderRadius: "10px", color: "#f1f5f9",
  fontSize: "15px", marginBottom: "1rem",
  outline: "none", boxSizing: "border-box"
};

const textareaStyle = {
  width: "100%", padding: "10px 14px",
  background: "#0f172a", border: "1px solid #334155",
  borderRadius: "10px", color: "#f1f5f9",
  fontSize: "14px", resize: "vertical",
  outline: "none", boxSizing: "border-box",
  lineHeight: 1.6, fontFamily: "inherit"
};

function ErrorBox({ msg }) {
  return (
    <div style={{
      marginTop: "10px", padding: "10px 14px",
      background: "rgba(239,68,68,0.1)", border: "1px solid #ef4444",
      borderRadius: "8px", color: "#fca5a5", fontSize: "13px"
    }}>
      ⚠️ {msg}
    </div>
  );
}

function Buttons({ loading, classify, clear,
  classifyLabel = "🔍 Classify Article",
  loadingLabel  = "⏳ Analyzing..."
}) {
  return (
    <div style={{ display: "flex", gap: "10px", marginTop: "1rem" }}>
      <button onClick={classify} disabled={loading} style={{
        flex: 1, padding: "12px",
        background: loading ? "#4338ca" : "linear-gradient(135deg, #6366f1, #4338ca)",
        color: "white", border: "none", borderRadius: "10px",
        fontSize: "15px", fontWeight: 700, cursor: loading ? "not-allowed" : "pointer",
        transition: "all .2s"
      }}>
        {loading ? loadingLabel : classifyLabel}
      </button>
      <button onClick={clear} style={{
        padding: "12px 20px",
        background: "transparent", color: "#64748b",
        border: "1px solid #334155", borderRadius: "10px",
        fontSize: "14px", cursor: "pointer"
      }}>
        Clear
      </button>
    </div>
  );
}
