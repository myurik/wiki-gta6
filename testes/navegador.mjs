// Abre todas as páginas de dist/ no navegador instalado: npm run build && npm run testar
// Confere 360 px e 1280 px, claro e escuro: rolagem lateral, erros, links, contraste e capturas em .capturas/.
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const raiz = fileURLToPath(new URL('..', import.meta.url));
// DIST e CAPTURAS deixam testar duas versões ao mesmo tempo (raiz e subpasta).
const dist = resolve(raiz, process.env.DIST || 'dist');
const capturas = resolve(raiz, process.env.CAPTURAS || '.capturas');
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

// Capítulos, missões e outras fichas da história: o nome não pode aparecer fora de um aviso.
const nomesOcultos = readdirSync(join(raiz, 'src/data'))
  .filter((a) => a !== 'fontes.json' && a !== 'duvidas.json')
  .flatMap((a) => JSON.parse(readFileSync(join(raiz, 'src/data', a), 'utf8')))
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

// Busca: cada entrada do índice precisa existir aberta no lugar para onde aponta, ou ser só o título de um aviso.
const entradas = JSON.parse(readFileSync(join(dist, 'busca.json'), 'utf8'));
const porPagina = Map.groupBy(entradas.filter((e) => e.onde !== 'Página'), (e) => e.rota.split(/[?#]/)[0]);
const semEntrada = new Set(['/', '/busca/', '/404.html', '/como-ler/']);
for (const p of paginas) {
  const rota = '/' + p.slice(base.length);
  if (!semEntrada.has(rota) && !porPagina.has(rota)) problemas.push(`busca: nenhum item de ${rota}`);
}
for (const [rota, itens] of porPagina) {
  await pag.goto(origem + base + rota.slice(1));
  const erros = await pag.evaluate((itens) => {
    const palavras = (s) => s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
    return itens.flatMap((e) => {
      const ancora = e.rota.split('#')[1];
      const alvo = ancora ? document.getElementById(ancora) : document.querySelector('main');
      if (!alvo) return [`${e.rota}: âncora não existe`];
      if (e.aviso) {
        if (e.segredo && ancora) {
          const card = alvo.querySelector(':scope > details.segredo');
          const certo = card && !card.open && !alvo.parentElement.closest('details') && card.querySelector('summary strong').textContent === e.titulo && card.querySelector('summary .linha').textContent === e.texto;
          return certo ? [] : [`${e.rota}: o card selado não bate com a busca`];
        }
        if (e.segredo) return [];
        const certo = alvo.matches('details') ? alvo : alvo.querySelector('details');
        const titulos = [certo?.querySelector('summary strong')?.textContent, alvo.querySelector('h2')?.textContent];
        if (!certo?.classList.contains(e.aviso) || !titulos.includes(e.titulo) || e.texto) return [`${e.rota}: entrada de aviso com algo além do título`];
        return [];
      }
      if (alvo.closest('details')) return [`${e.rota}: item fechado aparece na busca`];
      // Títulos e caixas de marcar só identificam o lugar: o texto está em volta.
      const copia = (/^(H2|H3|INPUT)$/.test(alvo.tagName) ? alvo.closest('section') ?? document.querySelector('main') : alvo).cloneNode(true);
      copia.querySelectorAll('details').forEach((d) => d.remove());
      // Junta com espaço, para a última palavra de uma célula não grudar na primeira da outra.
      const textos = document.createTreeWalker(copia, NodeFilter.SHOW_TEXT);
      const tem = new Set();
      while (textos.nextNode()) palavras(textos.currentNode.nodeValue).forEach((p) => tem.add(p));
      const faltam = palavras(`${e.titulo} ${e.texto ?? ''}`).filter((p) => !tem.has(p));
      return faltam.length ? [`${e.rota}: não está aberto na página: ${faltam.join(' ')}`] : [];
    });
  }, itens);
  problemas.push(...erros.map((e) => `busca: ${e}`));
}

// Busca na tela: digitar, abrir um item, voltar, nada encontrado e título de aviso.
const resultados = pag.locator('#resultados a');
await pag.goto(`${origem}${base}busca/`);
await pag.fill('#q', 'municao');
await pag.fill('#q', 'saco de boxe');
await resultados.first().waitFor();
await pag.screenshot({ path: join(capturas, 'busca-resultados-360-claro.png') });
if (await pag.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)) problemas.push('busca: resultados passam da largura');
for (const c of await pag.evaluate(medirContraste)) problemas.push(`busca: contraste baixo: ${c}`);
const comAncora = pag.locator('#resultados a[href*="/rotina/#"]').first();
const destino = new URL(await comAncora.getAttribute('href'), origem).hash;
await comAncora.click();
await pag.waitForURL('**/rotina/#*');
if (!(await pag.locator(destino).isVisible())) problemas.push('busca: o resultado não leva ao item');
await pag.goBack();
await resultados.first().waitFor();
if ((await pag.inputValue('#q')) !== 'saco de boxe') problemas.push('busca: Voltar perde a pesquisa');
await pag.fill('#q', 'qqqwwwzzz');
await pag.getByText('Nada encontrado').waitFor();
await pag.goto(`${origem}${base}busca/?q=mais+tarde+no+jogo`);
await pag.locator('#resultados .aviso.historia').first().waitFor();
await pag.screenshot({ path: join(capturas, 'busca-aviso-360-claro.png') });
for (const n of nomesOcultos) if (JSON.stringify(entradas).includes(n)) problemas.push(`busca: nome de capítulo futuro no índice: ${n}`);

// Easter eggs: selados na busca e na página, em 360 e 1280 px, claro e escuro.
const testarSegredos = async (largura, tema) => {
  const sufixo = `${largura}-${tema === 'light' ? 'claro' : 'escuro'}`;
  const erro = (m) => problemas.push(`easter eggs ${sufixo}: ${m}`);
  const outro = await nav.newContext({ viewport: { width: largura, height: largura === 360 ? 740 : 800 }, colorScheme: tema });
  try {
    const p = await outro.newPage();
    p.setDefaultTimeout(10_000);
    p.on('pageerror', (e) => erro(`erro de script: ${e.message}`));
    const foto = async (nome) => {
      for (const c of await p.evaluate(medirContraste)) erro(`${nome}: contraste baixo: ${c}`);
      if (await p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)) erro(`${nome}: passa da largura`);
      await p.screenshot({ path: join(capturas, `${nome}-${sufixo}.png`) });
    };
    const casos = {
      alien: 'Alienígena',
      satanás: 'Satanás',
      hulk: 'Hulk Vermelho',
      furacão: 'Furacões',
      pennywise: 'Palhaço do elevador',
      V8: 'Alienígena',
      'como salvar um alien e maximizar': 'Alienígena',
      'tempestades como ativar': 'Furacões',
      'prodigy gamers': 'Ilha do SOS',
      meteorito: 'Meteorito',
    };
    for (const [q, nome] of Object.entries(casos)) {
      await p.goto(`${origem}${base}busca/?q=${encodeURIComponent(q)}`);
      const achado = p.locator('#resultados a').first();
      await achado.waitFor();
      const titulo = await achado.locator('strong').textContent();
      if (titulo !== `Easter egg · ${nome}`) {
        erro(`"${q}" traz primeiro "${titulo}"`);
        continue;
      }
      if (!(await achado.locator('.selo svg').isVisible())) erro(`"${q}": sem cadeado`);
      const tudo = await p.textContent('#resultados');
      if (/maximizar seus status|como ativar|Como liberar/.test(tudo)) erro(`"${q}" mostra o título original de uma fonte`);
      if (q === 'alien' || q === 'furacão') await foto(`busca-segredo-${q === 'alien' ? 'alien' : 'furacao'}`);
      await achado.click();
      await p.waitForURL('**/easter-eggs/#segredo-*');
      const card = p.locator(':target > details.segredo');
      if ((await card.locator('summary strong').textContent()) !== titulo) erro(`"${q}" leva a outro card`);
      if (await p.locator('main details[open]').count()) erro(`"${q}" chega com algo aberto`);
      if (!(await card.locator('summary').isVisible())) erro(`"${q}": o card não aparece`);
      if (q === 'alien' || q === 'meteorito') await foto(`segredo-fechado-${q}`);
      await card.locator('summary').click();
      if ((await p.locator('main details[open]').count()) !== 1) erro(`"${q}": abrir um card mexe nos outros`);
      if (q === 'meteorito') await foto('segredo-aberto');
    }
  } catch (e) {
    erro(`o teste parou: ${e.message}`);
  } finally {
    await outro.close();
  }
};
await Promise.all([360, 1280].flatMap((largura) => ['light', 'dark'].map((tema) => testarSegredos(largura, tema))));
// Na página Fontes, os títulos originais continuam.
await pag.goto(`${origem}${base}fontes/`);
if (!(await pag.getByText('Como salvar um alien e maximizar seus status').isVisible())) problemas.push('fontes: sumiu o título original do V8');

// Campo do início no celular e do topo no PC.
for (const [largura, id] of [[360, '#q-inicio'], [1280, '#q-topo']]) {
  await pag.setViewportSize({ width: largura, height: 740 });
  await pag.goto(origem + base);
  await pag.fill(id, 'dinheiro');
  await pag.press(id, 'Enter');
  await pag.waitForURL('**/busca/?q=dinheiro');
  await resultados.first().waitFor();
}
await pag.screenshot({ path: join(capturas, 'busca-resultados-1280-claro.png') });
await pag.setViewportSize({ width: 360, height: 740 });

// Progresso, avisos e janelas, em 360 e 1280 px, claro e escuro.
const testarProgresso = async (largura, tema) => {
  const sufixo = `${largura}-${tema === 'light' ? 'claro' : 'escuro'}`;
  const erro = (m) => problemas.push(`checklists ${sufixo}: ${m}`);
  const outro = await nav.newContext({ viewport: { width: largura, height: largura === 360 ? 740 : 800 }, colorScheme: tema, hasTouch: largura === 360 });
  try {
    const p = await outro.newPage();
    p.setDefaultTimeout(10_000);
    p.on('pageerror', (e) => erro(`erro de script: ${e.message}`));
    // Em 360 px, imita o iPhone sem HTTPS, que não tem navigator.clipboard.
    if (largura === 360) await p.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
    await p.clock.install();
    await p.goto(`${origem}${base}checklists/`);
    const conferir = async (esperado, passo) => {
      const tem = await p.evaluate(() => [...document.querySelectorAll('[data-lista] input:checked')].map((c) => c.id).join());
      if (tem !== esperado) erro(`${passo}: marcadas "${tem}"`);
    };
    const toast = p.locator('#toast');
    const aviso = async (padrao, area = '#toast-status') => {
      const texto = (await toast.isVisible()) ? await toast.locator('p').textContent() : '(sem aviso)';
      if (!padrao.test(texto)) erro(`aviso errado: ${texto}, esperado ${padrao}`);
      await p
        .waitForFunction(([a, s]) => document.querySelector(a).textContent.startsWith(s), [area, texto])
        .catch(() => erro(`o leitor de tela não recebe: ${texto}`));
    };
    const foto = async (nome) => {
      await p.waitForFunction(() => document.getAnimations().every((a) => a.playState === 'finished'));
      for (const c of await p.evaluate(medirContraste)) erro(`${nome}: contraste baixo: ${c}`);
      const sobra = await p.evaluate(() => {
        const l = document.documentElement.clientWidth;
        const fora = (e) => e.checkVisibility() && (e.getBoundingClientRect().right > l + 1 || e.getBoundingClientRect().left < -1);
        return document.documentElement.scrollWidth > l || [...document.querySelectorAll('#toast, #toast *, dialog[open], dialog[open] *')].some(fora);
      });
      if (sobra) erro(`${nome}: passa da largura`);
      await p.screenshot({ path: join(capturas, `${nome}-${sufixo}.png`) });
    };

    // Sem nada marcado.
    await p.click('#desmarcar-todos');
    await aviso(/^Nenhum item/);
    await p.click('#baixar');
    await aviso(/^Nada marcado/, '#toast-alerta');

    // Exportar.
    await p.evaluate(() => localStorage.setItem('gta6wiki-ck', '{"a3":true,"a1":true,"a2":false,"b1":true,"z9":true}'));
    await p.reload();
    const [baixado] = await Promise.all([p.waitForEvent('download'), p.click('#baixar')]);
    const codigo = readFileSync(await baixado.path(), 'utf8');
    if (codigo !== 'gta6wiki-ck: a1, a3, b1, z9') erro(`arquivo errado: ${codigo}`);
    await aviso(/^Download iniciado/);
    await p.click('#copiar');
    await toast.getByText('Código copiado').waitFor();
    await foto('toast');
    if (largura === 360) {
      const cobre = await p.evaluate(() => document.querySelector('#toast').getBoundingClientRect().bottom > document.querySelector('.barra').getBoundingClientRect().top);
      if (cobre) erro('o aviso cobre a barra de atalhos');
    }
    await p.mouse.move(1, 1);
    await p.clock.fastForward(7000);
    if (await toast.isVisible()) erro('o aviso não some sozinho');
    await p.click('#copiar');
    await toast.getByText('Código copiado').waitFor();
    await p.click('#toast .fechar');
    if (await toast.isVisible()) erro('o aviso não fecha');
    await p.focus('#codigo');
    await p.keyboard.press('Control+V');
    const colado = await p.inputValue('#codigo');
    if (colado !== codigo) erro(`a cópia não chegou à área de transferência: "${colado}"`);

    // Importar código.
    await p.evaluate(() => localStorage.setItem('gta6wiki-ck', '{"a2":true,"z8":true}'));
    await p.reload();
    await p.fill('#codigo', 'qualquer coisa');
    await p.click('#importar');
    await aviso(/^Código inválido/, '#toast-alerta');
    await conferir('a2', 'código inválido');
    await foto('toast-erro');
    await p.fill('#codigo', codigo);
    await p.click('#importar');
    await aviso(/^3 itens importados\.$/);
    await conferir('a1,a2,a3,b1', 'importar código');
    await p.click('#desfazer-importacao');
    await aviso(/^Importação desfeita/);
    await conferir('a2', 'desfazer importação');

    // Janela de arquivo: fechar com Esc, tocando fora e com Cancelar.
    const modal = p.locator('#importar-arquivo');
    const fechamentos = {
      Esc: () => p.keyboard.press('Escape'),
      'toque fora': () => (largura === 360 ? p.touchscreen.tap(180, 20) : p.mouse.click(20, 400)),
      Cancelar: () => modal.getByText('Cancelar').click(),
    };
    for (const [como, agir] of Object.entries(fechamentos)) {
      await p.click('#escolher');
      if (!(await modal.isVisible())) erro('a janela de arquivo não abre');
      await agir();
      await modal.waitFor({ state: 'hidden' }).catch(() => erro(`a janela não fecha com ${como}`));
    }
    if ((await p.evaluate(() => document.activeElement.id)) !== 'escolher') erro('o foco não volta ao botão');
    await p.click('#escolher');
    await foto('modal-arquivo');
    const arq = (name, texto) => ({ name, mimeType: 'text/plain', buffer: Buffer.from(texto) });
    const [seletor] = await Promise.all([p.waitForEvent('filechooser'), p.click('#procurar')]);
    await seletor.setFiles(arq('foto.txt', 'nada a ver'));
    await modal.getByText('não é um progresso da wiki').waitFor();
    if (await p.isVisible('#confirmar-arquivo')) erro('deixa importar um arquivo errado');
    await foto('modal-erro');
    await p.setInputFiles('#arquivo', arq('gta6wiki-progresso-2026-12-19.txt', 'gta6wiki-ck: a1, a2, b1, z9'));
    await p.locator('#confirmar-arquivo').waitFor();
    const previa = await p.textContent('#previa');
    for (const s of [
      '3 itens no arquivo',
      'Primeiras horas (capítulo 1): 2 itens (1 já marcado aqui)',
      'Rotina de cada dia: 1 item',
      '2 itens para marcar. 1 já está marcado aqui.',
      'será ignorado',
    ]) {
      if (!previa.includes(s)) erro(`prévia sem "${s}": ${previa}`);
    }
    if (await p.textContent('#erro-arquivo')) erro('o erro antigo continua na janela');
    await conferir('a2', 'a prévia já mudou as marcas');
    await foto('modal-previa');
    await p.click('#confirmar-arquivo');
    await aviso(/^2 itens importados\. 1 já estava marcado\.$/);
    await conferir('a1,a2,b1', 'importar arquivo');

    // Arrastar e soltar.
    await p.click('#escolher');
    await p.evaluate(() => {
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(new File(['gta6wiki-ck: c1'], 'solto.txt'));
      for (const tipo of ['dragover', 'drop']) {
        const livre = document.querySelector('#area').dispatchEvent(new DragEvent(tipo, { dataTransfer, bubbles: true, cancelable: true }));
        if (livre) throw new Error(`${tipo} não foi tratado`);
      }
    });
    await p.click('#confirmar-arquivo');
    await conferir('a1,a2,b1,c1', 'soltar arquivo');

    // Desmarcar todos: confirma, desfaz e não mexe em chaves desconhecidas.
    await p.click('#desmarcar-todos');
    const pergunta = await p.textContent('#quantos-desmarcar');
    if (!pergunta.startsWith('4 itens serão desmarcados')) erro(`contagem errada na confirmação: ${pergunta}`);
    await foto('modal-desmarcar');
    await p.keyboard.press('Escape');
    await conferir('a1,a2,b1,c1', 'cancelar mudou as marcas');
    await p.click('#desmarcar-todos');
    await p.click('#confirmar-todos');
    await conferir('', 'desmarcar todos');
    await aviso(/^4 itens desmarcados/);
    await foto('toast-desfazer');
    await p.click('#toast .acao');
    await aviso(/^Marcas de volta/);
    await p.reload();
    await conferir('a1,a2,b1,c1', 'desfazer o desmarcar todos');
    if (!(await p.evaluate(() => JSON.parse(localStorage.getItem('gta6wiki-ck')).z8))) erro('apagou uma chave desconhecida');

    // Só pelo teclado: o foco vai para "Desfazer" e o aviso espera.
    await p.focus('#desmarcar-todos');
    await p.keyboard.press('Enter');
    await p.keyboard.press('Shift+Tab');
    await p.keyboard.press('Enter');
    if (!(await p.locator('#toast .acao').evaluate((b) => b === document.activeElement))) erro('teclado: o foco não vai para Desfazer');
    await p.clock.fastForward(20_000);
    if (!(await toast.isVisible())) erro('teclado: o aviso some com o foco nele');
    await p.keyboard.press('Enter');
    await conferir('a1,a2,b1,c1', 'desfazer pelo teclado');
  } catch (e) {
    erro(`o teste parou: ${e.message}`);
  } finally {
    await outro.close();
  }
};
// Um de cada vez: a área de transferência é uma só.
for (const largura of [360, 1280]) for (const tema of ['light', 'dark']) await testarProgresso(largura, tema);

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
console.log(`${paginas.length} páginas, ${links.size} links internos, capturas em ${capturas}`);
if (problemas.length) {
  console.error(`${problemas.length} problemas:\n- ${problemas.join('\n- ')}`);
  process.exitCode = 1;
} else console.log('Nenhum problema encontrado.');
