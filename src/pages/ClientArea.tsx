import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "../lib/auth";
import { getSupabase } from "../integrations/supabase/client";
import type { Client } from "../lib/supabase-service";

const clientInfo: Record<string, { name: string; company: string; email: string; phone: string; value: number }> = {
  unna: { name: "Gabriela Pedrosa", company: "Unna Estética", email: "gabriela@unnaestetica.com.br", phone: "(31) 99999-0001", value: 997 },
  karlos: { name: "Karlos Edwards", company: "Karlos Edwards", email: "karlos@email.com", phone: "(31) 98026-4386", value: 500 },
};

export function ClientArea() {
  const { slug } = useParams<{ slug: string }>();
  const nav = useNavigate();
  const { user, logout } = useAuth();
  const [client, setClient] = useState<Client | null>(null);

  // Redireciona se cliente tentar acessar outro cliente
  useEffect(() => {
    if (user?.role === "client" && user.clientSlug !== slug) {
      nav(`/cliente/${user.clientSlug}`, { replace: true });
    }
  }, [user, slug, nav]);

  useEffect(() => {
    const info = clientInfo[slug || ""];
    if (!info) { nav("/login"); return; }
    getSupabase()
      .from("clients")
      .select("*")
      .eq("email", info.email)
      .single()
      .then(({ data }) => setClient(data as Client | null))
      .catch(console.error);
  }, [slug, nav]);

  const info = clientInfo[slug || ""];
  if (!info) return null;

  const handleLogout = () => {
    logout();
    nav("/");
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <header className="border-b border-white/5">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-matrix font-bold tracking-widest text-sm">PORTAL MATRIX</span>
            <span className="text-[10px] text-white/30">|</span>
            <span className="text-sm text-white font-bold">{info.name}</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs text-white/20">{info.company}</span>
            <button onClick={handleLogout} className="text-xs text-white/30 hover:text-white transition-colors">Sair</button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-6">
            <p className="text-[10px] text-white/30 uppercase font-bold tracking-widest mb-1">Investimento</p>
            <p className="text-3xl font-bold text-matrix">R$ {info.value}</p>
            <p className="text-xs text-white/20 mt-1">mensal</p>
          </div>
          <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-6">
            <p className="text-[10px] text-white/30 uppercase font-bold tracking-widest mb-1">Campanha</p>
            <p className="text-3xl font-bold text-emerald-400">Ativa</p>
            <p className="text-xs text-white/20 mt-1">Meta AI monitorando</p>
          </div>
          <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-6">
            <p className="text-[10px] text-white/30 uppercase font-bold tracking-widest mb-1">Status</p>
            <p className="text-3xl font-bold text-emerald-400">Ativo</p>
          </div>
          <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-6">
            <p className="text-[10px] text-white/30 uppercase font-bold tracking-widest mb-1">Contato</p>
            <p className="text-lg font-bold text-white truncate">{info.phone}</p>
          </div>
        </div>

        <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-8 text-center">
          <p className="text-white/40 text-sm mb-2">📊 Sua campanha está sendo monitorada pela Meta AI em tempo real.</p>
          <p className="text-[10px] text-matrix uppercase tracking-widest">Relatórios detalhados em breve</p>
        </div>

        <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-6">
          <h3 className="text-sm font-bold text-white/60 mb-4">📋 Dados do Cliente</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between py-2 border-b border-white/5">
              <span className="text-white/40">Nome</span>
              <span className="text-white">{info.name}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-white/5">
              <span className="text-white/40">Email</span>
              <span className="text-white">{info.email}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-white/5">
              <span className="text-white/40">Telefone</span>
              <span className="text-white">{info.phone}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-white/40">Plano</span>
              <span className="text-emerald-400 font-bold">R$ {info.value}/mês</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
