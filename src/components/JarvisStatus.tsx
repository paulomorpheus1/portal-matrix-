export function JarvisStatus() {
  const modules = [
    { name: "Content Factory", status: "ready", color: "text-emerald-400" },
    { name: "Viral Engine", status: "ready", color: "text-emerald-400" },
    { name: "Trend Radar", status: "scanning", color: "text-amber-400" },
    { name: "Social Distribution", status: "ready", color: "text-emerald-400" },
    { name: "Gamification", status: "ready", color: "text-emerald-400" },
    { name: "Affiliate Engine", status: "ready", color: "text-emerald-400" },
    { name: "Policy Intelligence", status: "monitoring", color: "text-blue-400" },
    { name: "InfinitePay Core", status: "ready", color: "text-emerald-400" },
  ];

  return (
    <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-6">
      <h3 className="text-sm font-bold text-white/60 mb-4 tracking-wider">⚡ Jarvis Modules</h3>
      <div className="space-y-2">
        {modules.map((m) => (
          <div key={m.name} className="flex items-center justify-between py-1.5">
            <span className="text-sm text-white/40">{m.name}</span>
            <span className={`text-[10px] font-bold uppercase tracking-widest ${m.color}`}>{m.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
