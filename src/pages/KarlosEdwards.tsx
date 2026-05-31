import { useEffect, useState } from "react";
import { Layout } from "../components/Layout";
import { StatsCard } from "../components/StatsCard";
import { getSupabase } from "../integrations/supabase/client";
import type { Client } from "../lib/supabase-service";

const FB_TOKEN = "EAAZCtIYhlYMIBRSumiI1LsQ7i6EupMWZBUuPWdDXpD9BALRiFBlw6mSWdFzRIQUXZCBMOkdU3u8UJZAcFr7ZCuOi1AHzoYdVZBgvVHJ1sujJf8FWkFju0bFGwDCFVKIuAKEXBb1uybBKehGWQUU9KRuXduaH7zYpZBEQZC692hMtzIvgKl7SUAiV40JqJCBmfriNdAZDZD";

export function KarlosEdwards() {
  const [client, setClient] = useState<Client | null>(null);

  useEffect(() => {
    getSupabase()
      .from("clients")
      .select("*")
      .ilike("name", "%Karlos%")
      .single()
      .then(({ data }) => setClient(data as Client | null))
      .catch(console.error);
  }, []);

  const name = client?.name ?? "Karlos Edwards";
  const email = client?.email ?? "karlos@email.com";
  const monthlyValue = ((client?.metadata as Record<string, unknown>)?.monthly_value as number) ?? 500;

  return (
    <Layout>
      <div className="max-w-5xl space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">{name}</h1>
            <p className="text-sm text-white/30">Cliente • R$ {monthlyValue}/mês</p>
          </div>
          <div className="px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
            <span className="text-emerald-400 text-[10px] font-bold uppercase tracking-widest">Ativo</span>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatsCard label="Investimento" value={`R$ ${monthlyValue}`} sub="mensalidade" />
          <StatsCard label="Campanha" value="Ativa" color="text-emerald-400" sub="Meta AI monitorando" />
          <StatsCard label="Status" value="Ativo" color="text-emerald-400" sub="pipeline operacional" />
          <StatsCard label="Contato" value={email} sub="email" />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <CampanhaCard token={FB_TOKEN} />
          <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-white/60 mb-4 tracking-wider">📋 Informações</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-white/5">
                <span className="text-white/40">Cliente</span>
                <span className="text-white">{name}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/5">
                <span className="text-white/40">Email</span>
                <span className="text-white">{email}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/5">
                <span className="text-white/40">Investimento</span>
                <span className="text-emerald-400 font-bold">R$ {monthlyValue}/mês</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-white/40">Entrada</span>
                <span className="text-white">Maio 2026</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-6 text-center">
          <p className="text-sm text-white/30">Meta AI está monitorando a campanha em tempo real no Gerenciador de Anúncios.</p>
          <p className="text-[10px] text-matrix mt-2 uppercase tracking-widest">Dados do Meta Marketing API aparecem automaticamente acima</p>
        </div>
      </div>
    </Layout>
  );
}

function CampanhaCard({ token }: { token: string }) {
  const [insights, setInsights] = useState<Record<string, string> | null>(null);

  useEffect(() => {
    fetch(
      `https://graph.facebook.com/v25.0/me?fields=adaccounts{name,account_id,campaigns{name,ads{id,insights{impressions,reach,spend,clicks}}}}&access_token=${token}`
    )
      .then((r) => r.json())
      .then((data) => {
        if (data?.adaccounts?.data?.[0]?.campaigns?.data?.[0]?.ads?.data?.[0]?.insights?.data?.[0]) {
          const i = data.adaccounts.data[0].campaigns.data[0].ads.data[0].insights.data[0];
          setInsights({
            impressions: i.impressions ?? "—",
            reach: i.reach ?? "—",
            spend: i.spend ?? "—",
            clicks: i.clicks ?? "—",
          });
        }
      })
      .catch(() => {});
  }, [token]);

  return (
    <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-6">
      <h3 className="text-sm font-bold text-white/60 mb-4 tracking-wider">📊 Campanha</h3>
      {!insights && (
        <p className="text-sm text-white/20">Aguardando dados da Meta AI...</p>
      )}
      {insights && (
        <div className="space-y-4">
          {[
            { label: "Impressões", value: insights.impressions },
            { label: "Alcance", value: insights.reach },
            { label: "Cliques", value: insights.clicks },
            { label: "Gasto (USD)", value: `$${insights.spend}` },
          ].map((m) => (
            <div key={m.label} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
              <span className="text-sm text-white/40">{m.label}</span>
              <p className="text-sm font-bold text-white">{m.value}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
