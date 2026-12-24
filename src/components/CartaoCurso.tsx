import { ROTULO_NIVEL, ehNivel } from "@/lib/niveis";
import type { CursoCandidato } from "@/lib/compatibilidade";
import { BotaoConcluido } from "./BotaoConcluido";
import { Etiqueta } from "./Etiqueta";

type Props = {
  curso: CursoCandidato;
  destaque?: string;
  /** Só quando há alguém logado: mostra o botão "marcar como concluído". undefined = sem botão. */
  concluido?: boolean;
  /** Nível do título (h2 ou h3): o título não pode pular nível em relação ao que vem antes na página. */
  nivelDoTitulo?: 2 | 3;
};

export function CartaoCurso({ curso, destaque, concluido, nivelDoTitulo = 3 }: Props) {
  const Titulo = `h${nivelDoTitulo}` as "h2" | "h3";
  return (
    <article className="cartao relative flex h-full flex-col p-5">
      {destaque && <p className="mb-1 text-sm font-bold text-indigo-700">{destaque}</p>}
      <div className="flex items-start justify-between gap-3">
        <Titulo className="text-lg font-bold leading-snug">{curso.titulo}</Titulo>
        {curso.gratuito ? (
          <span className="figurinha shrink-0 rotate-3 !text-xs">Gratuito</span>
        ) : (
          <span className="shrink-0 rounded-sm bg-slate-100 px-2 py-1 text-xs font-bold text-slate-700">Pago</span>
        )}
      </div>
      <p className="mt-0.5 text-sm font-medium text-slate-500">{curso.instituicao}</p>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">{curso.descricao}</p>
      <ul className="mt-3 flex flex-wrap gap-1.5">
        <li><Etiqueta variante="nivel">{ehNivel(curso.nivel) ? ROTULO_NIVEL[curso.nivel] : curso.nivel}</Etiqueta></li>
        <li><Etiqueta>≈ {curso.cargaHoraria} h</Etiqueta></li>
        <li><Etiqueta>{curso.certificado ? "Com certificado" : "Sem certificado"}</Etiqueta></li>
      </ul>
      <p className="mt-2 text-xs text-slate-500">{curso.preco}</p>
      <div className="mt-auto flex flex-wrap items-start justify-between gap-3 pt-3">
        <a
          href={curso.link}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 py-1.5 text-sm font-semibold text-indigo-700 hover:text-indigo-900"
        >
          Ver o curso <span aria-hidden="true">↗</span>
        </a>
        {concluido !== undefined && <BotaoConcluido cursoId={curso.id} concluidoInicial={concluido} />}
      </div>
    </article>
  );
}
