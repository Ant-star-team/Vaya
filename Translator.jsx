// src/pages/Translator.jsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { supabase } from "./supabaseClient";

const LANGUAGES = ["English", "Hindi", "Arabic", "Spanish", "French", "Portuguese", "Bengali",
  "Indonesian", "Russian", "Japanese", "Chinese", "Swahili", "Tamil", "Urdu", "German",
  "Vietnamese", "Thai", "Punjabi", "Hausa", "Ukrainian", "Korean", "Turkish", "Filipino", "Amharic"];

const FREE_LIMIT = 15;

export default function Translator() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [fromLang, setFromLang] = useState("English");
  const [toLang, setToLang] = useState("Hindi");
  const [inputText, setInputText] = useState("");
  const [outputText, setOutputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [usedToday, setUsedToday] = useState(0);

  async function checkAndIncrementUsage() {
    const today = new Date().toISOString().split("T")[0];

    const { data: existing } = await supabase
      .from("translator_usage")
      .select("*")
      .eq("user_id", user.id)
      .single();

    if (!existing) {
      await supabase.from("translator_usage").insert({
        user_id: user.id, daily_count: 1, last_reset_date: today, total_lifetime: 1
      });
      setUsedToday(1);
      return true;
    }

    if (existing.last_reset_date !== today) {
      await supabase.from("translator_usage").update({
        daily_count: 1, last_reset_date: today, total_lifetime: existing.total_lifetime + 1
      }).eq("user_id", user.id);
      setUsedToday(1);
      return true;
    }

    if (existing.daily_count >= FREE_LIMIT) {
      setUsedToday(existing.daily_count);
      return false;
    }

    await supabase.from("translator_usage").update({
      daily_count: existing.daily_count + 1, total_lifetime: existing.total_lifetime + 1
    }).eq("user_id", user.id);
    setUsedToday(existing.daily_count + 1);
    return true;
  }

  async function handleTranslate() {
    if (!inputText.trim()) return;

    const allowed = await checkAndIncrementUsage();
    if (!allowed) { setShowPaywall(true); return; }

    setLoading(true);
    try {
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: inputText, fromLang, toLang })
      });
      const data = await response.json();
      setOutputText(data.translatedText || "Translation failed.");
    } catch (e) {
      setOutputText("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <div className="topbar">
        <Link to="/" className="back-link">← Back</Link>
        <span style={{ fontSize: 12, color: "var(--text-dim)" }}>{usedToday} / {FREE_LIMIT} today</span>
      </div>
      <h2 className="brand-title" style={{ fontSize: 22, marginBottom: 20 }}>Vaya Translator</h2>

      <div style={{ display: "flex", gap: 10, marginBottom: 10 }}>
        <select className="input" value={fromLang} onChange={(e) => setFromLang(e.target.value)} style={{ flex: 1 }}>
          {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
        <select className="input" value={toLang} onChange={(e) => setToLang(e.target.value)} style={{ flex: 1 }}>
          {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
      </div>

      <textarea
        className="input" rows={4} placeholder="Type your message..."
        value={inputText} onChange={(e) => setInputText(e.target.value)}
      />

      <button className="btn" onClick={handleTranslate} disabled={loading}>
        {loading ? "Translating..." : "Translate →"}
      </button>

      <textarea
        className="input" rows={4} readOnly value={outputText}
        placeholder="Translation will appear here..." style={{ marginTop: 16, color: "var(--gold-light)" }}
      />

      {showPaywall && (
        <div className="modal-overlay">
          <div className="modal-box">
            <div style={{ fontSize: 40, marginBottom: 12 }}>🔒</div>
            <h3 style={{ marginBottom: 10 }}>You've used your 15 free translations</h3>
            <p style={{ color: "var(--text-dim)", fontSize: 13, marginBottom: 20 }}>
              Upgrade to Premium for unlimited translations across all 24 languages.
            </p>
            <button className="btn" onClick={() => { setShowPaywall(false); navigate("/premium"); }}>
              Upgrade to Premium
            </button>
            <p style={{ marginTop: 12, color: "var(--text-dim)", cursor: "pointer" }} onClick={() => setShowPaywall(false)}>
              Maybe later
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
