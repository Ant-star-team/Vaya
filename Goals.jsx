// src/pages/Goals.jsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { supabase } from "./supabaseClient";

export default function Goals() {
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => { loadGoals(); }, []);

  async function loadGoals() {
    setLoading(true);
    const { data, error } = await supabase
      .from("goals")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) setError("Couldn't load your goals.");
    else setGoals(data);
    setLoading(false);
  }

  async function handleAdd() {
    if (!title.trim()) { setError("Please enter a goal title."); return; }
    setError("");

    const { error } = await supabase
      .from("goals")
      .insert({ user_id: user.id, title, progress: 0, status: "active" });

    if (error) setError("Couldn't save. Please try again.");
    else { setTitle(""); loadGoals(); }
  }

  async function bumpProgress(goal) {
    const newProgress = Math.min(goal.progress + 10, 100);
    await supabase
      .from("goals")
      .update({ progress: newProgress, status: newProgress >= 100 ? "completed" : "active" })
      .eq("id", goal.id);
    loadGoals();
  }

  return (
    <div className="page">
      <div className="topbar">
        <Link to="/" className="back-link">← Back</Link>
      </div>
      <h2 className="brand-title" style={{ fontSize: 22, marginBottom: 20 }}>Your Goals</h2>

      <input className="input" placeholder="What do you want to achieve?" value={title} onChange={(e) => setTitle(e.target.value)} />
      {error && <p style={{ color: "#ff8080", fontSize: 13, marginBottom: 10 }}>{error}</p>}
      <button className="btn" onClick={handleAdd}>Add Goal</button>

      <div style={{ marginTop: 24 }}>
        {loading ? (
          <p className="empty-state">Loading...</p>
        ) : goals.length === 0 ? (
          <p className="empty-state">No goals yet. Add your first one above.</p>
        ) : (
          goals.map((g) => (
            <div key={g.id} className="card" style={{ cursor: "pointer", flexDirection: "column", alignItems: "stretch" }} onClick={() => bumpProgress(g)}>
              <div style={{ fontWeight: 700, marginBottom: 10 }}>{g.title}</div>
              <div style={{ height: 6, background: "rgba(255,255,255,0.1)", borderRadius: 3, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${g.progress}%`, background: "var(--gold)" }} />
              </div>
              <div style={{ color: "var(--text-dim)", fontSize: 11, marginTop: 8, textTransform: "capitalize" }}>
                {g.progress}% · {g.status} · tap to update
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
