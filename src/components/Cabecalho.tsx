import Link from "next/link";
import { db } from "@/lib/db";
import { usuarioAtual } from "@/lib/sessao";
import { sair } from "@/app/acoes";
import { LinkDoMenu } from "./LinkDoMenu";

export function Marca({ tamanho = "normal" }: { tamanho?: "normal" | "grande" }) {
  // A marca é uma figurinha, como as habilidades do site.
  return (
    <span className={`figurinha cartaz -rotate-3 ${tamanho === "grande" ? "!text-4xl" : "!text-2xl"}`}>TechVagas</span>
  );
}

export async function Cabecalho() {
  const usuario = await usuarioAtual();
  const totalSalvas = usuario ? await db.vagaSalva.count({ where: { usuarioId: usuario.id } }) : 0;

  return (
    <header className="sobre-azul sticky top-0 z-40 bg-indigo-700 text-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3">
        <Link href="/" aria-label="TechVagas, página inicial">
          <Marca />
        </Link>
        <nav aria-label="Principal" className="order-last -mx-1 flex w-full items-center gap-1 overflow-x-auto px-1 [scrollbar-width:none] sm:order-none sm:mx-0 sm:w-auto sm:overflow-visible sm:px-0">
          <LinkDoMenu href="/vagas">Vagas</LinkDoMenu>
          <LinkDoMenu href="/cursos">Cursos</LinkDoMenu>
          <LinkDoMenu href="/trilhas">Trilhas</LinkDoMenu>
          <LinkDoMenu href="/mercado">Mercado</LinkDoMenu>
          <LinkDoMenu href="/salvas">
            Salvas
            {totalSalvas > 0 && (
              <span className="ml-1.5 rounded-sm bg-gema px-1.5 text-xs font-bold text-tinta">{totalSalvas}</span>
            )}
          </LinkDoMenu>
          <LinkDoMenu href="/alertas">Alertas</LinkDoMenu>
          <LinkDoMenu href="/perfil">Meu perfil</LinkDoMenu>
        </nav>
        <div className="ml-auto flex items-center gap-3 text-sm">
          {usuario ? (
            <>
              <span className="flex items-center gap-2">
                <span
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-white text-sm font-bold text-indigo-700"
                  aria-hidden="true"
                >
                  {usuario.nome.trim().charAt(0).toUpperCase()}
                </span>
                <span className="hidden sm:inline">Olá, {usuario.nome.split(" ")[0]}</span>
              </span>
              <form action={sair}>
                <button className="rounded-md border-2 border-white/40 px-3 py-1 font-bold hover:border-white">Sair</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/entrar" className="px-2 py-1.5 font-bold hover:text-gema">
                Entrar
              </Link>
              <Link href="/cadastrar" className="btn-gema !py-1.5">
                Criar conta
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
