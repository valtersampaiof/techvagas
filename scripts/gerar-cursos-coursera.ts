/**
 * Gera `src/lib/dados/cursos-coursera.ts` a partir da API pública de cursos do Coursera
 * (https://api.coursera.org/api/courses.v1). Escolhe cursos de tecnologia em inglês cujo TÍTULO cita uma habilidade do
 * catálogo e que informam a carga horária, e distribui a escolha entre as habilidades (uma de cada vez, em rodízio) para o
 * catálogo não virar só "nuvem" e "Python". Nada é inventado: título, descrição, instituição, link e carga vêm da API.
 *
 * Uso:  npm run cursos:gerar-coursera            (baixa o catálogo, ~25 mil cursos; leva alguns minutos)
 *       npm run cursos:gerar-coursera -- arq.json (usa um catálogo já baixado; o arquivo tem { courses, partners })
 *       npm run cursos:gerar-coursera -- arq.json pt (gera `cursos-coursera-pt.ts`, só com os cursos em português)
 */
import { readFileSync, writeFileSync } from "node:fs";
import { HABILIDADES } from "../src/lib/dados/habilidades";
import { extrairHabilidades } from "../src/lib/extrair-habilidades";
import type { Nivel } from "../src/lib/niveis";

type Curso = {
  name: string;
  slug: string;
  description?: string;
  workload?: string;
  primaryLanguages?: string[];
  certificates?: string[];
  domainTypes?: { domainId: string }[];
  partnerIds?: string[];
};
type Catalogo = { courses: Curso[]; partners: Record<string, string> };

const PT = process.argv[3] === "pt";
const TOTAL_DESEJADO = 800;
// Em português há poucos cursos: entram todos, sem teto por instituição.
const MAXIMO_POR_INSTITUICAO = PT ? TOTAL_DESEJADO : 40;
const DOMINIOS = ["computer-science", "information-technology", "data-science"];

async function baixar(): Promise<Catalogo> {
  const campos = "name,slug,description,workload,primaryLanguages,certificates,domainTypes,partnerIds";
  const courses: Curso[] = [];
  const partners: Record<string, string> = {};
  let inicio = 0;
  for (;;) {
    const r = await fetch(`https://api.coursera.org/api/courses.v1?start=${inicio}&limit=100&fields=${campos}&includes=partnerIds&fields=partners.v1(name)`);
    if (!r.ok) throw new Error(`Coursera respondeu ${r.status} em ${inicio}`);
    const j = (await r.json()) as { elements: Curso[]; linked?: Record<string, { id: string; name: string }[]>; paging?: { next?: string } };
    courses.push(...j.elements);
    for (const p of j.linked?.["partners.v1"] ?? []) partners[p.id] = p.name;
    if (!j.paging?.next || j.elements.length === 0) break;
    inicio = Number(j.paging.next);
  }
  return { courses, partners };
}

/** "4 weeks of study, 2-4 hours a week" -> 12; "1 hour 30 minutes" -> 2; sem informação confiável -> null. */
export function horasDaCarga(texto: string | undefined): number | null {
  if (!texto) return null;
  // Os cursos em português informam a carga em português: "4 semanas, de 4 a 5 horas por semana".
  const t = texto
    .toLowerCase()
    .replace(/(\d)\s*(?:a|à|–|—)\s*(\d)/g, "$1-$2")
    .replace(/(?:por|\/)\s*semana/g, " per week")
    .replace(/semanas?/g, "weeks")
    .replace(/horas?/g, "hours")
    .replace(/minutos?/g, "minutes");
  // "5 horas por semana", sem dizer quantas semanas, não dá o total.
  if (/per week/.test(t) && !/\d+\s*weeks?/.test(t) && /semana/i.test(texto)) return null;
  const semanas = /(\d+)\s*weeks?/.exec(t);
  const porSemana = /(\d+)(?:\s*-\s*(\d+))?\s*hours?\s*(?:a|per)\s*week/.exec(t);
  if (semanas && porSemana) {
    const media = (Number(porSemana[1]) + Number(porSemana[2] ?? porSemana[1])) / 2;
    return Math.max(1, Math.round(Number(semanas[1]) * media));
  }
  const h = /(\d+)\s*hours?/.exec(t);
  const m = /(\d+)\s*minutes?/.exec(t);
  if (!h && !m) return null;
  return Math.max(1, Math.round(Number(h?.[1] ?? 0) + Number(m?.[1] ?? 0) / 60));
}

/** O Coursera não informa nível. Só marcamos "iniciante" ou "avançado" quando o título diz; o resto fica "intermediário". */
function nivelDoTitulo(titulo: string): Nivel {
  if (/\b(introduction|intro|fundamentals?|basics?|beginners?|getting started|essentials?|foundations?|first steps|101|introdução|fundamentos|primeiros passos|básico)\b/i.test(titulo)) return "iniciante";
  if (/\b(advanced|expert|mastering|master class|deep dive)\b|avançad/i.test(titulo)) return "avancado";
  return "intermediario";
}

