import type { Metadata } from "next";
import Link from "next/link";
import { Anybody, Atkinson_Hyperlegible_Next } from "next/font/google";
import "./globals.css";
import { Cabecalho, Marca } from "@/components/Cabecalho";
import { enderecoDoSite } from "@/lib/email";

const DESCRICAO =
  "Encontre vagas de tecnologia, do estágio ao sênior, em CLT e PJ, e veja quais cursos gratuitos e pagos fecham a distância entre você e a vaga.";

export const metadata: Metadata = {
  metadataBase: new URL(enderecoDoSite()),
  title: { default: "TechVagas — vagas de TI e cursos para chegar até elas", template: "%s · TechVagas" },
  description: DESCRICAO,
  openGraph: { type: "website", locale: "pt_BR", siteName: "TechVagas", title: "TechVagas — vagas de TI e cursos para chegar até elas", description: DESCRICAO },
  twitter: { card: "summary_large_image", title: "TechVagas — vagas de TI e cursos para chegar até elas", description: DESCRICAO },
};

const fonte = Atkinson_Hyperlegible_Next({ subsets: ["latin"], variable: "--fonte-texto", display: "swap" });
const fonteDeCartaz = Anybody({ subsets: ["latin"], axes: ["wdth"], variable: "--fonte-cartaz", display: "swap" });

const linksDoRodape = [
  { href: "/vagas", rotulo: "Vagas" },
  { href: "/cursos", rotulo: "Cursos" },
  { href: "/trilhas", rotulo: "Trilhas de estudo" },
  { href: "/mercado", rotulo: "Habilidades mais pedidas" },
  { href: "/alertas", rotulo: "Alertas por e-mail" },
  { href: "/perfil", rotulo: "Meu perfil" },
  { href: "/privacidade", rotulo: "Privacidade" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${fonte.variable} ${fonteDeCartaz.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Cabecalho />
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>
        <footer className="sobre-azul mt-12 bg-tinta text-indigo-100">
          <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 sm:grid-cols-[1.4fr_1fr]">
            <div>
              <Marca />
              <p className="mt-4 max-w-md text-sm leading-relaxed">
                Vagas de TI do estágio à liderança, em CLT, PJ e estágio, e os cursos para fechar o que falta no seu currículo.
              </p>
            </div>
            <nav aria-label="Rodapé">
              <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                {linksDoRodape.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="hover:text-gema">{l.rotulo}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <p className="border-t border-white/15 px-4 py-4 text-center text-xs text-indigo-200">
            Vagas marcadas como &ldquo;exemplo&rdquo; são fictícias. As demais vêm das fontes indicadas em cada anúncio. Preços e
            certificados dos cursos devem ser conferidos no site de cada instituição.
          </p>
        </footer>
      </body>
    </html>
  );
}
