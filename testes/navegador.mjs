// Abre todas as páginas de dist/ no navegador instalado: npm run build && npm run testar
// Confere 360 px e 1280 px, claro e escuro: rolagem lateral, erros, links, contraste e capturas em .capturas/.
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { extname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const dist = join(raiz, 'dist');
const capturas = join(raiz, '.capturas');
const base = (process.env.BASE_PATH || '/').replace(/\/?$/, '/');

const { LOCALAPPDATA = '', PROGRAMFILES = '', 'PROGRAMFILES(X86)': X86 = '' } = process.env;
const navegador = [
  process.env.NAVEGADOR,
  join(LOCALAPPDATA, 'BraveSoftware/Brave-Browser/Application/brave.exe'),
  join(PROGRAMFILES, 'Google/Chrome/Application/chrome.exe'),
  join(X86, 'Microsoft/Edge/Application/msedge.exe'),
].find((c) => c && existsSync(c));
if (!navegador) throw new Error('Nenhum navegador encontrado. Defina NAVEGADOR com o caminho do executável.');
if (!existsSync(dist)) throw new Error('Rode "npm run build" antes.');

const tipos = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json' };
const achar = (caminho) => {
  if (!caminho.startsWith(base)) return null;
  let arq = join(dist, decodeURIComponent(caminho.slice(base.length)));
  if (arq !== dist && !arq.startsWith(dist + sep)) return null;
  if (existsSync(arq) && statSync(arq).isDirectory()) arq = join(arq, 'index.html');
  return existsSync(arq) ? arq : null;
};
const servidor = createServer((req, res) => {
  const arq = achar(new URL(req.url, 'http://x').pathname);
  if (!arq) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': tipos[extname(arq)] ?? 'application/octet-stream' }).end(readFileSync(arq));
});
await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));
const origem = `http://127.0.0.1:${servidor.address().port}`;

const paginas = readdirSync(dist, { recursive: true })
  .filter((a) => a.endsWith('.html'))
  .map((a) => base + relative('.', a).replaceAll(sep, '/').replace(/index\.html$/, ''));

const nomesOcultos = JSON.parse(readFileSync(join(raiz, 'src/data/capitulos.json'), 'utf8'))
  .filter((c) => c.spoiler === 'historia')
  .map((c) => c.nome);

rmSync(capturas, { recursive: true, force: true });
mkdirSync(capturas);
const problemas = [];
const links = new Set();
const ids = new Map();
const nav = await chromium.launch({ executablePath: navegador });

// Roda dentro da página: contraste mínimo WCAG AA de cada texto visível sobre fundo liso.
const medirContraste = () => {
  const tela = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgba = (cor) => {
    tela.clearRect(0, 0, 1, 1);
    tela.fillStyle = cor;
    tela.fillRect(0, 0, 1, 1);
    return [...tela.getImageData(0, 0, 1, 1).data];
  };
  const luz = (c) => {
    const [r, g, b] = c.slice(0, 3).map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ruins = new Set();
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('svg, .capa') || !el.checkVisibility()) continue;
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim())) continue;
    let pai = el;
    while (pai && rgba(getComputedStyle(pai).backgroundColor)[3] < 255) pai = pai.parentElement;
    const est = getComputedStyle(el);
    const [a, b] = [luz(rgba(est.color)), luz(rgba(pai ? getComputedStyle(pai).backgroundColor : 'white'))];
    const razao = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    const px = parseFloat(est.fontSize);
    const grande = px >= 24 || (px >= 18.66 && est.fontWeight >= 700);
    if (razao < (grande ? 3 : 4.5)) ruins.add(`"${el.textContent.trim().slice(0, 30)}" ${razao.toFixed(2)}`);
  }
  return [...ruins];
};

for (const largura of [360, 1280]) {
  for (const tema of ['light', 'dark']) {
    const ctx = await nav.newContext({ viewport: { width: largura, height: largura === 360 ? 740 : 800 }, colorScheme: tema });
    for (const caminho of paginas) {
      const onde = `${caminho} ${largura}px ${tema === 'light' ? 'claro' : 'escuro'}`;
      const pag = await ctx.newPage();
      pag.on('pageerror', (e) => problemas.push(`${onde}: erro de script: ${e.message}`));
      pag.on('console', (m) => m.type() === 'error' && problemas.push(`${onde}: console: ${m.text()}`));
      pag.on('request', (r) => {
        const u = new URL(r.url());
        if (u.protocol.startsWith('http') && u.origin !== origem) problemas.push(`${onde}: pedido externo: ${u.origin}`);
      });
      await pag.goto(origem + caminho, { waitUntil: 'load' });
      // Do capítulo 3 em diante, nada pode aparecer fora de um aviso fechado.
      const aberto = await pag.evaluate(() => {
        const copia = document.body.cloneNode(true);
        copia.querySelectorAll('details, script').forEach((d) => d.remove());
        return [copia.textContent, document.title, document.querySelector('meta[name=description]').content].join(' ');
      });
      for (const n of nomesOcultos) if (aberto.includes(n)) problemas.push(`${onde}: nome de capítulo futuro aberto: ${n}`);
      if (/cap(ítulo|\.)\s*[345]/i.test(aberto)) problemas.push(`${onde}: cita o capítulo 3 em diante fora de um aviso`);
      await pag.evaluate(() => document.fonts.ready);
      // Abre os avisos de spoiler para medir também o que está dentro deles.
      await pag.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)));
      const info = await pag.evaluate(() => {
        const limite = document.documentElement.clientWidth;
        return {
          sobra: document.documentElement.scrollWidth - limite,
          largos: [...document.querySelectorAll('main *')].filter((e) => e.getBoundingClientRect().right > limite + 1).slice(0, 3).map((e) => e.tagName + '.' + e.className),
          links: [...document.querySelectorAll('a[href]')].map((a) => a.href),
          ids: [...document.querySelectorAll('[id]')].map((e) => e.id),
          h1: document.querySelectorAll('h1').length,
        };
      });
      if (info.sobra > 0 || info.largos.length) problemas.push(`${onde}: passa da largura (${info.sobra}px) ${info.largos}`);
      if (info.h1 !== 1) problemas.push(`${onde}: tem ${info.h1} h1`);
      for (const c of await pag.evaluate(medirContraste)) problemas.push(`${onde}: contraste baixo: ${c}`);
      info.links.forEach((l) => l.startsWith(origem) && links.add(l));
      ids.set(caminho, new Set(info.ids));
      const nome = caminho.slice(base.length).replace(/\/$|\.html$/g, '').replaceAll('/', '_') || 'inicio';
      await pag.screenshot({ path: join(capturas, `${nome}-${largura}-${tema === 'light' ? 'claro' : 'escuro'}.png`), fullPage: true });
      await pag.close();
    }
    await ctx.close();
  }
}

