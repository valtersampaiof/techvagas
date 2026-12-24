import Link from "next/link";
import type { Metadata } from "next";
import { listarCursosCandidatos } from "@/lib/cursos";
import { idsDosCursosConcluidos } from "@/lib/concluidos";
import { TRILHAS } from "@/lib/dados/trilhas";
import { usuarioAtual } from "@/lib/sessao";
import { montarTrilha } from "@/lib/trilhas";

export const metadata: Metadata = {
  title: "Trilhas de estudo",
  description: "Caminhos de estudo por carreira de TI, com os cursos na ordem certa.",
};

export default async function PaginaDeTrilhas() {
  const usuario = await usuarioAtual();
  const [catalogo, concluidos] = await Promise.all([listarCursosCandidatos(), usuario ? idsDosCursosConcluidos(usuario.id) : null]);
  const perfil = new Map(usuario?.habilidades.map((h) => [h.habilidade.slug, h.nivel]) ?? []);

  return (
    <div>
      <h1 className="titulo-de-pagina">Trilhas de estudo</h1>
      <p className="mt-1 text-slate-600">
        Escolha uma carreira e siga os cursos na ordem. Ao marcar um curso como concluído, as habilidades dele entram no seu perfil
        e as vagas passam a combinar mais com você.
      </p>
      {!usuario && (
        <p className="mt-4 rounded-xl bg-indigo-100 px-4 py-3 text-sm text-indigo-900">
          <Link href="/cadastrar" className="font-semibold underline">Crie sua conta</Link> para acompanhar o seu progresso em cada trilha.
        </p>
      )}

      <ul className="mt-6 space-y-3">
        {TRILHAS.map((t) => {
          const m = montarTrilha(t, catalogo, perfil, concluidos ?? new Set());
          return (
            <li key={t.slug}>
              <Link href={`/trilhas/${t.slug}`} className="cartao group block p-5 transition hover:border-indigo-600">
                <h2 className="cartaz text-3xl group-hover:text-indigo-700">{t.nome}</h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">{t.descricao}</p>
                {/* Um espaço de figurinha por passo, na ordem; os concluídos aparecem colados. */}
                <ol className="album mt-4 flex flex-wrap items-center gap-2" aria-hidden="true">
                  {m.passos.map((p, i) => (
                    <li key={p.passo.habilidade}>
                      <span className={`${p.concluido ? "figurinha figurinha-tem" : "espaco"} h-11 w-9 justify-center !px-0`}>{i + 1}</span>
                    </li>
                  ))}
                </ol>
                <p className="mt-2 text-xs font-bold text-slate-600">
                  {usuario ? `${m.concluidos} de ${m.passos.length} passos concluídos` : `${m.passos.length} passos`}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
