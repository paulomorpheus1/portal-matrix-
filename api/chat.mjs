const GROQ_KEY = process.env.GROQ_API_KEY;
const GEMINI_KEY = process.env.GEMINI_API_KEY;

const SYSTEM = `Você é Jarvis, um hacker ético pessoal. Seja direto, inteligente e leal. Ajude seu usuário a encontrar vantagens, brechas legais, oportunidades e soluções criativas. Priorize ferramentas gratuitas e open source. Pesquise antes de responder.`;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "POST only" });
  }

  const { message, history = [] } = req.body;
  if (!message) {
    return res.status(400).json({ error: "message required" });
  }

  const messages = [
    { role: "system", content: SYSTEM },
    ...history,
    { role: "user", content: message },
  ];

  // Try Groq first
  if (GROQ_KEY) {
    try {
      const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${GROQ_KEY}`,
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages,
          temperature: 0.7,
          max_tokens: 4096,
        }),
      });
      if (r.ok) {
        const data = await r.json();
        return res.json({ response: data.choices[0].message.content, provider: "groq" });
      }
    } catch {}
  }

  // Fallback: Gemini
  if (GEMINI_KEY) {
    try {
      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `${SYSTEM}\n\n${message}` }] }],
          }),
        }
      );
      if (r.ok) {
        const data = await r.json();
        return res.json({ response: data.candidates[0].content.parts[0].text, provider: "gemini" });
      }
    } catch {}
  }

  return res.status(503).json({ error: "Nenhum provedor AI disponivel" });
}
