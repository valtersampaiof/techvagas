/**
 * Gera `src/lib/dados/cursos-microsoft.ts` a partir do catálogo público do Microsoft Learn (em português do Brasil):
 *   https://learn.microsoft.com/api/catalog/?locale=pt-br
 * Cada item vira um curso (trilha de aprendizagem gratuita) ou certificação (prova paga). As habilidades são deduzidas do
 * título e do resumo com o mesmo extrator usado nas vagas, mais o produto Microsoft quando ele deixa claro o assunto.
 *
 * Uso:  npm run cursos:gerar-microsoft            (baixa o catálogo)
 *       npm run cursos:gerar-microsoft -- arq.json (usa um catálogo já baixado)
 */
import { readFileSync, writeFileSync } from "node:fs";
import { HABILIDADES } from "../src/lib/dados/habilidades";
import { extrairHabilidades } from "../src/lib/extrair-habilidades";
import type { Nivel } from "../src/lib/niveis";

type Item = {
  uid: string;
  title: string;
  summary: string;
  levels?: string[];
  products?: string[];
  url: string;
  duration_in_minutes?: number;
};

const NIVEIS: Record<string, Nivel> = { beginner: "iniciante", intermediate: "intermediario", advanced: "avancado" };

/** Produto do Microsoft Learn -> habilidade do TechVagas (só onde o produto já diz o assunto). */
function habilidadesDoProduto(produtos: string[]): string[] {
  const achadas = new Set<string>();
  for (const p of produtos) {
    if (p === "azure" || p.startsWith("azure-") || p === "defender-for-cloud") achadas.add("cloud");
    if (p === "dotnet") achadas.add("csharp");
    if (p === "github") achadas.add("git");
    if (p === "windows-server" || p === "windows" || p === "windows-11") achadas.add("windows");
    if (/^(microsoft-sentinel|microsoft-defender|defender-|entra|microsoft-purview|security-copilot)/.test(p)) achadas.add("seguranca");
    if (p === "fabric") achadas.add("engenharia-dados");
  }
  return [...achadas];
}

function semHtml(texto: string): string {
  return texto
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function resumir(texto: string, limite: number): string {
  const t = semHtml(texto);
  if (t.length <= limite) return t;
  const corte = t.slice(0, limite);
  const fim = Math.max(corte.lastIndexOf(". "), corte.lastIndexOf(" "));
  return `${corte.slice(0, fim > 80 ? fim : limite).replace(/[.,;:]$/, "")}…`;
}

function habilidadesDe(item: Item, nivel: Nivel): [string, Nivel][] {
  const doTitulo = extrairHabilidades(item.title, HABILIDADES);
  const doTexto = extrairHabilidades(`${item.title}. ${semHtml(item.summary)}`, HABILIDADES);
  const seguras = [...new Set([...doTitulo, ...habilidadesDoProduto(item.products ?? [])])];
  // O resumo é mais ruidoso (cita "Windows" ou "nuvem" de passagem): só vale quando título e produto não dizem nada.
  const slugs = (seguras.length > 0 ? seguras : doTexto.slice(0, 2)).slice(0, 3);
  return slugs.map((s) => [s, nivel]);
}

function limparLink(url: string): string {
  return url.replace(/\?.*$/, "");
}

async function carregar(): Promise<{ learningPaths: Item[]; mergedCertifications: Item[] }> {
  const arquivo = process.argv[2];
  if (arquivo) return JSON.parse(readFileSync(arquivo, "utf8"));
  const r = await fetch("https://learn.microsoft.com/api/catalog/?locale=pt-br");
  if (!r.ok) throw new Error(`Microsoft Learn respondeu ${r.status}`);
  return r.json();
}

async function main() {
  const catalogo = await carregar();
  const vistos = new Set<string>();
  const linhas: string[] = [];
  let trilhas = 0;
  let certificacoes = 0;

  for (const p of catalogo.learningPaths) {
    const titulo = p.title.trim();
    const chave = titulo.toLowerCase();
    if (vistos.has(chave) || !p.url) continue;
    const nivel = NIVEIS[p.levels?.[0] ?? ""] ?? "iniciante";
    const habilidades = habilidadesDe(p, nivel);
    if (habilidades.length === 0) continue;
    vistos.add(chave);
    trilhas++;
    linhas.push(
      "  " +
        JSON.stringify({
          titulo,
          instituicao: "Microsoft Learn",
          link: limparLink(p.url),
          gratuito: true,
          preco: "Gratuito (dá emblemas e troféus no Microsoft Learn, não certificado de conclusão)",
          cargaHoraria: Math.max(1, Math.round((p.duration_in_minutes ?? 60) / 60)),
          nivel,
          certificado: false,
          descricao: `${resumir(p.summary, 230)} Em português.`,
          habilidades,
        }) +
        ",",
    );
  }

  for (const c of catalogo.mergedCertifications) {
    const titulo = c.title.trim();
    const chave = titulo.toLowerCase();
    if (vistos.has(chave) || !c.url) continue;
    const nivel = NIVEIS[c.levels?.[0] ?? ""] ?? "iniciante";
    const habilidades = habilidadesDe(c, nivel);
    if (habilidades.length === 0) continue;
    vistos.add(chave);
    certificacoes++;
    linhas.push(
      "  " +
        JSON.stringify({
          titulo,
          instituicao: "Microsoft (certificação)",
          link: limparLink(c.url),
          gratuito: false,
          preco: "Prova paga; o Microsoft Learn tem trilhas de estudo gratuitas para ela",
          cargaHoraria: 30,
          nivel,
          certificado: true,
          descricao: `${resumir(c.summary, 200)} Certificação oficial da Microsoft, por prova. Carga de preparação estimada. Página em português.`,
          habilidades,
        }) +
        ",",
    );
  }

  const cabecalho = `import type { CursoBase } from "./cursos";

/**
 * GERADO por scripts/gerar-cursos-microsoft.ts a partir do catálogo público do Microsoft Learn (pt-BR). Não edite à mão:
 * rode \`npm run cursos:gerar-microsoft\` para atualizar. ${trilhas} trilhas de aprendizagem gratuitas e ${certificacoes} certificações (prova paga).
 * As trilhas dão emblemas no Microsoft Learn, não certificado de conclusão; por isso \`certificado\` é falso nelas.
 * A primeira habilidade de cada item é a principal. Carga horária das certificações é estimada.
 */
export const CURSOS_MICROSOFT: CursoBase[] = [
`;
  writeFileSync(new URL("../src/lib/dados/cursos-microsoft.ts", import.meta.url), `${cabecalho}${linhas.join("\n")}\n];\n`);
  console.log(`Trilhas: ${trilhas} · Certificações: ${certificacoes} · Total: ${trilhas + certificacoes}`);
}

main();
