// src/pages/AIChat.jsx
import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { supabase } from "./supabaseClient";

export default function AIChat() {
  const { user } = useAuth();
  const [assistant, setAssistant] = useState("aria");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => { loadHistory(); }, []);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  async function loadHistory() {
    const { data } = await supabase
      .from("ai_messages")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true });
    if (data) setMessages(data);
  }

  async function saveMessage(sender, text) {
    await supabase.from("ai_messages").insert({ user_id: user.id, sender, assistant_used: assistant, text });
  }

  async function handleSend() {
    if (!input.trim() || sending) return;
    const userText = input;
    setMessages((prev) => [...prev, { sender: "user", text: userText }]);
    setInput("");
    setSending(true);
    await saveMessage("user", userText);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userText, assistant })
      });
      const data = await response.json();
      const reply = data.reply || "Sorry, I couldn't respond.";
      setMessages((prev) => [...prev, { sender: "assistant", text: reply }]);
      await saveMessage("assistant", reply);
    } catch (e) {
      setMessages((prev) => [...prev, { sender: "assistant", text: "Sorry, I couldn't respond. Please try again." }]);
    } finally {
      setSending(false);
    }
  }

  const isAria = assistant === "aria";

  return (
    <div className="page" style={{ display: "flex", flexDirection: "column", height: "100vh", paddingBottom: 16 }}>
      <div className="topbar">
        <Link to="/" className="back-link">← Back</Link>
        <span style={{ color: isAria ? "#E8956A" : "#7AAED4", fontWeight: 700 }}>
          {isAria ? "🌸 Aria" : "⚡ Nova"}
        </span>
        <span style={{ color: "var(--text-dim)", fontSize: 13, cursor: "pointer" }} onClick={() => setAssistant(isAria ? "nova" : "aria")}>
          Switch
        </span>
      </div>

      <div style={{ flex: 1, overflowY: "auto" }}>
        {messages.map((m, i) => (
          <div key={i} className={`chat-bubble ${m.sender === "user" ? "chat-user" : "chat-ai"}`}>
            {m.text}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
        <input
          className="input" style={{ marginBottom: 0 }}
          placeholder={`Message ${isAria ? "Aria" : "Nova"}...`}
          value={input} onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
        />
        <button className="btn" style={{ width: 60 }} onClick={handleSend} disabled={sending}>→</button>
      </div>
    </div>
  );
}
