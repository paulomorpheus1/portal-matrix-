import { useLocation, useNavigate } from "react-router-dom";

const links = [
  { to: "/jarvis", label: "Jarvis IA", icon: ">_" },
  { to: "/dashboard", label: "Dashboard", icon: "◈" },
  { to: "/novo-cliente", label: "Novo Cliente", icon: "+" },
  { to: "/cliente/unna", label: "Unna Estética", icon: "◈" },
  { to: "/cliente/karlos", label: "Karlos Edwards", icon: "◈" },
  { to: "/campanhas", label: "Campanhas Meta", icon: "◈" },
  { to: "/conversas", label: "Conversas entre IAs", icon: "◈" },
  { to: "/plano/unna", label: "Plano Unna (PDF)", icon: "◈" },
];

export function Sidebar() {
  const loc = useLocation();
  const nav = useNavigate();

  return (
    <aside className="w-64 bg-zion/80 border-r border-white/5 p-6 flex flex-col">
      <div className="mb-10">
        <h1 className="text-matrix text-lg font-bold tracking-widest">PORTAL</h1>
        <p className="text-white/30 text-[10px] uppercase tracking-[0.3em]">Matrix Agency</p>
      </div>
      <nav className="flex-1 space-y-1">
        {links.map((l) => (
          <button
            key={l.to}
            onClick={() => nav(l.to)}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition-all ${
              loc.pathname === l.to
                ? "bg-matrix/10 text-matrix border border-matrix/20"
                : "text-white/40 hover:text-white hover:bg-white/5"
            }`}
          >
            <span>{l.icon}</span>
            <span className="font-medium">{l.label}</span>
          </button>
        ))}
      </nav>
      <div className="pt-6 border-t border-white/5 space-y-2">
        <p className="text-[10px] text-white/20 uppercase tracking-widest">Jarvis Core • Online</p>
        <p className="text-[10px] text-amber-500/40 uppercase tracking-widest">Meta AI • Monitorando</p>
      </div>
    </aside>
  );
}
