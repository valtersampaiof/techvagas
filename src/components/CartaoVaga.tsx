import Link from "next/link";
import type { VagaComRequisitos } from "@/lib/fonte-de-vagas";
import { calcularCompatibilidade, type HabilidadeDoEstudante } from "@/lib/compatibilidade";
import { formatarPublicacao, formatarSalario } from "@/lib/formatar";
import { ROTULO_CONTRATO, ROTULO_MODALIDADE, ROTULO_TIPO, rotuloDaOrigem, rotuloDoLocal } from "@/lib/rotulos";
import { AvatarDaEmpresa } from "./AvatarDaEmpresa";
import { BotaoSalvar } from "./BotaoSalvar";
import { Etiqueta } from "./Etiqueta";
import { SeloCompatibilidade } from "./SeloCompatibilidade";

type Props = {
  vaga: VagaComRequisitos;
  percentual: number | null;
  salva: boolean;
  logado: boolean;
  /** Habilidades da pessoa; vazio (ou sem perfil) mostra os requisitos sem dizer o que falta. */
  habilidades?: HabilidadeDoEstudante[];
  /** Algo que fica embaixo do cartão, fora do link (ex.: a etapa da candidatura). */
  rodape?: React.ReactNode;
};

const MAXIMO_DE_FIGURINHAS = 6;

export function CartaoVaga({ vaga, percentual, salva, logado, habilidades = [], rodape }: Props) {
  const publicacao = formatarPublicacao(vaga.publicadaEm);
  const salario = formatarSalario(vaga);
  const temPerfil = habilidades.length > 0;
  const faltam = new Set(calcularCompatibilidade(vaga.requisitos, habilidades).lacunas.map((l) => l.slug));
  const sobra = vaga.requisitos.length - MAXIMO_DE_FIGURINHAS;
  return (
    // A estrela fica FORA do link (um botão dentro de um link é inválido e confunde teclado e leitores de tela).
    <div className="cartao group relative transition hover:border-indigo-600">
      <Link href={`/vagas/${vaga.id}`} className="flex gap-4 rounded-xl p-4 sm:p-5">
        <AvatarDaEmpresa empresa={vaga.empresa} />
        <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:gap-6">
          <div className="min-w-0 flex-1">
            <h2 className="pr-10 text-lg font-bold leading-snug decoration-gema decoration-4 underline-offset-4 group-hover:underline sm:pr-0">
              {vaga.titulo}
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              {vaga.empresa}, {rotuloDoLocal(vaga)}
            </p>

            {vaga.requisitos.length > 0 ? (
              <ul className="album mt-3 flex flex-wrap gap-2" aria-label="Requisitos">
                {vaga.requisitos.slice(0, MAXIMO_DE_FIGURINHAS).map((r) => (
                  <li key={r.slug}>
                    {!temPerfil ? (
                      <span className="espaco !py-0.5 !text-xs">{r.nome}</span>
                    ) : faltam.has(r.slug) ? (
                      <span className="espaco espaco-falta !py-0.5 !text-xs">
                        {r.nome}
                        <span className="sr-only"> (falta)</span>
                      </span>
                    ) : (
                      <span className="figurinha figurinha-tem !py-0 !text-xs">
                        {r.nome}
                        <span className="sr-only"> (você tem)</span>
                      </span>
                    )}
                  </li>
                ))}
                {sobra > 0 && <li className="self-center text-xs font-bold text-slate-600">e mais {sobra}</li>}
              </ul>
            ) : (
              <p className="mt-2 line-clamp-2 text-sm text-slate-600">{vaga.descricao}</p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {!vaga.ativa && (
                <Etiqueta variante="alerta" title="Esta vaga não apareceu mais na fonte">
                  Possivelmente encerrada
                </Etiqueta>
              )}
              <Etiqueta variante={vaga.tipo === "indefinido" ? "neutra" : "nivel"}>{ROTULO_TIPO[vaga.tipo] ?? vaga.tipo}</Etiqueta>
              {vaga.contrato && vaga.contrato !== "estagio" && (
                <Etiqueta variante="regime" title="Tipo de contratação informado no anúncio">
                  {ROTULO_CONTRATO[vaga.contrato] ?? vaga.contrato}
                </Etiqueta>
              )}
              <Etiqueta variante={vaga.modalidade === "remoto" ? "remoto" : "neutra"}>
                {ROTULO_MODALIDADE[vaga.modalidade] ?? vaga.modalidade}
              </Etiqueta>
              <Etiqueta>{vaga.area}</Etiqueta>
              <span className="ml-1 text-xs text-slate-500">
                {publicacao && `${publicacao}, `}via {rotuloDaOrigem(vaga.origem)}
              </span>
            </div>
          </div>

          {(salario || percentual !== null) && (
            <div className="flex shrink-0 flex-row items-center gap-3 sm:flex-col sm:items-end sm:justify-end">
              {percentual !== null && <SeloCompatibilidade percentual={percentual} />}
              {salario && (
                <Etiqueta variante="salario" title="Valor informado no anúncio; confira na vaga original">
                  {salario}
                </Etiqueta>
              )}
            </div>
          )}
        </div>
      </Link>
      {rodape}
      <BotaoSalvar vagaId={vaga.id} salvaInicial={salva} logado={logado} className="absolute right-3 top-3" />
    </div>
  );
}
