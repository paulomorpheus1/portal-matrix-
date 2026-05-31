import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { Link } from "react-router-dom";

export function Login() {
  const nav = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const ok = await login(email, password);
      if (!ok) {
        setError("Email ou senha inválidos");
        setLoading(false);
        return;
      }
      // Redireciona baseado no papel
      const saved = localStorage.getItem("portal_user");
      const user = saved ? JSON.parse(saved) : null;
      if (user?.role === "admin") {
        nav("/admin");
      } else if (user?.clientSlug) {
        nav(`/cliente/${user.clientSlug}`);
      }
    } catch {
      setError("Erro ao fazer login");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link to="/" className="text-matrix font-bold tracking-widest text-lg block mb-2">PORTAL MATRIX</Link>
          <p className="text-sm text-white/30">Acesse sua conta</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seu@email.com"
            required
            className="w-full h-14 bg-white/5 border border-white/10 rounded-2xl px-6 text-white focus:outline-none focus:border-matrix/50 text-sm"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="senha"
            required
            className="w-full h-14 bg-white/5 border border-white/10 rounded-2xl px-6 text-white focus:outline-none focus:border-matrix/50 text-sm"
          />

          {error && <p className="text-red-400 text-xs text-center">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-14 bg-matrix text-black font-bold rounded-2xl hover:bg-matrix/80 transition-all disabled:opacity-40 text-sm"
          >
            {loading ? "ENTRANDO..." : "ENTRAR"}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-white/5 text-center">
          <p className="text-[10px] text-white/20 mb-2">Primeira vez? Fale conosco</p>
          <p className="text-[10px] text-white/20">contato@portalmatrix.com.br</p>
        </div>
      </div>
    </div>
  );
}