function limpar(texto: string): string {
  return texto.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function resumir(texto: string, limite: number): string {
  const t = limpar(texto);
  if (t.length <= limite) return t;
  const corte = t.slice(0, limite);
  const fim = Math.max(corte.lastIndexOf(". "), corte.lastIndexOf(" "));
  return `${corte.slice(0, fim > 80 ? fim : limite).replace(/[.,;:]$/, "")}…`;
}

async function main() {
  const arquivo = process.argv[2];
  const catalogo: Catalogo = arquivo ? JSON.parse(readFileSync(arquivo, "utf8")) : await baixar();

  type Candidato = { curso: Curso; titulo: string; instituicao: string; horas: number; nivel: Nivel; habilidades: string[]; nota: number };
  const candidatos: Candidato[] = [];
  const vistos = new Set<string>();
  for (const c of catalogo.courses) {
    const dominios = (c.domainTypes ?? []).map((d) => d.domainId);
    if (!dominios.some((d) => DOMINIOS.includes(d))) continue;
    if (!(c.primaryLanguages ?? []).some((l) => (PT ? l.startsWith("pt") : l === "en"))) continue;
    const titulo = limpar(c.name);
    const descricao = limpar(c.description ?? "");
    const horas = horasDaCarga(c.workload);
    const parceiro = c.partnerIds?.map((id) => catalogo.partners[id]).find(Boolean);
    if (!titulo || titulo.length > 140 || horas === null || horas > 200 || !parceiro || descricao.length < 60) continue;
    const habilidades = extrairHabilidades(titulo, HABILIDADES);
    if (habilidades.length === 0) continue;
    const instituicao = parceiro === "Coursera" ? "Coursera" : `${parceiro} (Coursera)`;
    const chave = `${instituicao}|${titulo}`.toLowerCase();
    if (vistos.has(chave)) continue;
    vistos.add(chave);
    const nota = Number(c.certificates?.includes("VerifiedCert") ?? false) * 2 + Number(descricao.length > 200);
    candidatos.push({ curso: c, titulo, instituicao, horas, nivel: nivelDoTitulo(titulo), habilidades: habilidades.slice(0, 3), nota });
  }

  // Rodízio entre habilidades principais (a primeira de cada curso), respeitando um teto por instituição.
  const porHabilidade = new Map<string, Candidato[]>();
  for (const c of candidatos.sort((a, b) => b.nota - a.nota || a.titulo.localeCompare(b.titulo))) {
    const lista = porHabilidade.get(c.habilidades[0]) ?? [];
    lista.push(c);
    porHabilidade.set(c.habilidades[0], lista);
  }
  const escolhidos: Candidato[] = [];
  const porInstituicao = new Map<string, number>();
  const filas = [...porHabilidade.entries()].sort((a, b) => a[1].length - b[1].length).map(([, l]) => l);
  while (escolhidos.length < TOTAL_DESEJADO && filas.some((f) => f.length > 0)) {
    for (const fila of filas) {
      while (fila.length > 0) {
        const c = fila.shift()!;
        if ((porInstituicao.get(c.instituicao) ?? 0) >= MAXIMO_POR_INSTITUICAO) continue;
        porInstituicao.set(c.instituicao, (porInstituicao.get(c.instituicao) ?? 0) + 1);
        escolhidos.push(c);
        break;
      }
      if (escolhidos.length >= TOTAL_DESEJADO) break;
    }
  }

  const linhas = escolhidos
    .sort((a, b) => a.instituicao.localeCompare(b.instituicao) || a.titulo.localeCompare(b.titulo))
    .map((c) => {
      const comCertificado = c.curso.certificates?.includes("VerifiedCert") ?? false;
      return (
        "  " +
        JSON.stringify({
          titulo: c.titulo,
          instituicao: c.instituicao,
          link: `https://www.coursera.org/learn/${c.curso.slug}`,
          gratuito: false,
          preco: comCertificado
            ? "Certificado pago ou incluído na assinatura Coursera Plus; há ajuda financeira. Veja no curso se há modo ouvinte gratuito."
            : "Assinatura Coursera; veja no curso o que dá para assistir de graça.",
          cargaHoraria: c.horas,
          nivel: c.nivel,
          certificado: comCertificado,
          descricao: `${resumir(c.curso.description ?? "", 220)} Em ${PT ? "português" : "inglês"}.`,
          habilidades: c.habilidades.map((s) => [s, c.nivel]),
        }) +
        ","
      );
    });

  const cabecalho = `import type { CursoBase } from "./cursos";

/**
 * GERADO por scripts/gerar-cursos-coursera.ts a partir da API pública do Coursera. Não edite à mão: rode
 * \`npm run cursos:gerar-coursera${PT ? " -- arq.json pt" : ""}\` para atualizar. ${escolhidos.length} cursos de tecnologia, em ${PT ? "português" : "inglês"}.
 * O Coursera não informa o nível: "iniciante" e "avançado" vêm de palavras do título; os demais ficam "intermediário".
 * A habilidade vem do título. Gratuidade e certificado mudam: confira no site antes de se inscrever.
 */
export const CURSOS_COURSERA${PT ? "_PT" : ""}: CursoBase[] = [
`;
  writeFileSync(new URL(`../src/lib/dados/cursos-coursera${PT ? "-pt" : ""}.ts`, import.meta.url), `${cabecalho}${linhas.join("\n")}\n];\n`);
  console.log(`Candidatos: ${candidatos.length} · Escolhidos: ${escolhidos.length} · Instituições: ${porInstituicao.size}`);
}

if (process.argv[1]?.endsWith("gerar-cursos-coursera.ts")) main();
