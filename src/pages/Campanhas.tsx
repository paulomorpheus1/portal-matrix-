import { useState } from "react";
import { Layout } from "../components/Layout";
import { StatsCard } from "../components/StatsCard";

const defaultToken = "";

export function Campanhas() {
  const [token, setToken] = useState(defaultToken);
  const [adAccount, setAdAccount] = useState("");
  const [data, setData] = useState<null | { impressions: string; reach: string; spend: string; clicks: string }>(null);
  const [loading, setLoading] = useState(false);

  const fetchInsights = async () => {
    if (!token || !adAccount) return;
    setLoading(true);
    try {
      const res = await fetch(
        `https://graph.facebook.com/v25.0/${adAccount}/insights?fields=impressions,reach,spend,clicks&date_preset=last_7d&access_token=${token}`
      );
      const json = await res.json();
      if (json.data?.[0]) {
        setData({
          impressions: json.data[0].impressions ?? "0",
          reach: json.data[0].reach ?? "0",
          spend: json.data[0].spend ?? "0",
          clicks: json.data[0].clicks ?? "0",
        });
      }
    } catch (err) {
      console.error("Meta API error:", err);
    }
    setLoading(false);
  };

  return (
    <Layout>
      <div className="max-w-5xl space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Campanhas</h1>
          <p className="text-sm text-white/30">Monitoramento via Meta Marketing API</p>
        </div>

        <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-bold text-white/60 tracking-wider">🔌 Conectar Meta Ads</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] uppercase tracking-widest text-white/30 ml-1">Ad Account ID</label>
              <input
                value={adAccount}
                onChange={(e) => setAdAccount(e.target.value)}
                placeholder="act_XXXXXXXXX"
                className="w-full h-12 bg-white/5 border border-white/10 rounded-xl px-4 text-white text-sm focus:outline-none focus:border-matrix/50 mt-1"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-widest text-white/30 ml-1">Access Token</label>
              <input
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="EAAx..."
                type="password"
                className="w-full h-12 bg-white/5 border border-white/10 rounded-xl px-4 text-white text-sm focus:outline-none focus:border-matrix/50 mt-1"
              />
            </div>
          </div>
          <button
            onClick={fetchInsights}
            disabled={loading || !token || !adAccount}
            className="px-8 h-12 bg-matrix text-black font-bold rounded-xl hover:bg-matrix/80 transition-all disabled:opacity-40 text-sm"
          >
            {loading ? "CARREGANDO..." : "BUSCAR DADOS"}
          </button>
        </div>

        {data && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatsCard label="Impressões" value={data.impressions} />
            <StatsCard label="Alcance" value={data.reach} />
            <StatsCard label="Gasto (USD)" value={`$${data.spend}`} color="text-amber-400" />
            <StatsCard label="Cliques" value={data.clicks} />
          </div>
        )}

        <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-6 text-sm text-white/50">
          <p className="font-bold text-amber-400 mb-2">⚠️ Meta AI (Gerenciador)</p>
          <p className="leading-relaxed">
            A Meta AI está monitorando a campanha ativamente dentro do Gerenciador de Anúncios.
            Os dados aqui serão atualizados automaticamente quando a integração estiver completa.
          </p>
        </div>
      </div>
    </Layout>
  );
}
