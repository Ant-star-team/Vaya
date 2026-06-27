// src/pages/Premium.jsx
//
// NOTE: Web apps can't use Apple/Google in-app purchase systems — those are
// mobile-only requirements. For a web app, Stripe is the correct, standard choice.
// This page is structured for Stripe Checkout — see README for setup.

import React from "react";
import { Link } from "react-router-dom";

const PERKS = [
  "Unlimited daily translations",
  "Unlimited Aria & Nova conversations",
  "Advanced health & finance insights",
  "Priority support"
];

export default function Premium() {
  function handleUpgrade() {
    // In production: redirect to a Stripe Checkout session created by /api/create-checkout.js
    alert("Stripe checkout goes here — see README Step for payment setup.");
  }

  return (
    <div className="page">
      <div className="topbar">
        <Link to="/" className="back-link">← Back</Link>
      </div>
      <h2 className="brand-title" style={{ fontSize: 26, marginBottom: 6 }}>Vaya Premium</h2>
      <p style={{ color: "var(--text-dim)", marginBottom: 24, fontSize: 14 }}>
        Unlimited translations, AI chats, and advanced insights.
      </p>

      <div style={{ marginBottom: 28 }}>
        {PERKS.map((p) => (
          <div key={p} style={{ display: "flex", alignItems: "center", marginBottom: 10 }}>
            <span style={{ color: "var(--gold)", marginRight: 10 }}>✦</span>
            <span style={{ color: "var(--text-mid)", fontSize: 14 }}>{p}</span>
          </div>
        ))}
      </div>

      <div style={{ border: "1px solid rgba(201,168,76,0.3)", borderRadius: 8, padding: 18, marginBottom: 12, background: "rgba(201,168,76,0.05)" }}>
        <div style={{ fontWeight: 700, fontSize: 16 }}>Vaya Premium — Monthly</div>
        <div style={{ color: "var(--gold)", fontWeight: 700, fontSize: 18, marginTop: 4 }}>$4.99/month</div>
      </div>

      <button className="btn" onClick={handleUpgrade}>Upgrade Now</button>
    </div>
  );
}
