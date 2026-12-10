import Link from "next/link";
import { db } from "@/lib/db";
import { Etiqueta } from "@/components/Etiqueta";

export const dynamic = "force-dynamic";

const passos = [
  {
    titulo: "Mostre o que você sabe",
    texto: "Envie seu currículo em PDF ou marque suas habilidades. Você revisa tudo antes de salvar.",
  },
  {
    titulo: "Veja vagas do seu nível",
    texto: "Do estágio à liderança, em CLT, PJ e estágio, com a compatibilidade de cada vaga com o seu perfil.",
  },
  {
    titulo: "Descubra o que estudar",
    texto: "Faltou algo, como segurança da informação? Mostramos cursos gratuitos e pagos, com certificado, para chegar lá.",
  },
];

export default async function Inicio() {
  const [reais, exemplos, cursos, gratuitos] = await Promise.all([
    db.vaga.count({ where: { origem: { not: "exemplo" }, ativa: true } }),
    db.vaga.count({ where: { origem: "exemplo" } }),
    db.curso.count(),
    db.curso.count({ where: { gratuito: true } }),
  ]);
  const vagas = reais > 0 ? reais : exemplos;
  const numero = (n: number) => n.toLocaleString("pt-BR");

  return (
    <div className="space-y-16">
      <section className="grid items-start gap-10 pt-4 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
        <div>
          <h1 className="text-balance text-4xl font-extrabold leading-[1.08] tracking-tight text-indigo-950 sm:text-[3.4rem]">
            Toda vaga de TI mostra o que falta para você chegar lá.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-700">
            Vagas de todo o Brasil, com a lista exata de habilidades que você ainda precisa e os cursos, gratuitos e pagos,
            para conquistá-las.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/vagas" className="btn-primario !px-6 !py-3 !text-base">
              Buscar vagas
            </Link>
            <Link href="/perfil" className="btn-secundario !px-6 !py-3 !text-base">
              Enviar meu currículo
            </Link>
          </div>
          <p className="mt-8 max-w-xl text-sm leading-relaxed text-slate-600">
            Hoje são <strong className="text-slate-900">{numero(vagas)}</strong> {reais > 0 ? "vagas reais" : "vagas de exemplo"} e{" "}
            <strong className="text-slate-900">{numero(cursos)}</strong> cursos, dos quais{" "}
            <strong className="text-slate-900">{numero(gratuitos)}</strong> são gratuitos.
          </p>
        </div>

        {/* Exemplo de como uma vaga aparece: o que você tem, o que falta e o curso para fechar a lacuna. */}
        <figure className="cartao p-6" aria-label="Exemplo de vaga com a comparação de habilidades">
          <p className="text-lg font-bold leading-snug">Estágio em Segurança da Informação</p>
          <p className="text-sm text-slate-600">Empresa Exemplo, Recife (PE)</p>

          <p className="mt-5 text-sm text-slate-700">
            Você cumpre <strong>2 de 3</strong> requisitos.
          </p>
          <ul className="mt-3 divide-y divide-stone-200 border-y border-stone-200 text-[0.95rem]">
            <li className="flex items-center justify-between py-2.5">
              <span>Redes</span>
              <span className="text-sm text-indigo-700">você tem</span>
            </li>
            <li className="flex items-center justify-between py-2.5">
              <span>Linux</span>
              <span className="text-sm text-indigo-700">você tem</span>
            </li>
            <li className="flex items-center justify-between py-2.5">
              <span className="marca-texto font-semibold">Segurança da Informação</span>
              <span className="text-sm font-semibold text-slate-900">falta</span>
            </li>
          </ul>
          <figcaption className="mt-4 text-sm leading-relaxed text-slate-700">
            Para fechar essa lacuna: <span className="font-semibold">Introdução à Cibersegurança</span>, gratuito, com
            certificado.
          </figcaption>
        </figure>
      </section>

      <section>
        <h2 className="text-2xl font-bold tracking-tight">Como funciona</h2>
        <ol className="mt-6 grid gap-8 sm:grid-cols-3">
          {passos.map((p, i) => (
            <li key={p.titulo} className="border-t-2 border-indigo-900 pt-4">
              <p className="text-sm font-semibold text-indigo-700">Passo {i + 1}</p>
              <h3 className="mt-1 text-lg font-bold">{p.titulo}</h3>
              <p className="mt-1.5 text-[0.95rem] leading-relaxed text-slate-700">{p.texto}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="cartao grid items-center gap-6 p-8 sm:grid-cols-[1.3fr_1fr]">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Escolha o regime e o nível certos</h2>
          <p className="mt-2 leading-relaxed text-slate-700">
            CLT, PJ e estágio são regimes diferentes, com leis e carreiras diferentes. Por isso o regime é o primeiro filtro da
            lista, e os níveis mudam conforme a sua escolha: estágio não tem nível, e PJ não tem trainee.
          </p>
          <Link href="/vagas" className="btn-primario mt-5">Ver as vagas</Link>
        </div>
        <div className="flex flex-wrap content-center gap-2">
          <Etiqueta variante="regime">CLT</Etiqueta>
          <Etiqueta variante="regime">PJ</Etiqueta>
          <Etiqueta variante="regime">Estágio</Etiqueta>
          <Etiqueta variante="nivel">Trainee</Etiqueta>
          <Etiqueta variante="nivel">Júnior</Etiqueta>
          <Etiqueta variante="nivel">Pleno</Etiqueta>
          <Etiqueta variante="nivel">Sênior</Etiqueta>
          <Etiqueta variante="nivel">Liderança</Etiqueta>
          <Etiqueta variante="remoto">Remoto</Etiqueta>
          <Etiqueta>Híbrido</Etiqueta>
          <Etiqueta>Presencial</Etiqueta>
        </div>
      </section>
    </div>
  );
}
