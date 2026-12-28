// Confere o dist gerado: links internos, ícone e idioma. Só a página inicial existe em inglês;
// as demais são em português e nenhum link pode apontar para /en/<página>. Uso: bun scripts/check-dist.mjs
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const BASE = '/gravity-falls-arg';
const DIST = 'dist';
const PAGINAS = 9;

const html = readdirSync(DIST, { recursive: true }).filter((f) => f.endsWith('.html'));
const arquivo = (url) => {
  const p = join(DIST, decodeURIComponent(url.slice(BASE.length)));
  return (existsSync(p) && statSync(p).isFile()) || existsSync(join(p, 'index.html'));
};
const erros = [];
if (html.length !== PAGINAS) erros.push(`esperadas ${PAGINAS} páginas, geradas ${html.length}`);
let links = 0;
for (const f of html) {
  const conteudo = readFileSync(join(DIST, f), 'utf8');
  const pagina = relative('.', join(DIST, f));
  for (const [, url] of conteudo.matchAll(/(?:href|src)="(\/(?!\/)[^"#?]*)/g)) {
    links += 1;
    if (url !== BASE && !url.startsWith(BASE + '/')) erros.push(`${pagina}: fora da base: ${url}`);
    else if (!arquivo(url)) erros.push(`${pagina}: sem destino: ${url}`);
    else if (url.startsWith(`${BASE}/en/`) && url !== `${BASE}/en/`) erros.push(`${pagina}: inglês além da inicial: ${url}`);
  }
  const icones = [...conteudo.matchAll(/<link rel="icon"[^>]*href="([^"]+)"/g)].map((m) => m[1]);
  if (!icones.length) erros.push(`${pagina}: sem ícone`);
  for (const i of icones) if (i !== `${BASE}/favicon.svg` || !arquivo(i)) erros.push(`${pagina}: ícone inválido: ${i}`);
}
if (!links) erros.push('nenhum link interno encontrado');
if (erros.length) {
  console.error(erros.join('\n'));
  process.exit(1);
}
console.log(`dist: ${html.length} páginas, ${links} links internos e ícones conferidos`);