for (const l of links) {
  const u = new URL(l);
  if (!achar(u.pathname)) problemas.push(`link quebrado: ${u.pathname}`);
  else if (u.hash && ids.has(u.pathname) && !ids.get(u.pathname).has(decodeURIComponent(u.hash.slice(1)))) problemas.push(`âncora inexistente: ${u.pathname}${u.hash}`);
}

// Menu do celular e troca de tema.
const ctx = await nav.newContext({ viewport: { width: 360, height: 740 }, colorScheme: 'light' });
const pag = await ctx.newPage();

// Checklists: usa as marcas da versão 1, salva, desfaz e não apaga chaves que não conhece.
const salvo = () => pag.evaluate(() => JSON.parse(localStorage.getItem('gta6wiki-ck')));
await pag.goto(origem + base);
await pag.evaluate(() => localStorage.setItem('gta6wiki-ck', '{"a1":true,"a2":false,"z9":true}'));
await pag.goto(`${origem}${base}checklists/`);
if (!(await pag.isChecked('#a1'))) problemas.push('checklist: não leu a marca da versão 1');
await pag.check('#a3');
await pag.reload();
if (!(await pag.isChecked('#a1')) || !(await pag.isChecked('#a3')) || (await pag.isChecked('#a2'))) problemas.push('checklist: não manteve as marcas ao recarregar');
const botaoA = pag.locator('#lista-a [data-desmarcar]');
await botaoA.click();
let marcas = await salvo();
if (marcas.a1 || marcas.a3 || !marcas.z9) problemas.push('checklist: "Desmarcar tudo" salvou errado');
await botaoA.click();
marcas = await salvo();
if (!marcas.a1 || !marcas.a3 || marcas.a2) problemas.push('checklist: "Desfazer" não voltou as marcas');
if ((await pag.textContent('#lista-a [data-feitos]')) !== '2 de 7') problemas.push('checklist: contagem errada');

// Spoilers: fechados por padrão, e um link direto abre só o aviso em volta do item.
await pag.goto(`${origem}${base}easter-eggs/`);
if (await pag.locator('main details[open]').count()) problemas.push('há spoiler aberto ao entrar na página');
await pag.goto(`${origem}${base}easter-eggs/#papagaio-falante`);
await pag.reload();
if (!(await pag.locator('#papagaio-falante').isVisible())) problemas.push('link direto não abre o spoiler');
if ((await pag.locator('main details[open]').count()) !== 1) problemas.push('link direto abriu spoilers a mais');
// Avisos da história: continuam fechados mesmo com link direto.
await pag.goto(`${origem}${base}capitulos/#capitulo-3`);
if (!(await pag.locator('#capitulo-3').count())) problemas.push('falta o aviso do capítulo 3');
if (await pag.locator('main details[open]').count()) problemas.push('link direto abriu um aviso da história');
await pag.goto(origem + base);
await pag.click('#abrir-menu');
if (!(await pag.locator('#menu').isVisible())) problemas.push('o menu do celular não abre');
await pag.screenshot({ path: join(capturas, 'menu-360-claro.png') });
await pag.keyboard.press('Escape');
if (await pag.locator('#menu').isVisible()) problemas.push('o menu do celular não fecha com Esc');
for (const nome of ['automatico', 'claro', 'escuro']) {
  await pag.locator('header').screenshot({ path: join(capturas, `topo-${nome}.png`) });
  if (nome !== 'escuro') await pag.click('#tema');
}
await pag.reload();
if ((await pag.evaluate(() => document.documentElement.dataset.tema)) !== 'escuro') problemas.push('o tema escolhido não fica salvo');

await nav.close();
servidor.close();
console.log(`${paginas.length} páginas, ${links.size} links internos, capturas em .capturas/`);
if (problemas.length) {
  console.error(`${problemas.length} problemas:\n- ${problemas.join('\n- ')}`);
  process.exitCode = 1;
} else console.log('Nenhum problema encontrado.');
