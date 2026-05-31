import { Layout } from "../components/Layout";
import { StatsCard } from "../components/StatsCard";
import { JarvisStatus } from "../components/JarvisStatus";

export function UnnaGestao() {
  return (
    <Layout>
      <div className="max-w-5xl space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Unna Estética</h1>
            <p className="text-sm text-white/30">Gabriela Pedrosa • Growth Inteligente</p>
          </div>
          <div className="px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
            <span className="text-emerald-400 text-[10px] font-bold uppercase tracking-widest">Cliente Ativo</span>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatsCard label="Seguidores" value="—" sub="Instagram" />
          <StatsCard label="Engajamento" value="—" sub="média 7 dias" />
          <StatsCard label="Conteúdo na Fila" value="0" sub="aguardando setup" />
          <StatsCard label="Ciclos Hoje" value="0" sub="pipeline inativo" />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-white/60 mb-4 tracking-wider">📋 Onboarding</h3>
            <div className="space-y-3 text-sm">
              {[
                { step: "Conectar Instagram", done: false },
                { step: "Definir tom de voz", done: false },
                { step: "Criar calendário editorial", done: false },
                { step: "Ativar distribuição automática", done: false },
                { step: "Configurar InfinitePay", done: false },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 py-1.5">
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center text-[10px] ${
                    item.done ? "bg-matrix border-matrix text-black" : "border-white/20 text-white/20"
                  }`}>
                    {item.done ? "✓" : String(i + 1)}
                  </div>
                  <span className={item.done ? "text-white/60" : "text-white/40"}>{item.step}</span>
                </div>
              ))}
            </div>
          </div>
          <JarvisStatus />
        </div>

        <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-6 text-center">
          <p className="text-white/20 text-sm">Pipeline aguardando configuração inicial do cliente.</p>
          <p className="text-matrix text-[10px] mt-2 uppercase tracking-widest">Jarvis pronto para iniciar</p>
        </div>
      </div>
    </Layout>
  );
}
