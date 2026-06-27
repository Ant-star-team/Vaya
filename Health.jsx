// src/pages/Health.jsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { supabase } from "./supabaseClient";

export default function Health() {
  const { user } = useAuth();
  const [value, setValue] = useState("");
  const [notes, setNotes] = useState("");
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => { loadEntries(); }, []);

  async function loadEntries() {
    setLoading(true);
    const { data, error } = await supabase
      .from("health_entries")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) setError("Couldn't load your entries. Check your connection.");
    else setEntries(data);
    setLoading(false);
  }

  async function handleAdd() {
    if (!value.trim()) { setError("Please enter a value before saving."); return; }
    setError("");

    const { error } = await supabase
      .from("health_entries")
      .insert({ user_id: user.id, type: "vitals", value, notes });

    if (error) setError("Couldn't save. Please try again.");
    else { setValue(""); setNotes(""); loadEntries(); }
  }

  return (
    <div className="page">
      <div className="topbar">
        <Link to="/" className="back-link">← Back</Link>
      </div>
      <h2 className="brand-title" style={{ fontSize: 22, marginBottom: 20 }}>Health Tracker</h2>

      <input className="input" placeholder="Value (e.g. 120/80, 70kg)" value={value} onChange={(e) => setValue(e.target.value)} />
      <input className="input" placeholder="Notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} />
      {error && <p style={{ color: "#ff8080", fontSize: 13, marginBottom: 10 }}>{error}</p>}
      <button className="btn" onClick={handleAdd}>Save Entry</button>

      <div style={{ marginTop: 24 }}>
        {loading ? (
          <p className="empty-state">Loading...</p>
        ) : entries.length === 0 ? (
          <p className="empty-state">No entries yet. Add your first one above.</p>
        ) : (
          entries.map((item) => (
            <div key={item.id} className="entry-row">
              <div style={{ fontWeight: 600 }}>{item.value}</div>
              {item.notes && <div style={{ color: "var(--text-dim)", fontSize: 12, marginTop: 2 }}>{item.notes}</div>}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
