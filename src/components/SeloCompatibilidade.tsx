export function SeloCompatibilidade({ percentual }: { percentual: number }) {
  const cor = percentual >= 80 ? "text-emerald-700" : percentual >= 50 ? "text-amber-700" : "text-rose-700";
  return (
    <span className="inline-flex items-baseline gap-1.5" title="Quanto seu perfil cobre dos requisitos da vaga">
      <span className={`cartaz text-4xl ${cor}`}>{percentual}%</span>
      <span className="text-xs font-bold text-slate-600">compatível</span>
    </span>
  );
}
