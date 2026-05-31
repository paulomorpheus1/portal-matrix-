import { useState, useRef, useEffect } from "react";
import { useAuth } from "../lib/auth";
import { useNavigate } from "react-router-dom";

interface ChatMsg {
  role: "user" | "jarvis";
  text: string;
  provider?: string;
}

export function JarvisTerminal() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [input, setInput] = useState("");
  const [msgs, setMsgs] = useState<ChatMsg[]>([
    { role: "jarvis", text: "Jarvis online. Pronto para agir." },
  ]);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs]);

  const send = async () => {
    const msg = input.trim();
    if (!msg || loading) return;
    setInput("");
    setMsgs((p) => [...p, { role: "user", text: msg }]);
    setLoading(true);

    try {
      const history = msgs
        .filter((m) => m.role !== "system")
        .slice(-10)
        .map((m) => ({ role: m.role === "jarvis" ? "assistant" : "user", content: m.text }));

      const r = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msg, history }),
      });
      const data = await r.json();
      if (data.response) {
        setMsgs((p) => [...p, { role: "jarvis", text: data.response, provider: data.provider }]);
      } else {
        setMsgs((p) => [...p, { role: "jarvis", text: `[${data.error || "erro desconhecido"}]` }]);
      }
    } catch {
      setMsgs((p) => [...p, { role: "jarvis", text: "[Erro de conexao com o servidor]" }]);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-6 h-14 border-b border-white/5">
        <div className="flex items-center gap-3">
          <span className="text-matrix font-bold tracking-widest text-sm">JARVIS</span>
          <span className="w-2 h-2 rounded-full bg-matrix animate-pulse" />
          <span className="text-[10px] text-white/20 uppercase tracking-widest">{user?.name || "Terminal"}</span>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => nav("/admin")} className="text-[11px] text-white/30 hover:text-white/60 transition-colors tracking-wider">
            &larr; DASHBOARD
          </button>
          <button onClick={logout} className="text-[11px] text-red-400/40 hover:text-red-400 transition-colors tracking-wider">
            SAIR
          </button>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-4 max-w-3xl mx-auto w-full">
        {msgs.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] rounded-2xl px-5 py-3 ${
                m.role === "user"
                  ? "bg-matrix/10 border border-matrix/20 text-white"
                  : "bg-white/5 border border-white/10 text-white/80"
              }`}
            >
              <div className="text-[11px] mb-1 tracking-wider opacity-40">
                {m.role === "user" ? "VOCE" : "JARVIS"}
                {m.provider && <span className="ml-2 text-matrix/40">via {m.provider}</span>}
              </div>
              <div className="text-sm leading-relaxed whitespace-pre-wrap break-words">{m.text}</div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white/5 border border-white/10 rounded-2xl px-5 py-3">
              <div className="flex gap-1.5">
                <span className="w-2 h-2 bg-matrix/60 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-2 h-2 bg-matrix/60 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-2 h-2 bg-matrix/60 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t border-white/5 p-4">
        <div className="max-w-3xl mx-auto w-full flex gap-3">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Comando, pergunta ou missao..."
            className="flex-1 h-12 bg-white/5 border border-white/10 rounded-2xl px-5 text-white placeholder-white/20 focus:outline-none focus:border-matrix/40 text-sm"
          />
          <button
            onClick={send}
            disabled={loading || !input.trim()}
            className="px-6 h-12 bg-matrix text-black font-bold rounded-2xl hover:bg-matrix/80 transition-all disabled:opacity-30 text-sm tracking-wider"
          >
            ENVIAR
          </button>
        </div>
      </div>
    </div>
  );
}
