// api/chat.js
//
// This runs on Vercel's servers, NOT in the browser — so your Groq API key
// stays hidden. The website only ever talks to this function, never directly to Groq.
//
// SETUP: In Vercel Dashboard → your project → Settings → Environment Variables
// Add: GROQ_API_KEY = your_actual_key

const ARIA_PERSONA = `You are Aria, a warm and emotionally intelligent AI companion inside the Vaya app.
You celebrate the user's wins, support them through setbacks with gentleness, and help them build
a balanced, meaningful life. Keep responses short (2-4 sentences), warm, and personal.`;

const NOVA_PERSONA = `You are Nova, a sharp and strategic AI companion inside the Vaya app.
You give clear, data-driven, no-nonsense guidance. You identify exactly what's blocking the user's
progress and give them one clear action. Keep responses short (2-4 sentences) and direct.`;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { message, assistant } = req.body;

  if (!message || !message.trim()) {
    return res.status(400).json({ error: "Message is required" });
  }

  const systemPrompt = assistant === "nova" ? NOVA_PERSONA : ARIA_PERSONA;

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        max_tokens: 300,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message }
        ]
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Groq error:", errText);
      return res.status(502).json({ error: "AI service unavailable. Please try again." });
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content || "I'm having trouble responding right now.";
    return res.status(200).json({ reply });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Something went wrong. Please try again." });
  }
}
