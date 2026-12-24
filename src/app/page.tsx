import Link from "next/link";
import { db } from "@/lib/db";
import { melhoresGratuitos } from "@/lib/compatibilidade";
import { listarCursosCandidatos } from "@/lib/cursos";
import { rotuloDoLocal } from "@/lib/rotulos";
import { contratosDoFiltro } from "@/lib/tipos-de-vaga";
import { AlbumDaVaga } from "@/components/AlbumDaVaga";

export const dynamic = "force-dynamic";

const REGIMES = [
  { valor: "clt", nome: "CLT", texto: "Carteira assinada, férias e 13º. Do trainee à liderança." },
  { valor: "pj", nome: "PJ", texto: "Contrato entre empresas, sem os direitos da CLT. Do júnior à liderança." },
  { valor: "estagio", nome: "Estágio", texto: "Para quem está estudando. Aqui não tem nível: é estágio." },
] as const;

/** Uma vaga real e recente, com um punhado de requisitos, para a pessoa experimentar. Sem nenhuma, usa um exemplo. */
async function vagaDaVitrine() {
  const recentes = await db.vaga.findMany({
    where: { ativa: true, origem: { not: "exemplo" }, tipo: { in: ["estagio", "trainee", "junior"] } },
    orderBy: { publicadaEm: "desc" },
    take: 80,
    include: { requisitos: { include: { habilidade: true } } },
  });
  const vaga = recentes.find(
    (v) => v.requisitos.length >= 4 && v.requisitos.length <= 6 && v.titulo.length <= 70 && !/não informad/i.test(v.empresa),
  );

  if (!vaga) {
    return {
      titulo: "Estágio em Segurança da Informação",
      empresa: "Vaga de exemplo, Recife (PE)",
      href: "/vagas",
      figurinhas: ["Redes", "Linux", "Segurança da Informação"].map((nome) => ({ slug: nome, nome, curso: null })),
    };
  }

  const cursos = await listarCursosCandidatos();
  return {
    titulo: vaga.titulo,
    empresa: `${vaga.empresa}, ${rotuloDoLocal(vaga)}`,
    href: `/vagas/${vaga.id}`,
    figurinhas: vaga.requisitos.map(({ habilidade, nivelMinimo, obrigatorio }) => {
      const [curso] = melhoresGratuitos(cursos, { slug: habilidade.slug, nome: habilidade.nome, nivelMinimo, obrigatorio }, null, 1);
      return {
        slug: habilidade.slug,
        nome: habilidade.nome,
        curso: curso ? { titulo: curso.titulo, instituicao: curso.instituicao, link: curso.link } : null,
      };
    }),
  };
}

export default async function Inicio() {
  const [reais, exemplos, cursos, gratuitos, vitrine] = await Promise.all([
    db.vaga.count({ where: { origem: { not: "exemplo" }, ativa: true } }),
    db.vaga.count({ where: { origem: "exemplo" } }),
    db.curso.count(),
    db.curso.count({ where: { gratuito: true } }),
    vagaDaVitrine(),
  ]);
  const vagas = reais > 0 ? reais : exemplos;
  const numero = (n: number) => n.toLocaleString("pt-BR");
  const porRegime = await Promise.all(
    REGIMES.map((r) =>
      db.vaga.count({
        where: { ativa: true, ...(reais > 0 ? { origem: { not: "exemplo" } } : {}), contrato: { in: contratosDoFiltro(r.valor) } },
      }),
    ),
  );

  return (
    <div>
      <section className="sangrado sobre-azul -mt-8 grid items-center gap-10 py-12 text-white lg:grid-cols-[1fr_1fr] lg:py-16">
        <div>
          <h1 className="cartaz text-[clamp(2.6rem,11.5vw,4.75rem)] !leading-[0.85]">
            Tem, tem, tem, <span className="block text-[2.55em] text-gema">falta.</span>
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed">
            Igual a álbum de figurinha: cada vaga de TI mostra o que você já tem, o que falta e o curso que completa.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/vagas" className="btn-gema !px-6 !py-3 !text-base">
              Buscar vagas
            </Link>
            <Link href="/perfil" className="inline-flex items-center rounded-md border-2 border-white/50 px-6 py-3 font-bold hover:border-white">
              Enviar meu currículo
            </Link>
          </div>
          <p className="mt-8 text-sm text-indigo-100">
            Hoje são <strong>{numero(vagas)}</strong> {reais > 0 ? "vagas reais" : "vagas de exemplo"} e{" "}
            <strong>{numero(cursos)}</strong> cursos, <strong>{numero(gratuitos)}</strong> deles gratuitos.
          </p>
        </div>

        <AlbumDaVaga {...vitrine} />
      </section>

      <section className="pt-16">
        <h2 className="cartaz text-5xl sm:text-6xl">Como você quer trabalhar?</h2>
        <p className="mt-2 max-w-xl text-slate-700">
          CLT, PJ e estágio têm leis e carreiras diferentes. Por isso o regime é o primeiro filtro.
        </p>
        <ul className="mt-6 border-t-4 border-tinta">
          {REGIMES.map((r, i) => (
            <li key={r.valor} className="border-b-4 border-tinta">
              <Link
                href={`/vagas?contrato=${r.valor}`}
                className="grid items-center gap-x-6 gap-y-1 px-2 py-4 transition-colors hover:bg-gema sm:grid-cols-[14rem_1fr_auto]"
              >
                <span className="cartaz text-6xl sm:text-7xl">{r.nome}</span>
                <span className="text-slate-800">{r.texto}</span>
                <span className="font-bold sm:text-right">
                  {numero(porRegime[i])} {porRegime[i] === 1 ? "vaga" : "vagas"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
