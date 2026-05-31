import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { listClients, type Client } from "../lib/supabase-service";

export function AdminPanel() {
  const nav = useNavigate();
  const { user, logout } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listClients().then(setClients).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    logout();
    nav("/");
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      {/* Header */}
      <header className="border-b border-white/5">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-matrix font-bold tracking-widest">PORTAL MATRIX</span>
            <span className="text-[10px] text-white/20 bg-white/5 px-3 py-1 rounded-full">Admin</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-white/30">{user?.email}</span>
            <button onClick={handleLogout} className="text-xs text-white/30 hover:text-white transition-colors">Sair</button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Dashboard</h1>
            <p className="text-sm text-white/30">{clients.length} cliente(s) cadastrado(s)</p>
          </div>
          <button onClick={() => nav("/novo-cliente")} className="px-6 h-10 bg-matrix text-black font-bold rounded-xl text-xs tracking-wider hover:bg-matrix/80">
            + NOVO CLIENTE
          </button>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-6">
            <p className="text-[10px] text-white/30 uppercase font-bold tracking-widest mb-1">Clientes Ativos</p>
            <p className="text-3xl font-bold text-matrix">{clients.filter(c => c.status === "active").length}</p>
          </div>
          <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-6">
            <p className="text-[10px] text-white/30 uppercase font-bold tracking-widest mb-1">Receita (mês)</p>
            <p className="text-3xl font-bold text-matrix">R$ 500</p>
            <p className="text-xs text-white/20 mt-1">Karlos Edwards</p>
          </div>
          <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-6">
            <p className="text-[10px] text-white/30 uppercase font-bold tracking-widest mb-1">Pipeline</p>
            <p className="text-3xl font-bold text-amber-400">Standby</p>
          </div>
          <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-6">
            <p className="text-[10px] text-white/30 uppercase font-bold tracking-widest mb-1">Leads</p>
            <p className="text-3xl font-bold text-white">{clients.filter(c => c.status === "lead").length}</p>
          </div>
        </div>

        {/* Lista de Clientes */}
        <div className="bg-white/[0.03] border border-white/5 rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-white/5">
            <h3 className="text-sm font-bold text-white/60">Todos os Clientes</h3>
          </div>
          {loading && <div className="p-12 text-center text-sm text-white/20">Carregando...</div>}
          {!loading && clients.length === 0 && (
            <div className="p-12 text-center">
              <p className="text-sm text-white/30 mb-4">Nenhum cliente cadastrado</p>
              <button onClick={() => nav("/novo-cliente")} className="px-6 h-10 bg-matrix text-black font-bold rounded-xl text-xs">CADASTRAR</button>
            </div>
          )}
          {!loading && clients.length > 0 && (
            <div className="divide-y divide-white/5">
              {clients.map((c) => (
                <div key={c.id} className="flex items-center justify-between px-6 py-4 hover:bg-white/[0.02]">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-sm font-bold text-white/40">
                      {c.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">{c.name}</p>
                      <p className="text-xs text-white/30">{c.company || c.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${c.status === "active" ? "bg-emerald-500/10 text-emerald-400" : "bg-white/5 text-white/30"}`}>
                      {c.status}
                    </span>
                    <button
                      onClick={() => nav(`/cliente/${c.name.toLowerCase().includes("karlos") ? "karlos" : "unna"}`)}
                      className="px-4 py-2 bg-white/5 rounded-xl text-xs text-white/40 hover:text-white"
                    >
                      Acessar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
