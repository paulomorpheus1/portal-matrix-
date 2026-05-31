import { useNavigate } from "react-router-dom";

const client = {
  name: "Gabriela Pedrosa",
  empresa: "Unna Estética",
  instagram: "@unna_estetica",
  seguidores: "5.800",
  experiencia: "14+ anos",
  especialidade: "Harmonização Corporal e Estética Facial",
  atendimentos: "4.000+",
  local: "Vitória, ES",
};

export function PlanoUnna() {
  const nav = useNavigate();
  return (
    <div className="min-h-screen bg-night text-white overflow-x-hidden">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-500/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-6 py-16">
        {/* Seal */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-3 px-6 py-2 bg-white/5 border border-amber-500/20 rounded-full mb-8">
            <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse shadow-[0_0_10px_#f59e0b]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-amber-500/80">Plano de Growth — Confidencial</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-bold text-amber-500 mb-3 tracking-tight">{client.empresa}</h1>
          <p className="text-lg text-white/40 font-light">{client.name} • {client.instagram}</p>
          <p className="text-sm text-white/20 mt-2">{client.local} • {client.experiencia} de mercado</p>
        </div>

        {/* 1. Diagnóstico */}
        <Section title="01 / Diagnóstico Estratégico">
          <p className="text-white/60 mb-6 leading-relaxed">
            {client.empresa} possui <strong className="text-white">{client.seguidores} seguidores</strong> no Instagram, {client.experiencia} de atuação e <strong className="text-white">{client.atendimentos} procedimentos realizados</strong>.
            Apesar da autoridade consolidada em harmonização corporal, a operação digital opera sem estratégia estruturada.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-white/[0.03] border border-red-500/10 rounded-2xl p-6">
              <p className="text-[10px] uppercase tracking-widest text-red-400 mb-3">Gargalos</p>
              <ul className="space-y-2 text-sm text-white/50">
                <li className="flex items-start gap-2"><span className="text-red-400 mt-1">✕</span> Conteúdo sem frequência estratégica</li>
                <li className="flex items-start gap-2"><span className="text-red-400 mt-1">✕</span> Sem segmentação de funil</li>
                <li className="flex items-start gap-2"><span className="text-red-400 mt-1">✕</span> Presença apenas no Instagram</li>
                <li className="flex items-start gap-2"><span className="text-red-400 mt-1">✕</span> Nenhuma automação de marketing</li>
              </ul>
            </div>
            <div className="bg-white/[0.03] border border-emerald-500/10 rounded-2xl p-6">
              <p className="text-[10px] uppercase tracking-widest text-emerald-400 mb-3">Ativos</p>
              <ul className="space-y-2 text-sm text-white/50">
                <li className="flex items-start gap-2"><span className="text-emerald-400 mt-1">✓</span> 4.000+ clientes atendidos</li>
                <li className="flex items-start gap-2"><span className="text-emerald-400 mt-1">✓</span> Autoridade em harmonização corporal</li>
                <li className="flex items-start gap-2"><span className="text-emerald-400 mt-1">✓</span> Provas sociais reais (antes/depois)</li>
                <li className="flex items-start gap-2"><span className="text-emerald-400 mt-1">✓</span> 14 anos de mercado consolidado</li>
              </ul>
            </div>
          </div>
        </Section>

        {/* 2. Estratégia */}
        <Section title="02 / Estratégia de Growth">
          <div className="space-y-4">
            {[
              { fase: "Fase 1 — Conteúdo Inteligente", prazo: "Semanas 1-2", desc: "Jarvis analisa o perfil e gera calendário editorial baseado nos conteúdos de maior engajamento. Posts de antes/depois, educativos e cases reais em frequência otimizada: 1 post/dia + 3 stories.", color: "border-l-amber-500" },
              { fase: "Fase 2 — Distribuição Multiplataforma", prazo: "Semanas 3-4", desc: "Conteúdo adaptado e distribuído automaticamente para TikTok, Facebook, YouTube Shorts e Pinterest. Cada plataforma recebe versão otimizada do mesmo ativo.", color: "border-l-amber-500/70" },
              { fase: "Fase 3 — Funil de Conversão", prazo: "Semanas 5-8", desc: "Tráfego orgânico alimenta funil com lead magnet (Guia da Harmonização Corporal), gatilhos de urgência e CTA direto para agendamento via WhatsApp.", color: "border-l-amber-500/40" },
              { fase: "Fase 4 — Escala com Tráfego Pago", prazo: "Mês 3+", desc: "Com dados reais de conversão, ativa-se tráfego pago segmentado. Jarvis ajusta campanhas em tempo real com base nos melhores conteúdos.", color: "border-l-amber-500/20" },
            ].map((f) => (
              <div key={f.fase} className={`bg-white/[0.03] border border-white/5 border-l-4 ${f.color} rounded-2xl p-6`}>
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-bold text-white">{f.fase}</h3>
                  <span className="text-[10px] uppercase tracking-widest text-amber-500/60 bg-amber-500/10 px-3 py-1 rounded-full">{f.prazo}</span>
                </div>
                <p className="text-sm text-white/50">{f.desc}</p>
              </div>
            ))}
          </div>
        </Section>

        {/* 3. Pipeline */}
        <Section title="03 / Pipeline Jarvis">
          <div className="relative">
            <div className="absolute left-6 top-0 bottom-0 w-px bg-gradient-to-b from-amber-500 via-amber-500/30 to-transparent" />
            <div className="space-y-8">
              {[
                { etapa: "DETECT", desc: "Varredura do Instagram da Unna + concorrentes + tendências do setor de estética em tempo real", icon: "◈" },
                { etapa: "ANALYZE", desc: "IA analisa métricas: melhores horários, formatos, legendas e hashtags que geram engajamento real", icon: "◇" },
                { etapa: "FORGE", desc: "Geração automática de roteiros, imagens, legendas e adaptações para cada plataforma", icon: "◆" },
                { etapa: "DISTRIBUTE", desc: "Publicação automática em Instagram, TikTok, Facebook e YouTube com agendamento inteligente", icon: "◈" },
                { etapa: "MONETIZE", desc: "Cada publicação direciona para ação: agendamento, lead magnet ou oferta direta", icon: "◇" },
                { etapa: "REPORT", desc: "Relatório semanal automático com métricas, insights e recomendações de ajuste", icon: "◆" },
              ].map((p, i) => (
                <div key={p.etapa} className="flex items-start gap-6 pl-6 relative">
                  <div className="absolute left-4 top-0 w-4 h-4 bg-black border-2 border-amber-500 rounded-full flex items-center justify-center -translate-x-1/2">
                    <div className="w-1.5 h-1.5 bg-amber-500 rounded-full" />
                  </div>
                  <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center justify-center text-amber-500 shrink-0 text-lg">
                    {p.icon}
                  </div>
                  <div>
                    <p className="font-bold text-white text-sm mb-1">{p.etapa}</p>
                    <p className="text-sm text-white/40">{p.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Section>

        {/* 4. Resultados */}
        <Section title="04 / Resultados Projetados (60 Dias)">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Crescimento", valor: "+1.500", sub: "seguidores" },
              { label: "Engajamento", valor: "+40%", sub: "média de interações" },
              { label: "Conteúdo", valor: "60+", sub: "posts publicados" },
              { label: "Leads", valor: "+50", sub: "contatos qualificados" },
            ].map((r) => (
              <div key={r.label} className="bg-white/[0.03] border border-white/5 rounded-2xl p-6 text-center">
                <p className="text-[10px] uppercase tracking-widest text-white/30 mb-2">{r.label}</p>
                <p className="text-3xl font-bold text-amber-500">{r.valor}</p>
                <p className="text-xs text-white/30 mt-1">{r.sub}</p>
              </div>
            ))}
          </div>
        </Section>

        {/* 5. Investimento */}
        <Section title="05 / Investimento">
          <div className="relative overflow-hidden bg-gradient-to-b from-amber-500/10 to-transparent border border-amber-500/20 rounded-[2.5rem] p-10 text-center">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-amber-500/5 rounded-full blur-[100px]" />
            <div className="relative z-10">
              <p className="text-[10px] uppercase tracking-[0.3em] text-amber-500/60 mb-4">Investimento Inicial</p>
              <p className="text-5xl font-bold text-amber-500 mb-2">R$ 1.500</p>
              <p className="text-sm text-white/40">Diagnóstico + Setup Pipeline Jarvis + 30 dias de operação</p>
              <div className="border-t border-white/5 mt-8 pt-8">
                <p className="text-[10px] uppercase tracking-[0.3em] text-amber-500/60 mb-2">Mensalidade</p>
                <p className="text-3xl font-bold text-white">R$ 997</p>
                <p className="text-sm text-white/30">Conteúdo + Distribuição + Relatórios + Suporte</p>
              </div>
            </div>
          </div>
        </Section>

        {/* Actions */}
        <div className="mt-16 flex flex-col md:flex-row items-center justify-center gap-4">
          <button
            onClick={() => window.print()}
            className="px-10 h-16 bg-amber-500 text-black font-bold rounded-2xl hover:bg-amber-400 transition-all tracking-wider uppercase text-sm"
          >
            📄 SALVAR PDF
          </button>
          <button
            onClick={() => nav("/cliente/unna")}
            className="px-10 h-16 glass border border-white/10 text-white/70 rounded-2xl hover:bg-white/5 transition-all tracking-wider uppercase text-sm"
          >
            ACESSAR PORTAL
          </button>
        </div>

        <p className="text-center text-[10px] text-white/10 mt-12 uppercase tracking-[0.5em]">
          AGÊNCIA PORTAL MATRIX • JARVIS CORE • PLANO GERADO POR IA
        </p>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-16">
      <h2 className="text-xl font-bold text-white mb-8 pb-3 border-b border-white/5 tracking-tight">{title}</h2>
      {children}
    </div>
  );
}
