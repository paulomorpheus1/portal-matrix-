interface StatsCardProps {
  label: string;
  value: string;
  sub?: string;
  color?: string;
}

export function StatsCard({ label, value, sub, color = "text-matrix" }: StatsCardProps) {
  return (
    <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-6">
      <p className="text-[10px] text-white/30 uppercase font-bold tracking-widest mb-1">{label}</p>
      <p className={`text-3xl font-bold ${color}`}>{value}</p>
      {sub && <p className="text-xs text-white/20 mt-1">{sub}</p>}
    </div>
  );
}
