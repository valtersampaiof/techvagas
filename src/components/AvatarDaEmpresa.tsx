const CORES = [
  "bg-indigo-600 text-white",
  "bg-gema text-tinta",
  "bg-emerald-700 text-white",
  "bg-rose-600 text-white",
  "bg-sky-700 text-white",
  "bg-tinta text-white",
];

/** A mesma empresa sempre ganha a mesma cor, para a lista ficar fácil de percorrer com o olhar. */
function corDe(nome: string): string {
  let soma = 0;
  for (const letra of nome) soma = (soma * 31 + letra.charCodeAt(0)) % 997;
  return CORES[soma % CORES.length];
}

/** Figurinha com a inicial da empresa (as vagas não trazem logotipo). */
export function AvatarDaEmpresa({ empresa, tamanho = "normal" }: { empresa: string; tamanho?: "normal" | "grande" }) {
  const inicial = empresa.match(/[\p{L}\p{N}]/u)?.[0]?.toUpperCase() ?? "?";
  const caixa = tamanho === "grande" ? "h-20 w-16 text-5xl" : "h-14 w-11 text-3xl";
  return (
    <span
      className={`${caixa} ${corDe(empresa)} cartaz inline-flex shrink-0 -rotate-3 items-center justify-center rounded-lg border-[3px] border-white shadow-md shadow-indigo-950/25`}
      aria-hidden="true"
    >
      {inicial}
    </span>
  );
}
