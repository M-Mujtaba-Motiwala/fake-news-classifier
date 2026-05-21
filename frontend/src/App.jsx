import { useState } from "react";
import Classifier from "./components/Classifier";
import About from "./components/About";

export default function App() {
  const [page, setPage] = useState("home");

  return (
    <div style={{ minHeight: "100vh", background: "#0f172a", color: "#f1f5f9" }}>
      {/* ── Navbar ── */}
      <nav style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "1rem 2rem",
        background: "#1e293b",
        borderBottom: "1px solid #334155",
        position: "sticky", top: 0, zIndex: 10
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span style={{ fontSize: "22px" }}>🗞️</span>
          <span style={{ fontWeight: 700, fontSize: "18px", color: "#f1f5f9" }}>
            TruthCheck
          </span>
          <span style={{
            fontSize: "10px", fontWeight: 600, background: "#6366f1",
            color: "white", padding: "2px 8px", borderRadius: "999px", marginLeft: 4
          }}>AI</span>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          {["home", "about"].map(p => (
            <button key={p} onClick={() => setPage(p)} style={{
              background: page === p ? "#6366f1" : "transparent",
              color: page === p ? "white" : "#94a3b8",
              border: "none", borderRadius: "8px",
              padding: "6px 16px", cursor: "pointer",
              fontWeight: 500, fontSize: "14px",
              transition: "all .15s"
            }}>
              {p === "home" ? "Classifier" : "How it works"}
            </button>
          ))}
        </div>
      </nav>

      {/* ── Pages ── */}
      <main>
        {page === "home" ? <Classifier /> : <About />}
      </main>

      {/* ── Footer ── */}
      <footer style={{
        textAlign: "center", padding: "1.5rem",
        color: "#475569", fontSize: "13px",
        borderTop: "1px solid #1e293b"
      }}>
        Built with Python · Flask · React · TF-IDF · Logistic Regression
      </footer>
    </div>
  );
}
