// src/pages/Finance.jsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { supabase } from "./supabaseClient";

export default function Finance() {
  const { user } = useAuth();
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("expense");
  const [note, setNote] = useState("");
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => { loadTransactions(); }, []);

  async function loadTransactions() {
    setLoading(true);
    const { data, error } = await supabase
      .from("finance_transactions")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) setError("Couldn't load your transactions.");
    else setTransactions(data);
    setLoading(false);
  }

  async function handleAdd() {
    const parsed = parseFloat(amount);
    if (isNaN(parsed) || parsed <= 0) { setError("Please enter a valid number greater than 0."); return; }
    setError("");

    const { error } = await supabase
      .from("finance_transactions")
      .insert({ user_id: user.id, amount: parsed, currency: "USD", category, note });

    if (error) setError("Couldn't save. Please try again.");
    else { setAmount(""); setNote(""); loadTransactions(); }
  }

  const total = transactions.reduce((sum, t) => sum + (t.category === "income" ? Number(t.amount) : -Number(t.amount)), 0);

  return (
    <div className="page">
      <div className="topbar">
        <Link to="/" className="back-link">← Back</Link>
      </div>
      <h2 className="brand-title" style={{ fontSize: 22 }}>Finance Tracker</h2>
      <p style={{ color: "var(--gold)", fontWeight: 700, marginBottom: 20 }}>
        Balance: {total >= 0 ? "+" : ""}{total.toFixed(2)}
      </p>

      <input className="input" placeholder="Amount (e.g. 45.50)" value={amount} onChange={(e) => setAmount(e.target.value)} type="number" />

      <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
        {["expense", "income", "savings"].map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            style={{
              flex: 1, padding: 10, borderRadius: 6, border: "1px solid rgba(201,168,76,0.25)",
              background: category === c ? "var(--gold)" : "transparent",
              color: category === c ? "var(--ink)" : "var(--text-dim)",
              fontWeight: category === c ? 700 : 400, textTransform: "capitalize", cursor: "pointer", fontSize: 12
            }}
          >
            {c}
          </button>
        ))}
      </div>

      <input className="input" placeholder="Note (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
      {error && <p style={{ color: "#ff8080", fontSize: 13, marginBottom: 10 }}>{error}</p>}
      <button className="btn" onClick={handleAdd}>Save Transaction</button>

      <div style={{ marginTop: 24 }}>
        {loading ? (
          <p className="empty-state">Loading...</p>
        ) : transactions.length === 0 ? (
          <p className="empty-state">No transactions yet.</p>
        ) : (
          transactions.map((t) => (
            <div key={t.id} className="entry-row">
              <div style={{ fontWeight: 700, color: t.category === "income" ? "#7AAED4" : "#E8956A" }}>
                {t.category === "income" ? "+" : "-"}{Number(t.amount).toFixed(2)} {t.currency}
              </div>
              <div style={{ color: "var(--text-dim)", fontSize: 12, marginTop: 2, textTransform: "capitalize" }}>
                {t.category}{t.note ? ` · ${t.note}` : ""}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
