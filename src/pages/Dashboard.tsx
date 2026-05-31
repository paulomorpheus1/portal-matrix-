import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Layout } from "../components/Layout";
import { StatsCard } from "../components/StatsCard";
import { JarvisStatus } from "../components/JarvisStatus";
import { listClients, type Client } from "../lib/supabase-service";

export function Dashboard() {
  const nav = useNavigate();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listClients()
      .then(setClients)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const activeClients = clients.filter((c) => c.status === "active");
  const monthlyRevenue = activeClients.reduce((sum, c) => {
    const meta = c.metadata as Record<string, unknown>;
    return sum + ((meta?.monthly_value as number) || 0);
  }, 0);

  return (
    <Layout>
      <div className="max-w-5xl space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Agência Portal Matrix</h1>
          <p className="text-sm text-white/30">Painel de operações — Jarvis Core</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatsCard label="Clientes Ativos" value={String(activeClients.length)} sub={loading ? "carregando..." : `${clients.length} total`} />
          <StatsCard label="Conteúdo Gerado" value="0" sub="hoje" />
          <StatsCard label="Pipeline Status" value="Standby" color="text-amber-400" />
          <StatsCard label="Receita (mês)" value={monthlyRevenue > 0 ? `R$ ${monthlyRevenue}` : "R$ 0"} sub={monthlyRevenue > 0 ? "recorrente" : "pendente"} />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <JarvisStatus />
          <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-white/60 mb-4 tracking-wider">📋 Clientes</h3>
            {loading && <p className="text-sm text-white/20">carregando...</p>}
            {!loading && clients.length === 0 && (
              <div className="text-center py-6">
                <p className="text-sm text-white/30 mb-3">Nenhum cliente cadastrado</p>
                <button onClick={() => nav("/novo-cliente")} className="px-6 h-10 bg-matrix text-black font-bold rounded-xl text-xs tracking-wider hover:bg-matrix/80">
                  CADASTRAR PRIMEIRO CLIENTE
                </button>
              </div>
            )}
            {!loading && clients.length > 0 && (
              <div className="space-y-2">
                {clients.map((c) => (
                  <div key={c.id} className="flex items-center justify-between py-2 px-3 rounded-xl bg-white/5">
                    <div>
                      <p className="text-sm font-bold text-white">{c.name}</p>
                      <p className="text-[10px] text-white/30">{c.company ?? c.email}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${c.status === "active" ? "bg-emerald-500/10 text-emerald-400" : "bg-white/5 text-white/30"}`}>
                      {c.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
