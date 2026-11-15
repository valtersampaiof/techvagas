import { CURSOS } from "../src/lib/dados/cursos";
import { HABILIDADES } from "../src/lib/dados/habilidades";
const slugs = new Set(HABILIDADES.map((h) => h.slug));
const niveis = new Set(["iniciante", "intermediario", "avancado"]);
const erros: string[] = [];
const chaves = new Set<string>();
for (const c of CURSOS) {
  const id = `${c.instituicao} | ${c.titulo}`;
  const k = id.toLowerCase();
  if (chaves.has(k)) erros.push(`duplicado: ${id}`); chaves.add(k);
  if (!c.titulo.trim() || !c.instituicao.trim()) erros.push(`vazio: ${id}`);
  try { const u = new URL(c.link); if (u.protocol !== "https:") erros.push(`não-https: ${id}`); } catch { erros.push(`link inválido: ${id}`); }
  if (!niveis.has(c.nivel)) erros.push(`nível: ${id}`);
  if (!Number.isInteger(c.cargaHoraria) || c.cargaHoraria < 1 || c.cargaHoraria > 600) erros.push(`carga ${c.cargaHoraria}: ${id}`);
  if (c.habilidades.length === 0) erros.push(`sem habilidade: ${id}`);
  for (const [s, n] of c.habilidades) { if (!slugs.has(s)) erros.push(`habilidade ${s}: ${id}`); if (!niveis.has(n)) erros.push(`nível da habilidade: ${id}`); }
  if (new Set(c.habilidades.map((h) => h[0])).size !== c.habilidades.length) erros.push(`habilidade repetida: ${id}`);
  if (c.descricao.trim().length < 20) erros.push(`descrição curta: ${id}`);
  if (c.gratuito && /^pago/i.test(c.preco)) erros.push(`gratuito mas preço pago: ${id}`);
  if (/<[a-z/][^>]*>|&[a-z]+;/i.test(c.titulo + c.descricao)) erros.push(`HTML sobrando: ${id}`);
  if (/\s{2,}/.test(c.titulo)) erros.push(`espaços duplos no título: ${id}`);
}
console.log(`${CURSOS.length} cursos, ${erros.length} problemas`);
erros.slice(0, 40).forEach((e) => console.log(" -", e));
