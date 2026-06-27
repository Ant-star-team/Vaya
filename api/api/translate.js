// api/translate.js
//
// Same security principle as chat.js — the Groq key lives only here, on the server.

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { text, fromLang, toLang } = req.body;

  if (!text || !text.trim()) {
    return res.status(400).json({ error: "Text is required" });
  }

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        max_tokens: 500,
        messages: [{
          role: "user",
          content: `Translate the following text from ${fromLang} to ${toLang}. Return ONLY the translated text, nothing else — no explanations, no labels, no quotation marks.\n\nText:\n${text}`
        }]
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Groq error:", errText);
      return res.status(502).json({ error: "Translation service unavailable." });
    }

    const data = await response.json();
    const translatedText = data.choices?.[0]?.message?.content || "Translation failed.";
    return res.status(200).json({ translatedText });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Something went wrong. Please try again." });
  }
}

