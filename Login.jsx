// src/pages/Login.jsx
import React, { useState } from "react";
import { supabase } from "./supabaseClient";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isSignup, setIsSignup] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);
    try {
      if (isSignup) {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { data: { name } }
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      // Navigation happens automatically — AuthContext detects the session change
    } catch (err) {
      setError(friendlyError(err.message));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page" style={{ display: "flex", flexDirection: "column", justifyContent: "center", minHeight: "100vh" }}>
      <h1 className="brand-title" style={{ fontSize: 48, textAlign: "center" }}>
        V<span className="gold">aya</span>
      </h1>
      <p style={{ textAlign: "center", color: "var(--gold)", fontStyle: "italic", marginBottom: 36 }}>
        Every Life. Understood.
      </p>

      <form onSubmit={handleSubmit}>
        {isSignup && (
          <input className="input" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
        )}
        <input className="input" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="input" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />

        {error && <p style={{ color: "#ff8080", fontSize: 13, marginBottom: 12 }}>{error}</p>}

        <button className="btn" type="submit" disabled={loading}>
          {loading ? "Please wait..." : isSignup ? "Create Account" : "Log In"}
        </button>
      </form>

      <p
        style={{ textAlign: "center", color: "var(--text-dim)", fontSize: 13, marginTop: 20, cursor: "pointer" }}
        onClick={() => setIsSignup(!isSignup)}
      >
        {isSignup ? "Already have an account? Log in" : "New to Vaya? Create an account"}
      </p>
    </div>
  );
}

function friendlyError(message) {
  if (message.includes("already registered")) return "That email is already registered. Try logging in instead.";
  if (message.includes("Invalid login")) return "Incorrect email or password.";
  if (message.includes("Password should be")) return "Password should be at least 6 characters.";
  return "Something went wrong. Please try again.";
}
