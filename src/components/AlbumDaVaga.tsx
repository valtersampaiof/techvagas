"use client";

import Link from "next/link";
import { useState } from "react";

export type FigurinhaDaVaga = {
  slug: string;
  nome: string;
  /** Um curso gratuito que ensina a habilidade, quando existe. */
  curso: { titulo: string; instituicao: string; link: string } | null;
};

type Props = { titulo: string; empresa: string; href: string; figurinhas: FigurinhaDaVaga[] };

/** A vitrine da página inicial: a pessoa "cola" o que já sabe e vê o que falta, sem precisar de conta. */
export function AlbumDaVaga({ titulo, empresa, href, figurinhas }: Props) {
  const [coladas, setColadas] = useState<string[]>([]);
  const faltando = figurinhas.filter((f) => !coladas.includes(f.slug));
  const proxima = faltando.find((f) => f.curso);

  const alternar = (slug: string) =>
    setColadas((atuais) => (atuais.includes(slug) ? atuais.filter((s) => s !== slug) : [...atuais, slug]));

  return (
    <div className="rounded-2xl bg-white p-5 text-tinta shadow-2xl shadow-indigo-950/50 sm:p-6">
      <h2 className="text-xl font-bold leading-snug">{titulo}</h2>
      <p className="text-sm text-slate-600">{empresa}</p>

      <p className="mt-5 text-sm font-bold">Toque no que você já sabe</p>
      <ul className="album mt-3 flex flex-wrap gap-3">
        {figurinhas.map((f) => {
          const tem = coladas.includes(f.slug);
          return (
            <li key={f.slug}>
              <button
                type="button"
                aria-pressed={tem}
                onClick={() => alternar(f.slug)}
                className={tem ? "figurinha figurinha-tem colando !text-base" : "espaco !text-base hover:border-indigo-600 hover:bg-indigo-50"}
              >
                {f.nome}
              </button>
            </li>
          );
        })}
      </ul>

      <div aria-live="polite">
        <p className="mt-6 flex items-end gap-2">
          <span className="cartaz text-6xl text-indigo-700">
            {coladas.length} de {figurinhas.length}
          </span>
          <span className="pb-1 text-sm font-bold">figurinhas coladas</span>
        </p>
        <p className="mt-3 border-t-2 border-dashed border-indigo-200 pt-3 text-sm leading-relaxed">
          {faltando.length === 0 ? (
            "Página completa. Essa vaga é sua para tentar."
          ) : proxima?.curso ? (
            <>
              Falta <strong>{proxima.nome}</strong>. Dá para aprender de graça com{" "}
              <a href={proxima.curso.link} target="_blank" rel="noopener noreferrer" className="font-bold text-indigo-700 underline">
                {proxima.curso.titulo}
              </a>
              , da {proxima.curso.instituicao}.
            </>
          ) : (
            <>
              Falta <strong>{faltando.map((f) => f.nome).join(", ")}</strong>.
            </>
          )}
        </p>
      </div>

      <Link href={href} className="btn-primario mt-4 w-full">
        Ver essa vaga
      </Link>
    </div>
  );
}
