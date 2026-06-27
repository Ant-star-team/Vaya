// src/pages/Dashboard.jsx
import React from "react";
import { Link } from "react-router-dom";
import { supabase } from "./supabaseClient";

const CARDS = [
  { title: "Health", icon: "💪", to: "/health", desc: "Track vitals & medication" },
  { title: "Finance", icon: "💰", to: "/finance", desc: "Spending & savings" },
  { title: "Goals", icon: "🎯", to: "/goals", desc: "Track your progress" },
  { title: "Translator", icon: "🌐", to: "/translator", desc: "15 free translations today" },
  { title: "Talk to Aria/Nova", icon: "🤖", to: "/chat", desc: "Your AI companion" },
  { title: "Go Premium", icon: "✦", to: "/premium", desc: "Unlock unlimited everything" }
];

export default function Dashboard() {
  return (
    <div className="page">
      <h1 className="brand-title" style={{ fontSize: 26 }}>Welcome back</h1>
      <p style={{ color: "var(--text-dim)", marginBottom: 28 }}>What would you like to do today?</p>

      {CARDS.map((c) => (
        <Link key={c.title} to={c.to} className="card">
          <span className="card-icon">{c.icon}</span>
          <div>
            <div className="card-title">{c.title}</div>
            <div className="card-desc">{c.desc}</div>
          </div>
        </Link>
      ))}

      <p
        style={{ textAlign: "center", color: "var(--text-dim)", fontSize: 13, marginTop: 24, cursor: "pointer" }}
        onClick={() => supabase.auth.signOut()}
      >
        Sign Out
      </p>
    </div>
  );
}
