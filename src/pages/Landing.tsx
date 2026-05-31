import { useNavigate } from "react-router-dom";

export function Landing() {
  const nav = useNavigate();

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      {/* Nav */}
      <header className="flex items-center justify-between px-6 py-5 max-w-6xl mx-auto">
        <span className="text-matrix font-bold tracking-widest text-lg">PORTAL MATRIX</span>
        <div className="flex gap-3">
          <button onClick={() => nav("/login")} className="px-5 py-2 text-sm text-white/60 hover:text-white transition-colors">Entrar</button>
          <button onClick={() => nav("/login")} className="px-5 py-2 text-sm bg-matrix text-black font-bold rounded-xl hover:bg-matrix/80 transition-all">Sou Cliente</button>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-6 pt-24 pb-20 text-center">
        <h1 className="text-5xl md:text-7xl font-bold leading-tight mb-6">
          Sua marca<br />
          <span className="text-matrix">crescendo sozinha</span>
        </h1>
        <p className="text-lg text-white/40 max-w-2xl mx-auto mb-10 leading-relaxed">
          A Portal Matrix é uma agência de growth que usa inteligência artificial para 
          gerar conteúdo, monitorar campanhas e escalar resultados — tudo automático.
        </p>
        <div className="flex gap-4 justify-center flex-wrap">
          <button onClick={() => nav("/login")} className="px-8 h-14 bg-matrix text-black font-bold rounded-2xl text-sm hover:bg-matrix/80 transition-all">
            ACESSAR MEU PAINEL
          </button>
          <button onClick={() => nav("/login")} className="px-8 h-14 border border-white/10 text-white/50 rounded-2xl text-sm hover:bg-white/5 transition-all">
            QUERO SER CLIENTE
          </button>
        </div>
      </section>

      {/* Como funciona */}
      <section className="max-w-5xl mx-auto px-6 pb-24">
        <h2 className="text-2xl font-bold text-center mb-12">Como funciona</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { num: "01", title: "Conectamos sua marca", desc: "Você informa seus dados e objetivos. Nosso sistema analisa seu mercado e público." },
            { num: "02", title: "IA gera e publica", desc: "Conteúdo é criado e distribuído automaticamente nas plataformas certas para seu negócio." },
            { num: "03", title: "Você acompanha os resultados", desc: "Relatórios claros mostram exatamente o crescimento: visitas, seguidores, vendas." },
          ].map((s) => (
            <div key={s.num} className="bg-white/[0.03] border border-white/5 rounded-2xl p-8 text-center">
              <span className="text-matrix text-4xl font-black block mb-3">{s.num}</span>
              <h3 className="font-bold text-white mb-2">{s.title}</h3>
              <p className="text-sm text-white/30 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Para quem é */}
      <section className="border-t border-white/5 py-20">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <h2 className="text-2xl font-bold mb-8">Para quem é</h2>
          <div className="grid md:grid-cols-3 gap-4 text-sm">
            {["Clínicas e consultórios", "Salões e estéticas", "Profissionais autônomos", "Pequenos comércios", "Infoprodutores", "Serviços locais"].map((item) => (
              <div key={item} className="bg-white/5 rounded-xl px-5 py-4 text-white/50">{item}</div>
            ))}
          </div>
        </div>
      </section>

      {/* Contato / Suporte */}
      <section className="border-t border-white/5 py-20">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-2xl font-bold mb-4">Suporte</h2>
          <p className="text-white/40 mb-8 text-sm">Dúvidas? Fale com nossa equipe.</p>
          <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-6 inline-block text-left text-sm text-white/40 space-y-2">
            <p>📧 contato@portalmatrix.com.br</p>
            <p>📱 (31) 9 9999-0000</p>
            <p>🕐 Seg a Sex, 9h às 18h</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 text-center text-[10px] text-white/20">
        <div className="max-w-5xl mx-auto px-6 flex flex-wrap justify-center gap-4 mb-4">
          <button onClick={() => nav("/termos")} className="hover:text-white/40">Termos de Uso</button>
          <button onClick={() => nav("/privacidade")} className="hover:text-white/40">Política de Privacidade</button>
        </div>
        <p>© 2026 Agência Portal Matrix. Todos os direitos reservados.</p>
      </footer>
    </div>
  );
}
