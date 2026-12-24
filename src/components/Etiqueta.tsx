const BASE = "inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 text-xs font-bold";

const VARIANTES = {
  nivel: "bg-indigo-100 text-indigo-900",
  regime: "bg-tinta text-white",
  remoto: "bg-sky-100 text-sky-900",
  neutra: "bg-slate-100 text-slate-700",
  salario: "bg-gema text-tinta",
  alerta: "bg-rose-100 text-rose-800",
  fonte: "bg-amber-50 text-amber-800",
} as const;

export type VarianteDaEtiqueta = keyof typeof VARIANTES;

/** Pequena etiqueta colorida (nível, regime, modalidade...). As cores são as mesmas em todo o site. */
export function Etiqueta({
  variante = "neutra",
  title,
  children,
}: {
  variante?: VarianteDaEtiqueta;
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <span className={`${BASE} ${VARIANTES[variante]}`} title={title}>
      {children}
    </span>
  );
}
