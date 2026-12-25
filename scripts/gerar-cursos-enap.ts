/**
 * Gera `src/lib/dados/cursos-enap.ts` a partir do catálogo público da Escola Virtual de Governo (EV.G, da Enap):
 * cursos gratuitos, com certificado, abertos a qualquer pessoa. Entram os que são em português e cujo TÍTULO cita uma
 * habilidade do catálogo, sem os voltados só a servidor público. Nada é inventado: título, descrição, carga horária e endereço vêm da própria escola.
 *
 * Uso:  npm run cursos:gerar-enap
 */
import { writeFileSync } from "node:fs";
import { HABILIDADES } from "../src/lib/dados/habilidades";
import { extrairHabilidades } from "../src/lib/extrair-habilidades";
import type { Nivel } from "../src/lib/niveis";

const ENDERECO = "https://api-evg.enap.gov.br/v1/cursos";

type Curso = { tx_nome_curso: string; tx_slug: string; tx_apresentacao?: string; tx_idioma?: string; qt_carga_horaria?: number };

/** Cursos feitos para quem trabalha no governo (ou em escola) não ajudam quem procura emprego em TI. */
const SO_PARA_SERVIDOR =
  /p[uú]blic[oa]|public sector|\bgovern|\bSISP\b|\bSiop\b|\bPGD\b|estatais|justi[cç]a|do direito|educa[cç]|educacion|biblioteca|licita|munic[ií]pio|sistemas de sa[uú]de|^Eixo \d/i;

async function baixar(): Promise<Curso[]> {
  const cursos: Curso[] = [];
  for (let pagina = 1; ; pagina++) {
    const r = await fetch(`${ENDERECO}?limit=100&page=${pagina}`, { headers: { "User-Agent": "techvagas (vagas de TI e cursos)" } });
    if (!r.ok) throw new Error(`EV.G respondeu ${r.status} na página ${pagina}`);
    const j = (await r.json()) as { data: Curso[]; meta: { last_page: number } };
    cursos.push(...j.data);
    if (pagina >= j.meta.last_page) return cursos;
  }
}

function resumir(texto: string, limite: number): string {
  const t = texto.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
  if (t.length <= limite) return t;
  const corte = t.slice(0, limite);
  const fim = Math.max(corte.lastIndexOf(". "), corte.lastIndexOf(" "));
  return `${corte.slice(0, fim > 80 ? fim : limite).replace(/[.,;:]$/, "")}…`;
}

/** A escola não informa o nível e os cursos são curtos e introdutórios: só sobe quando o título diz. */
function nivelDoTitulo(titulo: string): Nivel {
  if (/avançad/i.test(titulo)) return "avancado";
  if (/intermediári/i.test(titulo)) return "intermediario";
  return "iniciante";
}

async function main() {
  const vistos = new Set<string>();
  const linhas: string[] = [];
  for (const c of await baixar()) {
    const titulo = c.tx_nome_curso.replace(/\s+/g, " ").trim();
    const horas = Math.round(c.qt_carga_horaria ?? 0);
    const descricao = resumir(c.tx_apresentacao ?? "", 220);
    const habilidades = extrairHabilidades(titulo, HABILIDADES).slice(0, 3);
    // Alguns cursos em espanhol ou inglês vêm sem idioma marcado como outro; o título denuncia.
    if (c.tx_idioma !== "Português" || /español|\ben el\b|\bin the\b|\bwith\b/i.test(titulo)) continue;
    if (SO_PARA_SERVIDOR.test(titulo)) continue;
    if (!c.tx_slug || horas < 1 || horas > 600 || descricao.length < 20 || habilidades.length === 0 || vistos.has(titulo.toLowerCase())) continue;
    vistos.add(titulo.toLowerCase());
    const nivel = nivelDoTitulo(titulo);
    linhas.push(
      "  " +
        JSON.stringify({
          titulo,
          instituicao: "Escola Virtual.Gov (ENAP)",
          link: `https://www.escolavirtual.gov.br/cursos/${c.tx_slug}`,
          gratuito: true,
          preco: "Gratuito, com certificado",
          cargaHoraria: horas,
          nivel,
          certificado: true,
          descricao: `${descricao} Em português.`,
          habilidades: habilidades.map((s) => [s, nivel]),
        }) +
        ",",
    );
  }

  const cabecalho = `import type { CursoBase } from "./cursos";

/**
 * GERADO por scripts/gerar-cursos-enap.ts a partir do catálogo público da Escola Virtual de Governo (Enap). Não edite à
 * mão: rode \`npm run cursos:gerar-enap\` para atualizar. ${linhas.length} cursos gratuitos, com certificado, em português.
 */
export const CURSOS_ENAP: CursoBase[] = [
`;
  writeFileSync(new URL("../src/lib/dados/cursos-enap.ts", import.meta.url), `${cabecalho}${linhas.sort().join("\n")}\n];\n`);
  console.log(`Cursos da Enap: ${linhas.length}`);
}

main();
