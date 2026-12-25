// Abre todas as páginas de dist/ no navegador instalado: npm run build && npm run testar
// Confere 360 px e 1280 px, claro e escuro: rolagem lateral, erros, links, contraste e capturas em .capturas/.
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { availableParallelism } from 'node:os';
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

const tipos = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.webp': 'image/webp' };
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

const dados = Object.fromEntries(
  readdirSync(join(raiz, 'src/data')).map((a) => [a.replace('.json', ''), JSON.parse(readFileSync(join(raiz, 'src/data', a), 'utf8'))]),
);
// Fichas com aviso de história no próprio capítulo 1: o nome não pode aparecer fora do aviso.
const nomesOcultos = Object.entries(dados)
  .filter(([a]) => a !== 'fontes' && a !== 'duvidas')
  .flatMap(([, l]) => l)
  .filter((c) => c.spoiler === 'historia')
  .map((c) => c.nome);
// Nomes de capítulos futuros: fichas com capituloMin, nomes dos capítulos e trechos marcados com {capN:...}.
// Quem escolheu um capítulo antes não pode ver nenhum deles: nem no texto, nem no título, nem num endereço.
// Easter eggs ficam de fora: seguem selados, com o nome à mostra, em qualquer capítulo.
// Palavras comuns que também são nome de ficha não contam.
const COMUNS = new Set(['Caça']);
const futuros = new Map();
const anotar = (nome, cap) => nome.length > 3 && !COMUNS.has(nome) && futuros.set(nome, Math.min(cap, futuros.get(nome) ?? 9));
for (const [a, l] of Object.entries(dados)) {
  if (a === 'easter-eggs') continue;
  for (const i of l) {
    if (a === 'capitulos' && i.numero > 1) anotar(i.nome, i.numero);
    else if (a === 'checklists') i.capituloMin > 1 && i.itens.forEach((t) => !t.texto.includes('{cap') && anotar(t.texto, i.capituloMin));
    else if (i.capituloMin > 1 && a !== 'fontes') anotar(i.nome, i.capituloMin);
  }
  for (const [, cap, nome] of JSON.stringify(l).matchAll(/\{cap([2-6]):([^|}]+)/g)) anotar(nome, Number(cap));
}
const fatia = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** Nomes que quem está no capítulo "cap" ainda não pode ver. */
const proibidos = (cap) => [...futuros].filter(([, c]) => c > cap).map(([nome]) => nome);
/** Títulos de fontes que citam capítulos seguintes. */
const titulosFuturos = (cap) => dados.fontes.filter((f) => f.capituloMin > cap).map((f) => f.titulo);
/** Abre todos os avisos, inclusive os que aparecem ao abrir outro. */
const abrirTudo = () =>
  new Promise((ok) => {
    let voltas = 0;
    const passo = () => {
      const fechados = [...document.querySelectorAll('details:not([open])')];
      fechados.forEach((d) => (d.open = true));
      if (!fechados.length || ++voltas > 5) return ok();
      setTimeout(passo, 30);
    };
    passo();
  });

rmSync(capturas, { recursive: true, force: true });
mkdirSync(capturas);
const problemas = [];
const links = new Set();
const ids = new Map();
const nav = await chromium.launch({ executablePath: navegador });
// Partes que não dependem umas das outras rodam ao mesmo tempo, até 8 (menos em máquina com poucos núcleos).
const juntas = async (lista) => {
  const fila = lista.values();
  await Promise.all(Array.from({ length: Math.min(8, availableParallelism()) }, async () => {
    for (const tarefa of fila) await tarefa();
  }));
};
const tarefas = []; // rodam no fim

// Roda dentro da página: contraste mínimo WCAG AA de cada texto visível sobre fundo liso.
// A capa, o cabeçalho solto da home e a faixa têm imagem atrás do texto: quem mede é medirNaImagem.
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
    if (el.closest('svg, .capa, .faixa') || (el.closest('.solto .topo') && !el.closest('[popover]')) || !el.checkVisibility()) continue;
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

// A foto vai só até o fim da capa ou da faixa: janela larga inteira demora.
const recortar = async (p) => ({ clip: { x: 0, y: 0, ...(await p.evaluate(() => ({ width: innerWidth, height: Math.min(innerHeight, Math.ceil(document.querySelector('.capa, .faixa').getBoundingClientRect().bottom)) }))) } });

// Capa e cabeçalho solto, ou faixa: o contraste sai dos pontos da tela atrás de cada texto, com o texto escondido.
// Vale o pior ponto, com mínimo de 4,5 em qualquer tamanho de letra. A sombra do texto não conta a favor.
const medirNaImagem = async (p, minimo = 10) => {
  const textos = await p.evaluate(async () => {
    // Sem a imagem desenhada, o fundo escuro de reserva passaria no teste.
    await document.querySelector(':is(.capa, .faixa) img').decode();
    const achados = [];
    for (const area of document.querySelectorAll('.capa, .solto .topo, .faixa')) {
      const anda = document.createTreeWalker(area, NodeFilter.SHOW_TEXT);
      while (anda.nextNode()) {
        const [no, e] = [anda.currentNode, anda.currentNode.parentElement];
        if (!no.data.trim() || e.closest('script, style, [popover], .invisivel') || !e.checkVisibility()) continue;
        const alcance = document.createRange();
        alcance.selectNodeContents(no);
        for (const r of alcance.getClientRects()) if (r.width > 1) achados.push({ texto: no.data.trim(), cor: getComputedStyle(e).color, r: [r.left, r.top, r.width, r.height] });
      }
      // O texto de exemplo da busca ocupa a altura de uma linha, no meio do campo.
      for (const campo of area.querySelectorAll('input[type=search]')) {
        if (!campo.checkVisibility()) continue;
        const [r, est] = [campo.getBoundingClientRect(), getComputedStyle(campo)];
        const [recuo, alto] = [parseFloat(est.paddingLeft), parseFloat(est.lineHeight)];
        achados.push({ texto: campo.placeholder, cor: getComputedStyle(campo, '::placeholder').color, r: [r.left + recuo, r.top + (r.height - alto) / 2, Math.min(130, r.width - recuo), alto] });
      }
    }
    return achados;
  });
  const esconder = await p.addStyleTag({
    content: ':is(.capa, .topo, .faixa) *, :is(.capa, .topo) ::placeholder { color: transparent !important; text-shadow: none !important; } :is(.capa, .topo) svg { visibility: hidden !important; } .barra, body::after { display: none !important; }',
  });
  const foto = (await p.screenshot(await recortar(p))).toString('base64');
  await esconder.evaluate((e) => e.remove());
  const ruins = await p.evaluate(async ([dados, lista]) => {
    const img = new Image();
    img.src = `data:image/png;base64,${dados}`;
    await img.decode();
    const tela = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height }).getContext('2d', { willReadFrequently: true });
    const luz = (c) => { const [r, g, b] = c.map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const cores = lista.map(({ cor }) => { tela.fillStyle = cor; tela.fillRect(0, 0, 1, 1); return luz([...tela.getImageData(0, 0, 1, 1).data].slice(0, 3)); });
    tela.drawImage(img, 0, 0);
    const k = img.width / innerWidth;
    return lista.flatMap(({ texto, r }, i) => {
      const [x, y, l, a] = r.map((v) => v * k);
      if (x < 0 || y < 0 || x + l > img.width + 1 || y + a > img.height) return [`"${texto}" fora da tela do teste`];
      const px = tela.getImageData(x, y, l, a).data;
      let pior = 99;
      for (let n = 0; n < px.length; n += 4) {
        const fundo = luz([px[n], px[n + 1], px[n + 2]]);
        pior = Math.min(pior, (Math.max(cores[i], fundo) + 0.05) / (Math.min(cores[i], fundo) + 0.05));
      }
      return pior < 4.5 ? [`"${texto.slice(0, 30)}" ${pior.toFixed(2)}`] : [];
    });
  }, [foto, textos]);
  if (textos.length < minimo) ruins.push(`só ${textos.length} textos medidos`);
  return [...new Set(ruins)];
};

// O sol da imagem da capa: inteiro abaixo do cabeçalho, sem texto nem vidro na frente e quase na cor original.
// A imagem precisa cobrir a capa toda: ao subir o sol, não pode faltar pedaço embaixo.
const medirSol = async (p) => {
  const sol = await p.evaluate(async (dados) => {
    const img = document.querySelector('.capa img');
    // Parte do sol que os prédios não cobrem, em pontos de cada arquivo.
    const [x0, y0, x1, y1] = img.currentSrc.endsWith('capa-celular.webp') ? [596, 261, 741, 365] : [1537, 647, 1657, 738];
    const [q, capa, [, posX, posY]] = [img, document.querySelector('.capa')].map((e) => e.getBoundingClientRect()).concat([getComputedStyle(img).objectPosition.match(/^(\S+) (.+)$/)]);
    const escala = Math.max(q.width / img.naturalWidth, q.height / img.naturalHeight);
    // object-position em pontos: a porcentagem vale sobre a sobra, que é negativa quando a imagem passa da caixa. Aceita calc() e max().
    const lugar = (valor, sobra) => Function(`return ${valor.replace('max', 'Math.max').replace('calc', '').replace(/([\d.]+)%/g, `$1 / 100 * ${sobra}`).replaceAll('px', '')}`)();
    const naTela = (x, y) => [q.left + lugar(posX, q.width - img.naturalWidth * escala) + x * escala, q.top + lugar(posY, q.height - img.naturalHeight * escala) + y * escala];
    const [[ladoE, alto], [ladoD, fundo]] = [naTela(0, 0), naTela(img.naturalWidth, img.naturalHeight)];
    const [[esq, cima], [dir, baixo]] = [naTela(x0, y0), naTela(x1, y1)];
    const caixas = [...document.querySelectorAll('.capa :is(h1, .texto p, .vidro, form), .topo')].filter((e) => e.checkVisibility()).map((e) => {
      if (!e.matches('h1, p')) return e.getBoundingClientRect();
      const alcance = document.createRange();
      alcance.selectNodeContents(e);
      return alcance.getBoundingClientRect();
    });
    const foto = new Image();
    foto.src = `data:image/png;base64,${dados}`;
    await foto.decode();
    const cor = (fonte, x, y) => {
      const tela = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d');
      tela.drawImage(fonte, -Math.round(x), -Math.round(y));
      return [...tela.getImageData(0, 0, 1, 1).data].slice(0, 3);
    };
    const k = foto.width / innerWidth;
    return {
      falta: Math.max(ladoE, q.left) > 0.5 || Math.min(ladoD, q.right) < innerWidth - 0.5 || Math.max(alto, q.top) > capa.top + 0.5 || Math.min(fundo, q.bottom) < capa.bottom - 0.5,
      cortado: esq < 0 || dir > innerWidth, cruza: caixas.some((r) => r.left < dir && r.right > esq && r.top < baixo && r.bottom > cima),
      // Esquerda, meio e direita: a sombra do título chega por um lado só.
      pontos: [0.25, 0.5, 0.75].map((parte) => [x0 + (x1 - x0) * parte, y0 + (y1 - y0) * 0.35]).map(([x, y]) => ({ original: cor(img, x, y), visto: cor(foto, ...naTela(x, y).map((v) => v * k)) })),
    };
  }, (await p.screenshot(await recortar(p))).toString('base64'));
  const apagado = sol.pontos.find(({ original, visto }) => visto.some((v, i) => v < original[i] * 0.85));
  return [
    ...(sol.falta ? ['a imagem não cobre a capa toda'] : []),
    ...(sol.cruza || sol.cortado ? ['o sol fica atrás do texto ou do vidro, ou cortado'] : []),
    ...(apagado ? [`o sol está apagado: ${apagado.visto}, e na imagem é ${apagado.original}`] : []),
  ];
};

// Cada combinação de largura e tema anda em quatro blocos de páginas.
const blocos = [0, 1, 2, 3].map((n) => paginas.filter((_, i) => i % 4 === n));
await juntas([360, 1280].flatMap((largura) => ['light', 'dark'].flatMap((tema) => blocos.map((bloco) => async () => {
    const ctx = await nav.newContext({ viewport: { width: largura, height: largura === 360 ? 740 : 800 }, colorScheme: tema });
    for (const caminho of bloco) {
      const onde = `${caminho} ${largura}px ${tema === 'light' ? 'claro' : 'escuro'}`;
      const pag = await ctx.newPage();
      pag.on('pageerror', (e) => problemas.push(`${onde}: erro de script: ${e.message}`));
      pag.on('console', (m) => m.type() === 'error' && problemas.push(`${onde}: console: ${m.text()}`));
      pag.on('request', (r) => {
        const u = new URL(r.url());
        if (u.protocol.startsWith('http') && u.origin !== origem) problemas.push(`${onde}: pedido externo: ${u.origin}`);
      });
      await pag.goto(origem + caminho, { waitUntil: 'load' });
      // Fichas com aviso de história no capítulo 1: nada fora do aviso fechado.
      const aberto = await pag.evaluate(() => {
        const copia = document.body.cloneNode(true);
        copia.querySelectorAll('details, script').forEach((d) => d.remove());
        return [copia.textContent, document.title, document.querySelector('meta[name=description]').content].join(' ');
      });
      for (const n of nomesOcultos) if (aberto.includes(n)) problemas.push(`${onde}: nome oculto aberto: ${n}`);
      await pag.evaluate(() => document.fonts.ready);
      // Abre os avisos e as linhas recolhidas para medir também o que está dentro deles.
      await pag.evaluate(abrirTudo);
      const info = await pag.evaluate(() => {
        const limite = document.documentElement.clientWidth;
        return {
          sobra: document.documentElement.scrollWidth - limite,
          largos: [...document.querySelectorAll('main *, .capa .dentro *')].filter((e) => !e.ownerSVGElement && e.getBoundingClientRect().right > limite + 1).slice(0, 3).map((e) => e.tagName + '.' + e.className),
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
}))));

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

// Link do mapa externo: em nova aba, nas fichas com lugar, e escondido nos easter eggs até "Mostrar".
const MAP_GENIE = 'https://mapgenie.io/grand-theft-auto-6/maps/leonida';
for (const [rota, minimo] of [['colecionaveis/', 50], ['lojas/', 20], ['veiculos/oficinas/', 10], ['atividades/', 20], ['missoes-secundarias/', 4], ['mapa/', 1]]) {
  await pag.goto(`${origem}${base}${rota}`);
  const mapas = await pag.$$eval('main [data-mapa-externo]', (l) => l.map((a) => ({ href: a.href, alvo: a.target, rel: a.rel, visivel: a.checkVisibility() })));
  const visiveis = mapas.filter((m) => m.visivel).length;
  if (visiveis < minimo) problemas.push(`mapa: só ${visiveis} links visíveis em /${rota} (esperado ${minimo} ou mais)`);
  if (mapas.some((m) => m.href !== MAP_GENIE || m.alvo !== '_blank' || !m.rel.includes('noopener'))) problemas.push(`mapa: link errado em /${rota}`);
}
await pag.goto(`${origem}${base}atividades/`);
if (await pag.locator('#atv-desafios-combate [data-mapa-externo]').count()) problemas.push('mapa: os desafios não deveriam ter link do mapa');
await pag.goto(`${origem}${base}easter-eggs/`);
if (await pag.locator('main [data-mapa-externo]:visible').count()) problemas.push('mapa: link de easter egg visível antes de "Mostrar"');
await pag.locator('#papagaio-falante > summary').click();
if (!(await pag.locator('#papagaio-falante [data-mapa-externo]').isVisible())) problemas.push('mapa: link do easter egg não aparece depois de "Mostrar"');
if (await pag.locator('#podcast-do-wade [data-mapa-externo]').count()) problemas.push('mapa: easter egg sem lugar ganhou link');

// Spoilers: fechados por padrão, e um link direto abre só o aviso em volta do item.
await pag.goto(`${origem}${base}easter-eggs/`);
if (await pag.locator('main details[open]').count()) problemas.push('há spoiler aberto ao entrar na página');
await pag.goto(`${origem}${base}easter-eggs/#papagaio-falante`);
await pag.reload();
if (!(await pag.locator('#papagaio-falante').isVisible())) problemas.push('link direto não abre o spoiler');
if ((await pag.locator('main details[open]').count()) !== 1) problemas.push('link direto abriu spoilers a mais');

// Spoilers por capítulo: em cada escolha (1 a 5 e "Terminei"), nenhum nome de capítulo seguinte aparece em lugar nenhum
// da página: texto (mesmo dentro de avisos fechados, que o Ctrl+F acha), título, descrição, ids, links e rótulos.
const entradas = JSON.parse(readFileSync(join(dist, 'busca.json'), 'utf8'));
// 0 é a primeira visita: nada salvo no navegador, e tudo como no capítulo 1.
const conferirCapitulo = async (escolha) => {
  const cap = escolha || 1;
  const modo = await nav.newContext({ viewport: { width: 360, height: 740 } });
  if (escolha) await modo.addInitScript((c) => localStorage.setItem('gta6wiki-capitulo', c), String(cap));
  const p = await modo.newPage();
  p.on('pageerror', (e) => problemas.push(`capítulo ${escolha}: erro de script: ${e.message}`));
  const nomes = proibidos(cap);
  const fatias = nomes.map(fatia).filter((f) => f.length > 5);
  for (const caminho of paginas) {
    await p.goto(origem + caminho, { waitUntil: 'load' });
    const tudo = await p.evaluate(() => {
      const copia = document.documentElement.cloneNode(true);
      // Os easter eggs seguem selados como antes, em qualquer capítulo: o conteúdo deles fica de fora.
      copia.querySelectorAll('script, template, details.segredo > :not(summary)').forEach((s) => s.remove());
      const atributos = [...copia.querySelectorAll('*')].flatMap((e) => [...e.attributes].filter((a) => a.name !== 'class' && a.name !== 'style').map((a) => a.value));
      return { texto: [copia.textContent, ...atributos].join(' '), enderecos: atributos.join(' ').toLowerCase() };
    });
    // O painel "N fontes" de cada dica à mostra também não entrega nada.
    const paineis = await p.evaluate(() => {
      const vistos = new Set();
      return [...document.querySelectorAll('main .fontes')].filter((b) => !b.closest('.segredo') && !vistos.has(b.dataset.fontes) && vistos.add(b.dataset.fontes)).map((b) => {
        b.click();
        const texto = document.querySelector('#painel-fontes').innerHTML;
        b.click();
        return texto;
      }).join(' ');
    });
    for (const n of [...nomes, ...titulosFuturos(cap)]) if (paineis.includes(n)) problemas.push(`capítulo ${cap} ${caminho}: o painel de fontes cita um capítulo seguinte: ${n}`);
    if (!escolha) {
      const inicio = await p.evaluate(() => ({ salvo: localStorage.getItem('gta6wiki-capitulo'), rotulo: [...document.querySelectorAll('.chip .rotulo')].filter((r) => r.checkVisibility()).map((r) => r.textContent).join(), pergunta: document.body.innerText.includes('Em que capítulo você está?') }));
      if (inicio.salvo !== null) problemas.push(`primeira visita ${caminho}: salvou o capítulo sozinho`);
      if (inicio.rotulo !== 'Cap. 1') problemas.push(`primeira visita ${caminho}: o rótulo é "${inicio.rotulo}"`);
      if (inicio.pergunta !== (caminho === base) || tudo.texto.includes('Agora não')) problemas.push(`primeira visita ${caminho}: a faixa do capítulo aparece`);
    }
    for (const n of nomes) if (tudo.texto.includes(n)) problemas.push(`capítulo ${cap} ${caminho}: aparece um nome de capítulo seguinte: ${n}`);
    for (const f of fatias) if (tudo.enderecos.includes(f)) problemas.push(`capítulo ${cap} ${caminho}: id ou endereço com nome de capítulo seguinte: ${f}`);
  }
  // Título da página e descrição para pré-visualização: nunca além do capítulo 1, escolha o que escolher.
  if (cap === 6) {
    for (const caminho of paginas) {
      await p.goto(origem + caminho);
      const cabeca = await p.evaluate(() => [document.title, document.querySelector('meta[name=description]').content, location.pathname].join(' '));
      for (const n of proibidos(1)) if (cabeca.includes(n) || cabeca.toLowerCase().includes(fatia(n))) problemas.push(`${caminho}: título, descrição ou endereço cita um capítulo seguinte: ${n}`);
    }
  }
  await modo.close();
};
await juntas([0, 1, 2, 3, 4, 5, 6].map((c) => () => conferirCapitulo(c)));
// O índice da busca tem tudo, mas o que é de capítulo seguinte só aparece com "cap", e a versão neutra não entrega nada.
for (const e of entradas) {
  const quem = e.rota;
  for (const n of proibidos(1)) {
    const cap = futuros.get(n);
    if (e.onde.includes(n)) problemas.push(`busca ${quem}: o caminho cita ${n}`);
    if (`${e.titulo} ${e.texto ?? ''}`.includes(n) && !((e.cap ?? 1) >= cap && e.neutro)) problemas.push(`busca ${quem}: cita ${n} sem esconder até o capítulo ${cap}`);
    if (e.neutro && JSON.stringify(e.neutro).includes(n)) problemas.push(`busca ${quem}: a versão neutra cita ${n}`);
    if (e.rota.toLowerCase().includes(fatia(n)) && fatia(n).length > 5) problemas.push(`busca ${quem}: a âncora tem o nome ${n}`);
  }
}

// Toque e teclado em todas as páginas: cada botão tem 44 px de altura no celular e no tablet, sem outro por cima,
// e quem anda com Tab sempre vê onde está, sem o topo nem a barra de atalhos na frente.
const testarAlvos = async (largura, bloco) => {
  const outro = await nav.newContext({ viewport: { width: largura, height: 740 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await outro.addInitScript(() => localStorage.setItem('gta6wiki-capitulo', '6'));
  const p = await outro.newPage();
  for (const caminho of bloco) {
    await p.goto(origem + caminho);
    await p.evaluate(abrirTudo);
    const ruins = await p.evaluate(() => {
      const achados = [];
      for (const e of document.querySelectorAll(':is(main, .capa) :is(a[href], button, summary, select), .barra > *, .topo :is(a, button)')) {
        if (!e.checkVisibility() || e.disabled || e.closest('dialog, [popover]')) continue;
        if (e.closest('main, .capa')) e.scrollIntoView({ block: 'center' });
        const q = e.getClientRects()[0];
        const [x, y] = [q.left + q.width / 2, q.top + q.height / 2];
        const acerta = (d) => e.contains(document.elementFromPoint(x, y + d));
        let alto = acerta(0) ? 1 : 0;
        for (const lado of [-1, 1]) for (let d = 1; alto && d < 30 && acerta(d * lado); d++) alto++;
        // Link no meio de uma frase cresce até onde a linha vizinha deixa.
        const naFrase = e.tagName === 'A' && getComputedStyle(e).display === 'inline';
        if (alto < (naFrase ? 30 : 43)) achados.push(`${e.tagName}.${e.className} "${e.textContent.trim().slice(0, 25)}" ${alto}px`);
      }
      return achados;
    });
    for (const r of ruins.slice(0, 5)) problemas.push(`toque ${largura}px ${caminho}: alvo pequeno ou coberto: ${r}`);
  }
  await outro.close();
};
const testarTeclado = async (largura, bloco) => {
  const outro = await nav.newContext({ viewport: { width: largura, height: 740 }, reducedMotion: 'reduce' });
  const p = await outro.newPage();
  for (const caminho of bloco) {
    await p.goto(origem + caminho);
    const paradas = await p.evaluate(() => {
      document.activeElement?.blur();
      window.ruins = new Set();
      addEventListener('focusin', ({ target: e }) => requestAnimationFrame(() => {
        if (document.activeElement !== e) return;
        const q = e.getClientRects()[0];
        const a = q && document.elementFromPoint(q.left + Math.min(q.width, innerWidth) / 2, q.top + q.height / 2);
        if (q?.width > 2 && !(a && (e.contains(a) || a.contains(e) || a.closest('label')?.contains(e)))) ruins.add(`${e.tagName}.${e.className} atrás de ${a?.tagName}.${a?.className}`);
        const contorno = [e, e.parentElement, ...(e.closest('label')?.querySelectorAll('*') ?? [])].some((x) => getComputedStyle(x).outlineStyle !== 'none');
        if (!contorno) ruins.add(`${e.tagName}.${e.className} sem contorno`);
        const barra = document.querySelector('.barra');
        if (q && barra.checkVisibility() && !barra.contains(e) && q.height < 200 && q.bottom > barra.getBoundingClientRect().top) ruins.add(`${e.tagName}.${e.className} passa por trás da barra de atalhos`);
      }));
      return [...document.querySelectorAll('a[href], button, summary, input, textarea')].filter((e) => e.checkVisibility() && !e.disabled).length;
    });
    for (let i = 0; i < paradas; i++) await p.keyboard.press('Tab');
    for (const r of await p.evaluate(() => [...ruins])) problemas.push(`teclado ${largura}px ${caminho}: ${r}`);
  }
  await outro.close();
};
tarefas.push(...[360, 768].flatMap((l) => blocos.map((b) => () => testarAlvos(l, b))), ...[360, 1280].flatMap((l) => blocos.map((b) => () => testarTeclado(l, b))));

// Barra de atalhos (até 959 px): pílula lisa, sem contorno e solta da borda, com a página atual marcada, 44 px por botão e nada escondido atrás dela.
// "area" imita a área segura do iPhone, que o navegador do teste não tem.
const abrirComBarra = async (largura, altura, tema, area) => {
  const outro = await nav.newContext({ viewport: { width: largura, height: altura }, colorScheme: tema, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  const p = await outro.newPage();
  p.setDefaultTimeout(10_000);
  await (await outro.newCDPSession(p)).send('Emulation.setSafeAreaInsetsOverride', { insets: { bottom: area } });
  return p;
};
const ATALHOS = { '': 'Início', 'busca/': 'Buscar', 'mapa/': 'Mapa', 'checklists/': 'Checklists' };
/** Roda dentro da página. */
const medirBarra = ([area, atual]) => {
  const erros = [];
  const barra = document.querySelector('.barra');
  const [q, est] = [barra.getBoundingClientRect(), getComputedStyle(barra)];
  const prova = document.body.appendChild(document.createElement('i'));
  const cor = (v) => { prova.style.color = `var(--${v})`; return getComputedStyle(prova).color; };
  prova.style.cssText = 'position: fixed; width: 1px; height: var(--barra)';
  const espaco = prova.getBoundingClientRect().height;
  const folgas = [q.left, innerWidth - q.right, innerHeight - q.bottom];
  if (folgas.some((v, i) => Math.abs(v - [12, 12, 10 + area][i]) > 0.5)) erros.push(`folgas erradas: ${folgas}`);
  if (Math.abs(innerHeight - q.top - espaco) > 0.5) erros.push(`ocupa ${innerHeight - q.top} px, e --barra diz ${espaco}`);
  if (parseFloat(est.borderTopLeftRadius) < q.height / 2) erros.push('não é uma pílula');
  // Sem contorno, ela se separa da página pela cor (um tom acima do painel, no escuro) e pela sombra. A borda transparente é para o alto contraste.
  const fundoCerto = matchMedia('(prefers-color-scheme: dark)').matches ? 'rgb(51, 37, 44)' : 'rgb(255, 255, 255)';
  if (est.backgroundColor !== fundoCerto || est.backdropFilter !== 'none') erros.push(`fundo ou vidro errado: ${est.backgroundColor}`);
  if (est.borderTopWidth !== '1px' || est.borderTopColor !== 'rgba(0, 0, 0, 0)') erros.push(`a borda não é transparente: ${est.borderTopWidth} ${est.borderTopColor}`);
  // Só a barra perde o contorno: o botão do capítulo continua com o dele (na capa, ele é de vidro).
  if (atual !== 'Início' && getComputedStyle(document.querySelector('.chip')).borderTopColor !== cor('borda')) erros.push('o botão do capítulo perdeu o contorno');
  if (est.boxShadow !== getComputedStyle(document.querySelector('#menu-capitulo')).boxShadow) erros.push(`a sombra não é a do que flutua: ${est.boxShadow}`);
  let antes = q.left;
  for (const e of barra.children) {
    const [c, alcance, nome] = [e.getBoundingClientRect(), document.createRange(), e.textContent.trim()];
    alcance.selectNodeContents(e);
    const t = alcance.getBoundingClientRect();
    if (c.width < 44 || c.height < 44) erros.push(`"${nome}" tem ${c.width} x ${c.height}`);
    if (c.left < antes || c.right > q.right || c.top < q.top || c.bottom > q.bottom) erros.push(`"${nome}" sai da barra ou cobre o vizinho`);
    if (t.left < c.left + 4 || t.right > c.right - 4 || t.height > 30) erros.push(`"${nome}" cortado ou em duas linhas`);
    antes = c.right;
    const [marca, marcado] = [getComputedStyle(e), e.getAttribute('aria-current') === 'page'];
    if (marcado !== (nome === atual)) erros.push(`"${nome}" ${marcado ? 'marcado' : 'sem marca'}`);
    if (marcado && (marca.backgroundColor !== cor('rosa-claro') || marca.color !== cor('rosa-texto') || parseFloat(marca.borderTopLeftRadius) < c.height / 2 || marca.borderTopWidth !== '0px')) erros.push('a marca da página atual está errada');
    if (!marcado && marca.backgroundColor !== 'rgba(0, 0, 0, 0)') erros.push(`"${nome}" tem fundo sem ser a página atual`);
  }
  prova.remove();
  return erros;
};
/** Embaixo e dos lados da barra só pode aparecer a cor da página, sem pedaço de texto. A sombra da barra e o risco de rolagem do navegador não contam. */
const sobraEmbaixo = async (p) => {
  const estilo = await p.addStyleTag({ content: '.barra { box-shadow: none !important; } html { scrollbar-width: none; }' });
  const foto = (await p.screenshot()).toString('base64');
  await estilo.evaluate((e) => e.remove());
  return p.evaluate(async (dados) => {
    const img = new Image();
    img.src = `data:image/png;base64,${dados}`;
    await img.decode();
    const tela = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height }).getContext('2d', { willReadFrequently: true });
    tela.fillStyle = getComputedStyle(document.body).backgroundColor;
    tela.fillRect(0, 0, 1, 1);
    const fundo = tela.getImageData(0, 0, 1, 1).data;
    tela.drawImage(img, 0, 0);
    const q = document.querySelector('.barra').getBoundingClientRect();
    // O degradê fecha 24 px abaixo do alto da barra.
    const faixas = [[0, q.top + 25, q.left - 1, innerHeight - q.top - 25], [q.right + 1, q.top + 25, innerWidth - q.right - 1, innerHeight - q.top - 25], [0, q.bottom + 1, innerWidth, innerHeight - q.bottom - 1]];
    // O Brave embaralha de leve as cores que o canvas devolve: até 8 em 255 não conta.
    return faixas.some(([x, y, l, a]) => tela.getImageData(x, y, l, a).data.some((v, i) => Math.abs(v - fundo[i % 4]) > 8));
  }, foto);
};
// Todas as páginas, no meio e no fim da rolagem.
const testarBarra = async (tema, area, bloco) => {
  const p = await abrirComBarra(360, 740, tema, area);
  for (const caminho of bloco) {
    const erro = (m) => problemas.push(`barra ${caminho} ${tema} ${area}: ${m}`);
    await p.goto(origem + caminho);
    await p.evaluate(() => document.fonts.ready);
    for (const m of await p.evaluate(medirBarra, [area, ATALHOS[caminho.slice(base.length)]])) erro(m);
    for (const parte of [0.3, 0.6]) {
      await p.evaluate((v) => scrollTo(0, document.documentElement.scrollHeight * v), parte);
      if (await sobraEmbaixo(p)) erro('aparece conteúdo embaixo ou do lado dela');
    }
    const fim = await p.evaluate(() => { scrollTo(0, 1e6); return document.querySelector('.barra').getBoundingClientRect().top - document.querySelector('footer p').getBoundingClientRect().bottom; });
    if (fim < 20) erro(`o rodapé fica a ${fim} px dela no fim da página`);
  }
  await p.context().close();
};
// Outros tamanhos, e tudo que abre perto dela: aviso rápido, "Nesta página", painel de fontes, menu e janelas.
const testarVoltaDaBarra = async (largura, altura, tema, area) => {
  const erro = (m) => problemas.push(`barra ${largura}x${altura} ${tema} ${area}: ${m}`);
  const p = await abrirComBarra(largura, altura, tema, area);
  try {
    const abrir = async (rota) => {
      await p.goto(origem + base + rota);
      await p.evaluate(() => document.fonts.ready);
      for (const m of await p.evaluate(medirBarra, [area, ATALHOS[rota]])) erro(`/${rota}: ${m}`);
    };
    // Janela ou painel aberto: cobre a barra inteira, e o último botão ou link fica acima da área segura.
    const porCima = async (nome, seletor) => {
      await p.locator(seletor).waitFor();
      const r = await p.evaluate(([s, livre]) => {
        const painel = document.querySelector(s);
        const cobre = [...document.querySelectorAll('.barra > *')].every((e) => { const c = e.getBoundingClientRect(); return painel.contains(document.elementFromPoint(c.left + c.width / 2, c.top + c.height / 2)); });
        const rola = [painel, ...painel.querySelectorAll('*')].filter((e) => e.scrollHeight > e.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(e).overflowY));
        rola.forEach((e) => (e.scrollTop = 1e6));
        const ultimo = [...painel.querySelectorAll('a, button')].filter((e) => e.checkVisibility()).at(-1).getBoundingClientRect();
        return { cobre, sobra: innerHeight - livre - ultimo.bottom };
      }, [seletor, area]);
      if (!r.cobre) erro(`${nome}: a barra fica por cima`);
      if (r.sobra < 0) erro(`${nome}: o último botão passa ${-r.sobra} px da área segura`);
      await p.keyboard.press('Escape');
    };
    await abrir('');
    await p.locator('#abrir-menu').tap();
    await porCima('menu', '#menu');
    // Aviso rápido: acima da barra, sem encostar.
    await p.locator('.chip').tap();
    await p.locator('[data-capitulo="2"]').tap();
    const aviso = await p.evaluate(() => { const [a, b] = ['#toast', '.barra'].map((s) => document.querySelector(s).getBoundingClientRect()); return { vao: b.top - a.bottom, alto: a.height, lados: [a.left, innerWidth - a.right] }; });
    if (!aviso.alto || Math.abs(aviso.vao - 10) > 0.5 || Math.min(...aviso.lados) < 12) erro(`aviso rápido no lugar errado: ${JSON.stringify(aviso)}`);

    await abrir('checklists/');
    // O degradê não bloqueia o toque: marca um item que está atrás dele.
    const ponto = await p.evaluate(() => {
      // Um item mais abaixo, para a página ter o que rolar também em tela alta.
      const caixa = [...document.querySelectorAll('[data-lista] input')].filter((e) => e.checkVisibility())[8];
      const alvo = document.querySelector('.barra').getBoundingClientRect().top - 9;
      scrollTo({ top: scrollY + caixa.getBoundingClientRect().top + caixa.getBoundingClientRect().height / 2 - alvo, behavior: 'instant' });
      const c = caixa.getBoundingClientRect();
      return { id: caixa.id, x: c.left + c.width / 2, y: c.top + c.height / 2, alvo };
    });
    if (Math.abs(ponto.y - ponto.alvo) > 2) erro('não deu para pôr um item atrás do degradê');
    await p.touchscreen.tap(ponto.x, ponto.y);
    if (!(await p.locator(`#${ponto.id}`).isChecked())) erro('o degradê bloqueia o toque');
    await p.locator('#desmarcar-todos').tap();
    await porCima('janela', '#confirmar-desmarcar');

    await abrir('cheats/');
    // O painel mais baixo da página, com menos fontes.
    const botao = p.locator(await p.evaluate(() => `[data-fontes="${[...document.querySelectorAll('main .fontes')].filter((e) => e.checkVisibility()).map((e) => e.dataset.fontes).sort((a, b) => a.split(',').length - b.split(',').length)[0]}"]`)).locator('visible=true').first();
    await botao.tap();
    await porCima('painel de fontes', '#painel-fontes');
    // "Nesta página": entre o cabeçalho e a barra, com pelo menos uma linha inteira à vista.
    await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await p.locator('.nesta button').tap();
    await p.waitForFunction(() => document.querySelector('#nesta-pagina').style.top);
    const lista = await p.evaluate(() => { const [l, t, b] = ['#nesta-pagina', '.topo', '.barra'].map((s) => document.querySelector(s).getBoundingClientRect()); return { alto: l.height, acima: l.top - t.bottom, abaixo: b.top - l.bottom }; });
    if (lista.alto < 60 || lista.acima < 0 || lista.abaixo < 0) erro(`"Nesta página" escondida ou sem espaço: ${JSON.stringify(lista)}`);
  } catch (e) {
    erro(`o teste parou: ${e.message}`);
  } finally {
    await p.context().close();
  }
};
tarefas.push(
  ...[['light', 34], ['dark', 0]].flatMap(([tema, area]) => blocos.map((b) => () => testarBarra(tema, area, b))),
  ...[[320, 568, 'light', 0], [344, 882, 'dark', 0], [390, 844, 'dark', 34], [430, 932, 'light', 34], [600, 960, 'light', 0], [768, 1024, 'dark', 20], [844, 390, 'light', 21], [959, 700, 'dark', 0]].map((c) => () => testarVoltaDaBarra(...c)),
);
// No alto contraste do sistema, as cores e a sombra somem: a borda da barra tem que aparecer.
tarefas.push(...['light', 'dark'].map((tema) => async () => {
  const outro = await nav.newContext({ viewport: { width: 390, height: 844 }, colorScheme: tema, forcedColors: 'active' });
  const p = await outro.newPage();
  await p.goto(origem + base);
  const b = await p.evaluate(() => { const e = getComputedStyle(document.querySelector('.barra')); return { largura: e.borderTopWidth, borda: e.borderTopColor, fundo: e.backgroundColor }; });
  if (b.largura !== '1px' || b.borda === 'rgba(0, 0, 0, 0)' || b.borda === b.fundo) problemas.push(`barra no alto contraste ${tema}: sem contorno ${JSON.stringify(b)}`);
  await outro.close();
}));
// No PC, nem a barra nem o degradê dela.
tarefas.push(async () => {
  const outro = await nav.newContext({ viewport: { width: 960, height: 800 } });
  const p = await outro.newPage();
  for (const caminho of [base, `${base}cheats/`]) {
    await p.goto(origem + caminho);
    const sobra = await p.evaluate(() => [document.querySelector('.barra').checkVisibility(), getComputedStyle(document.body, '::after').content, getComputedStyle(document.documentElement).scrollPaddingBottom].join());
    if (sobra !== 'false,none,auto') problemas.push(`barra ${caminho} 960px: sobrou algo da barra do celular no PC (${sobra})`);
  }
  await outro.close();
});

// Escolha do capítulo: primeira visita sem nada salvo, linha recolhida, "Mostrar", troca pelo cabeçalho e aviso rápido.
const testarCapitulos = async (largura, tema) => {
  const sufixo = `${largura}-${tema === 'light' ? 'claro' : 'escuro'}`;
  const erro = (m) => problemas.push(`capítulos ${sufixo}: ${m}`);
  const outro = await nav.newContext({ viewport: { width: largura, height: largura === 360 ? 740 : 800 }, colorScheme: tema });
  try {
    const p = await outro.newPage();
    p.setDefaultTimeout(10_000);
    p.on('pageerror', (e) => erro(`erro de script: ${e.message}`));
    const foto = async (nome, alvo) => {
      for (const c of await p.evaluate(medirContraste)) erro(`${nome}: contraste baixo: ${c}`);
      if (await p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)) erro(`${nome}: passa da largura`);
      if (alvo) await p.locator(alvo).first().scrollIntoViewIfNeeded();
      await p.screenshot({ path: join(capturas, `${nome}-${sufixo}.png`) });
    };
    const salvo = () => p.evaluate(() => localStorage.getItem('gta6wiki-capitulo'));
    await p.goto(`${origem}${base}trofeus/`);
    if ((await salvo()) !== null) erro('a primeira visita salvou um capítulo');
    const rotulo = () => p.locator('.chip .rotulo:visible').innerText();
    if ((await rotulo()) !== 'Cap. 1') erro('sem escolha, o rótulo não é "Cap. 1"');
    await foto('capitulo-primeira-visita');
    const linha = p.locator('details.depois').last();
    const resumo = (await linha.locator('summary').innerText()).replace(/\s+/g, ' ');
    if (!/^\d+ troféus? de capítulos que você ainda não jogou Mostrar$/.test(resumo)) erro(`linha recolhida estranha: ${resumo}`);
    await foto('capitulo-recolhido', 'details.depois');
    await linha.locator('summary').click();
    await linha.locator('[data-ficha]').first().waitFor();
    if (!(await linha.locator('.etiqueta-cap').first().isVisible())) erro('ao mostrar, falta a etiqueta do capítulo');
    await foto('capitulo-mostrado', 'details.depois[open]');
    if ((await salvo()) !== null) erro('"Mostrar" mudou o capítulo salvo');
    await p.reload();
    if (await p.locator('details.depois[open]').count()) erro('"Mostrar" continuou aberto depois de recarregar');
    // Troca pelo cabeçalho.
    await p.click('.chip');
    await p.locator('#menu-capitulo').waitFor();
    await foto('capitulo-menu');
    await p.click('#menu-capitulo [data-capitulo="2"]');
    const aviso = await p.locator('#toast p').innerText();
    if (aviso !== 'Mostrando conteúdo até o Cap. 2') erro(`aviso da troca: "${aviso}"`);
    if ((await salvo()) !== '2') erro('a troca não ficou salva');
    if ((await rotulo()) !== 'Cap. 2') erro('o rótulo não mudou para "Cap. 2"');
    await foto('capitulo-aviso');
    await p.goto(`${origem}${base}capitulos/`);
    const secao = (n) => p.locator(`section:has(> #capitulo-${n})`);
    if (await secao(2).locator('details.depois').count()) erro('com "Cap. 2", o capítulo 2 continua recolhido');
    if (!(await secao(2).locator('[data-ficha]').first().isVisible())) erro('com "Cap. 2", as missões do capítulo 2 não aparecem');
    if ((await secao(3).locator('details.depois').count()) !== 1) erro('com "Cap. 2", o capítulo 3 não está recolhido');
    await foto('capitulo-2-missoes', '#capitulo-3');
    // Link direto para um item de capítulo seguinte: leva à linha recolhida, sem abrir.
    const alvo = entradas.find((e) => e.futuro && e.cap === 4 && e.rota.startsWith('/trofeus/#'));
    await p.goto(origem + base + alvo.rota.slice(1));
    await p.locator('details.depois.alvo').waitFor();
    if (await p.locator('details.depois[open]').count()) erro('link direto abriu a linha recolhida');
    // Busca: o item de capítulo seguinte aparece selado, com o título neutro e o capítulo.
    const missao = entradas.find((e) => e.futuro && e.cap === 3 && e.rota.startsWith('/capitulos/#c3-'));
    await p.goto(`${origem}${base}busca/?q=${encodeURIComponent(missao.titulo)}`);
    await p.locator('#resultados a').first().waitFor();
    const lista = await p.locator('#resultados').innerText();
    if (lista.includes(missao.titulo)) erro('a busca mostra o nome de um item de capítulo seguinte');
    const selado = p.locator('#resultados a.futuro').first();
    if ((await selado.locator('.selo-cap').innerText()) !== 'Cap. 3') erro('o resultado selado não mostra "Cap. 3"');
    await foto('capitulo-busca');
    await p.click('.chip');
    await p.click('#menu-capitulo [data-capitulo="6"]');
    if ((await p.locator('#toast p').innerText()) !== 'Mostrando tudo, até o fim do jogo') erro('aviso de "Terminei" errado');
    // Com "Terminei", a busca refaz os resultados e mostra o nome.
    await p.waitForFunction((t) => [...document.querySelectorAll('#resultados a:not(.futuro) strong')].some((s) => s.textContent === t), missao.titulo, { timeout: 10_000 });
    await p.evaluate(() => localStorage.removeItem('gta6wiki-capitulo'));
  } catch (e) {
    erro(`o teste parou: ${e.message}`);
  } finally {
    await outro.close();
  }
};
tarefas.push(...[360, 1280].flatMap((largura) => ['light', 'dark'].map((tema) => () => testarCapitulos(largura, tema))));

// Busca: cada entrada do índice precisa existir aberta no lugar para onde aponta, ou ser só o título de um aviso.
// Com "Terminei", para todos os capítulos aparecerem.
await pag.evaluate(() => localStorage.setItem('gta6wiki-capitulo', '6'));
const porPagina = Map.groupBy(entradas.filter((e) => e.onde !== 'Página'), (e) => e.rota.split(/[?#]/)[0]);
const semEntrada = new Set(['/', '/busca/', '/404.html', '/como-ler/', '/mapa/']);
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
for (const n of nomesOcultos) if (JSON.stringify(entradas).includes(n)) problemas.push(`busca: nome oculto no índice: ${n}`);
await pag.evaluate(() => localStorage.removeItem('gta6wiki-capitulo'));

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
tarefas.push(...[360, 1280].flatMap((largura) => ['light', 'dark'].map((tema) => () => testarSegredos(largura, tema))));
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
    const UMA_VEZ = /^[aefg]/; // as listas b, c e d são de uso repetido e ficam fora do total
    const conferir = async (esperado, passo) => {
      const tem = await p.evaluate(() => [...document.querySelectorAll('[data-lista] input:checked')].map((c) => c.id).join());
      if (tem !== esperado) erro(`${passo}: marcadas "${tem}"`);
      // O total do topo acompanha qualquer mudança.
      const geral = await p.evaluate(() => [document.querySelector('#geral-texto').textContent, document.querySelector('#geral-barra').value].join(' | '));
      const n = esperado.split(',').filter((id) => UMA_VEZ.test(id)).length;
      if (geral !== `${n} de 50 itens feitos | ${n}`) erro(`${passo}: o total do topo diz "${geral}"`);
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

    // Progresso geral no topo, só com números; "Desmarcar todos" por último, depois de todo o resto.
    await conferir('', 'primeira visita');
    const ordem = await p.evaluate(() => {
      const [geral, fim] = [document.querySelector('.geral'), document.querySelector('#desmarcar-todos').parentElement];
      return {
        topo: geral === document.querySelector('main').firstElementChild, texto: geral.innerText.replace(/\s+/g, ' '),
        fim: [...document.querySelectorAll('main > *')].filter((e) => e.checkVisibility()).at(-1) === fim, alto: document.querySelector('#desmarcar-todos').offsetHeight,
      };
    });
    if (!ordem.topo || ordem.texto !== '0 de 50 itens feitos Soma as listas que você faz uma vez só, inclusive as recolhidas. As de uso repetido, como a rotina do dia, têm contador próprio.') erro(`o progresso geral não abre a página ou diz demais: ${ordem.texto}`);
    if (!ordem.fim || ordem.alto < 44) erro('"Desmarcar todos" não é a última coisa da página ou é pequeno demais');

    // Marcas salvas pela versão publicada em 24/12/2026: mesmos ids, mesma chave, mesmo formato. Esta lista não muda.
    const PUBLICADOS = Object.entries({ a: 7, b: 7, c: 6, e: 14, d: 6, f: 8, g: 21 }).flatMap(([l, n]) => Array.from({ length: n }, (_, i) => `${l}${i + 1}`));
    await p.evaluate(() => localStorage.setItem('gta6wiki-capitulo', '2'));
    for (const marcados of [PUBLICADOS, PUBLICADOS.filter((_, i) => i % 3 === 0)]) {
      const antes = JSON.stringify(Object.fromEntries(PUBLICADOS.map((id) => [id, marcados.includes(id)])));
      await p.evaluate((s) => localStorage.setItem('gta6wiki-ck', s), antes);
      await p.reload();
      await conferir(marcados.join(), 'marcas da versão publicada');
      if ((await p.evaluate(() => localStorage.getItem('gta6wiki-ck'))) !== antes) erro('abrir a página mudou o que estava salvo');
    }
    // No capítulo 1, a lista do capítulo 2 fica recolhida: nada dela na página, mas as marcas seguem salvas e contam no total.
    const lista = p.locator('#lista-f details.depois');
    const total = () => p.textContent('#geral-feitos');
    const noF = () => p.locator('#lista-f input:checked').count();
    const guardado = JSON.stringify(Object.fromEntries(PUBLICADOS.map((id) => [id, true])));
    await p.evaluate((s) => (localStorage.setItem('gta6wiki-ck', s), localStorage.removeItem('gta6wiki-capitulo')), guardado);
    await p.reload();
    if ((await p.locator('#lista-f input').count()) || (await lista.count()) !== 1) erro('no capítulo 1, a lista do capítulo 2 não está recolhida');
    if ((await total()) !== '50') erro(`com uma lista recolhida, o total diz ${await total()}`);
    await foto('checklists-recolhida');
    await lista.locator('summary').click();
    await p.locator('#f1').waitFor();
    if ((await noF()) !== 8) erro('ao mostrar a lista do capítulo 2, as marcas não aparecem');
    await p.click('label:has(#f1)');
    if ((await total()) !== '49' || (await p.textContent('#lista-f [data-feitos]')) !== '7 de 8') erro('desmarcar na lista mostrada não muda os contadores');
    await p.click('label:has(#f1)');
    // Trocar de capítulo com a página aberta: a lista aparece ligada, uma vez só, e some de novo.
    for (const [cap, tem] of [[2, 8], [1, 0], [2, 8]]) {
      await p.click('.chip');
      await p.click(`#menu-capitulo [data-capitulo="${cap}"]`);
      if ((await noF()) !== tem || (await total()) !== '50') erro(`ao ir para o capítulo ${cap}, a lista tem ${await noF()} marcas e o total diz ${await total()}`);
    }
    if ((await p.evaluate(() => localStorage.getItem('gta6wiki-ck'))) !== guardado) erro('recolher, mostrar ou trocar de capítulo mudou o que estava salvo');
    // "Desmarcar todos" e importar valem também para a lista recolhida.
    await p.evaluate(() => localStorage.setItem('gta6wiki-capitulo', '1'));
    await p.reload();
    await p.click('#desmarcar-todos');
    if (!(await p.textContent('#quantos-desmarcar')).startsWith('69 itens')) erro('a confirmação não conta a lista recolhida');
    await p.click('#confirmar-todos');
    if ((await total()) !== '0' || (await p.evaluate(() => Object.values(JSON.parse(localStorage.getItem('gta6wiki-ck'))).some(Boolean)))) erro('"Desmarcar todos" deixou a lista recolhida marcada');
    await p.fill('#codigo', 'gta6wiki-ck: b1, f1, f2');
    await p.click('#importar');
    await aviso(/^3 itens importados/);
    if ((await total()) !== '2') erro('importar não marca a lista recolhida');

    // Uma lista de cada vez: marcar e "Desmarcar tudo" também mudam o total, e o formato salvo continua o mesmo.
    await p.evaluate(() => localStorage.clear());
    await p.reload();
    await p.click('label:has(#b2)');
    await conferir('b2', 'marcar um item');
    if ((await p.evaluate(() => localStorage.getItem('gta6wiki-ck'))) !== '{"b2":true}') erro('o formato salvo mudou');
    await p.click('#lista-b [data-desmarcar]');
    await conferir('', 'desmarcar uma lista');
    await p.click('#lista-b [data-desmarcar]');
    await conferir('b2', 'desfazer em uma lista');
    await p.evaluate(() => localStorage.clear());
    await p.reload();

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
tarefas.unshift(async () => {
  for (const largura of [360, 1280]) for (const tema of ['light', 'dark']) await testarProgresso(largura, tema);
});

// Fontes: o painel abre e fecha por toque, mouse e teclado, com todas as fontes do botão e o link de cada uma.
const fontesPorId = new Map(dados.fontes.map((f) => [f.id, f]));
const testarFontes = async (largura, tema) => {
  const sufixo = `${largura}-${tema === 'light' ? 'claro' : 'escuro'}`;
  const erro = (m) => problemas.push(`fontes ${sufixo}: ${m}`);
  const celular = largura < 960;
  const outro = await nav.newContext({ viewport: { width: largura, height: celular ? 740 : 800 }, colorScheme: tema, hasTouch: celular, isMobile: celular });
  try {
    await outro.addInitScript(() => localStorage.setItem('gta6wiki-capitulo', '1'));
    const p = await outro.newPage();
    p.setDefaultTimeout(10_000);
    p.on('pageerror', (e) => erro(`erro de script: ${e.message}`));
    const painel = p.locator('#painel-fontes');
    const tocar = (l) => (celular ? l.tap() : l.click());
    const fechado = async (como, botao) => {
      await painel.waitFor({ state: 'hidden' }).catch(() => erro(`o painel não fecha com ${como}`));
      if ((await botao.getAttribute('aria-expanded')) !== 'false') erro(`${como}: o botão continua como aberto`);
    };
    await p.goto(`${origem}${base}cheats/`);
    const b = p.locator('[data-ficha] .fontes').first();
    // Toque ou mouse: abre, e fecha no mesmo botão, no X e tocando fora.
    for (const [como, agir] of [['o mesmo botão', () => tocar(b)], ['o X', () => tocar(painel.locator('.fechar'))], ['toque fora', () => (celular ? p.touchscreen.tap(20, 100) : p.mouse.click(5, 400))]]) {
      await b.scrollIntoViewIfNeeded();
      await tocar(b);
      if (!(await painel.isVisible())) erro('o painel não abre');
      await agir();
      await fechado(como, b);
    }
    // De um botão direto para outro, sem fechar antes.
    const outroBotao = p.locator('[data-ficha] .fontes').nth(1);
    await tocar(b);
    if (await outroBotao.isVisible()) {
      await outroBotao.evaluate((e) => e.click());
      if ((await painel.locator('li').count()) !== (await outroBotao.getAttribute('data-fontes')).split(',').length || (await outroBotao.getAttribute('aria-expanded')) !== 'true') erro('trocar de botão não troca as fontes');
      if ((await b.getAttribute('aria-expanded')) !== 'false') erro('o primeiro botão continua como aberto');
    }
    for (const c of await p.evaluate(medirContraste)) erro(`painel: contraste baixo: ${c}`);
    const caixa = await painel.boundingBox();
    if (caixa.x < 0 || caixa.x + caixa.width > largura + 0.5) erro('o painel passa da largura');
    await p.screenshot({ path: join(capturas, `fontes-painel-${sufixo}.png`) });
    await p.keyboard.press('Escape');
    // Teclado: Enter e Espaço abrem, Esc fecha e o foco volta ao botão.
    for (const tecla of ['Enter', 'Space']) {
      await b.focus();
      await p.keyboard.press(tecla);
      if (!(await painel.isVisible())) erro(`${tecla} não abre o painel`);
      if (!(await painel.evaluate((e) => e.contains(document.activeElement)))) erro('o foco não entra no painel');
      await p.keyboard.press('Tab');
      if (!(await painel.evaluate((e) => document.activeElement.matches('a') && e.contains(document.activeElement)))) erro('Tab não chega aos links');
      await p.keyboard.press('Escape');
      await fechado('Esc', b);
      if (!(await b.evaluate((e) => e === document.activeElement))) erro('Esc não devolve o foco ao botão');
    }
    // Fechar e reabrir em seguida, antes de o navegador avisar que fechou.
    await b.evaluate((e) => { e.click(); document.querySelector('#painel-fontes').hidePopover(); e.click(); });
    if (!(await painel.isVisible())) erro('fechar e reabrir em seguida não abre o painel');
    await p.keyboard.press('Escape');
    await fechado('Esc', b);
    // Códigos: até 10 setas em uma linha só.
    const quebrados = await p.$$eval('.codigo', (l) => l.filter((o) => new Set([...o.children].map((c) => Math.round(c.getBoundingClientRect().top))).size > 1 || o.getBoundingClientRect().right > o.closest('[data-ficha]').getBoundingClientRect().right).length);
    if (quebrados) erro(`${quebrados} códigos em mais de uma linha`);
    // Todas as páginas: cada botão tem as próprias fontes no painel, com link, e título neutro no que é de capítulo futuro.
    if (tema === 'light') {
      for (const caminho of paginas) {
        await p.goto(origem + caminho);
        await p.evaluate(abrirTudo);
        const lidos = await p.evaluate(() => {
          const visto = new Set();
          const l = [];
          for (const b of document.querySelectorAll('main .fontes')) {
            if (visto.has(b.dataset.fontes) || !b.checkVisibility()) continue;
            visto.add(b.dataset.fontes);
            b.click();
            const itens = [...document.querySelectorAll('#painel-fontes li a')].map((a) => ({ titulo: a.querySelector('b').textContent, href: a.getAttribute('href'), alvo: a.target }));
            l.push({ ids: b.dataset.fontes.split(','), texto: b.textContent, itens });
            document.querySelector('#painel-fontes').hidePopover();
          }
          return l;
        });
        for (const { ids, texto, itens } of lidos) {
          if (itens.length !== ids.length || texto !== `${ids.length} ${ids.length === 1 ? 'fonte' : 'fontes'}`) erro(`${caminho}: o botão ${ids} mostra ${itens.length}`);
          ids.forEach((id, i) => {
            const f = fontesPorId.get(id);
            const futura = f.capituloMin > 1;
            const certo = futura
              ? itens[i].titulo !== f.titulo && itens[i].href === `${base}fontes/#${id}`
              : itens[i].titulo === f.titulo && itens[i].href === (f.url ?? `${base}fontes/#${id}`) && (!f.url || itens[i].alvo === '_blank');
            if (!certo) erro(`${caminho}: ${id} errada no painel: ${JSON.stringify(itens[i])}`);
          });
        }
        // Toque: 44 px de altura, sem uma área em cima da outra.
        if (celular) {
          const toques = await p.evaluate(() => {
            const areas = [...document.querySelectorAll('main .fontes')].filter((b) => b.checkVisibility()).map((b) => {
              const [r, d] = [b.getBoundingClientRect(), getComputedStyle(b, '::after')];
              const borda = parseFloat(getComputedStyle(b).borderTopWidth);
              return { x1: r.left + parseFloat(d.left), x2: r.right - parseFloat(d.right), y1: r.top + borda + parseFloat(d.top), y2: r.bottom - borda - parseFloat(d.bottom), t: b.closest('[id]')?.id };
            });
            return { baixas: areas.filter((a) => a.y2 - a.y1 < 43.5).length, juntas: areas.filter((a, i) => areas.slice(i + 1, i + 6).some((o) => a.x1 < o.x2 && o.x1 < a.x2 && Math.min(a.y2, o.y2) - Math.max(a.y1, o.y1) > 1)).map((a) => a.t) };
          });
          if (toques.baixas) erro(`${caminho}: ${toques.baixas} áreas de toque com menos de 44 px`);
          if (toques.juntas.length) erro(`${caminho}: áreas de toque encostadas: ${toques.juntas.slice(0, 5)}`);
        }
      }
    }
  } catch (e) {
    erro(`o teste parou: ${e.message}`);
  } finally {
    await outro.close();
  }
};
tarefas.push(...[360, 1280].flatMap((largura) => ['light', 'dark'].map((tema) => () => testarFontes(largura, tema))));

// Topo e navegação: linha do tempo da home, faixa das páginas, "Nesta página", filtro e menu lateral.
const testarTopo = async (largura, tema) => {
  const sufixo = `${largura}-${tema === 'light' ? 'claro' : 'escuro'}`;
  const erro = (m) => problemas.push(`topo ${sufixo}: ${m}`);
  const celular = largura < 960;
  const outro = await nav.newContext({ viewport: { width: largura, height: celular ? 740 : 800 }, colorScheme: tema, hasTouch: celular, isMobile: celular, reducedMotion: 'reduce' });
  try {
    const p = await outro.newPage();
    p.setDefaultTimeout(10_000);
    p.on('pageerror', (e) => erro(`erro de script: ${e.message}`));
    const tocar = (l) => (celular ? l.tap() : l.click());
    const foto = async (nome) => {
      for (const c of await p.evaluate(medirContraste)) erro(`${nome}: contraste baixo: ${c}`);
      if (await p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)) erro(`${nome}: passa da largura`);
      await p.screenshot({ path: join(capturas, `${nome}-${sufixo}.png`) });
    };
    // Linha do tempo: dentro da margem, com 44 px de toque, junto com o seletor do cabeçalho.
    await p.goto(origem + base);
    await p.evaluate(() => document.fonts.ready);
    const medidas = await p.evaluate(() => {
      const vidro = document.querySelector('.tempo').getBoundingClientRect();
      const pontos = [...document.querySelectorAll('.etapas .ponto')].map((e) => e.getBoundingClientRect());
      const toques = [...document.querySelectorAll('.etapas label')].map((e) => e.getBoundingClientRect());
      return { fora: vidro.left < 8 || vidro.right > innerWidth - 8 || pontos.some((r) => r.left < vidro.left + 4 || r.right > vidro.right - 4), juntos: pontos.some((r, i) => i && r.left < pontos[i - 1].right + 4), baixos: toques.some((r) => r.width < 44 || r.height < 44), texto: document.querySelector('.etapas').innerText.replace(/\s+/g, ' ').trim() };
    });
    if (medidas.fora) erro('a linha do tempo passa do vidro ou da margem');
    if (medidas.juntos) erro('as etapas da linha do tempo se encostam');
    if (medidas.baixos) erro('etapa da linha do tempo com menos de 44 px de toque');
    if (medidas.texto !== '1 2 3 4 5 Terminei') erro(`a linha do tempo mostra "${medidas.texto}"`);
    const marcado = () => p.locator('.etapas input:checked').inputValue();
    const rotulo = () => p.locator('.chip .rotulo:visible').innerText();
    if ((await marcado()) !== '1') erro('na primeira visita, a linha não está no 1');
    await tocar(p.locator('.etapas label').nth(2));
    if ((await rotulo()) !== 'Cap. 3' || (await p.evaluate(() => localStorage.getItem('gta6wiki-capitulo'))) !== '3') erro('a linha do tempo não muda o capítulo');
    await foto('linha-do-tempo');
    await p.keyboard.press('ArrowRight');
    if ((await rotulo()) !== 'Cap. 4') erro('a seta do teclado não muda a etapa');
    await p.reload();
    if ((await marcado()) !== '4') erro('a linha do tempo não lê o capítulo salvo');
    await p.locator('.chip').click();
    await p.click('#menu-capitulo [data-capitulo="6"]');
    if ((await marcado()) !== '6') erro('a linha do tempo não acompanha o seletor');
    await p.evaluate(() => localStorage.clear());

    // Home: 4 destaques, 8 grupos com ícone próprio, todas as páginas prontas e nenhuma em construção.
    await p.goto(origem + base);
    await p.evaluate(() => document.fonts.ready);
    const home = await p.evaluate(() => {
      const rotas = (s) => [...document.querySelectorAll(s)].map((a) => a.pathname);
      const area = (s) => [...document.querySelectorAll(s)].map((e) => e.getBoundingClientRect());
      const caixas = area('.destaque');
      return {
        destaques: rotas('.destaque'), grupos: rotas('.grupos a'), menu: rotas('#menu nav a'),
        icones: [...document.querySelectorAll('.grupos section h2 path')].map((e) => e.getAttribute('d')),
        lateral: !!document.querySelector('.lateral'),
        texto: document.querySelector('main').innerText,
        baixas: area('.grupos a, .destaque').some((r) => r.height < 44),
        iguais: new Set(caixas.map((r) => `${Math.round(r.width)}x${Math.round(r.height)}`)).size === 1,
      };
    });
    if (home.destaques.join() !== ['controles', 'policia', 'dinheiro', 'checklists'].map((r) => `${base}${r}/`).join()) erro(`destaques errados: ${home.destaques}`);
    if (home.grupos.join() !== home.menu.join() || !home.destaques.every((r) => home.grupos.includes(r))) erro('os grupos da home não têm todas as páginas do menu');
    if (home.icones.length !== 8 || new Set(home.icones).size !== 8) erro('a home não tem 8 grupos com ícone próprio');
    if (home.lateral) erro('a home tem menu lateral');
    if (/Páginas prontas|Em construção|Primeiras horas/.test(home.texto)) erro('a home mostra páginas em construção');
    if (home.baixas || !home.iguais) erro('destaques ou linhas da home com tamanho errado');
    // Capa: contraste medido na imagem, em cada estado da linha do tempo.
    for (const cap of [1, 3, 6]) {
      await tocar(p.locator('.etapas label').nth(cap - 1));
      for (const c of await medirNaImagem(p)) erro(`capa no capítulo ${cap}: contraste baixo: ${c}`);
    }
    await p.evaluate(() => localStorage.clear());
    for (const m of await medirSol(p)) erro(`capa: ${m}`);

    // Cabeçalho da home: solto só antes de rolar. Rolou 1 px, fica liso como nas outras páginas, e volta ao topo solto.
    const topo = () => p.evaluate(() => { const e = document.querySelector('.topo'); const est = getComputedStyle(e); return { solto: document.documentElement.classList.contains('solto'), fundo: est.backgroundColor, pagina: getComputedStyle(document.body).backgroundColor, esquema: est.colorScheme }; });
    const rolar = async (y) => { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForFunction((v) => document.documentElement.classList.contains('solto') === (v === 0), y).catch(() => erro(`o cabeçalho não muda ao rolar para ${y} px`)); };
    await rolar(1);
    const liso = await topo();
    if (liso.solto || liso.fundo !== liso.pagina || liso.esquema === 'dark') erro(`rolando, o cabeçalho da home não fica liso: ${JSON.stringify(liso)}`);
    await foto('topo-liso');
    await rolar(0);

    // Cartão do progresso (PC) e linha do tempo: leem as marcas e o capítulo, sem mudar o que está salvo.
    const guardado = '{"a1":true,"a2":false,"b1":true,"e3":true,"g21":true,"z9":true}';
    await p.evaluate((v) => { localStorage.setItem('gta6wiki-ck', v); localStorage.setItem('gta6wiki-capitulo', '2'); }, guardado);
    await p.reload();
    const cartao = () => p.evaluate(() => { const e = document.querySelector('.progresso'); return [e.checkVisibility(), ...['.cap', 'strong'].map((s) => e.querySelector(s).textContent), e.querySelector('progress').value, e.querySelector('progress').max].join(' | '); });
    if ((await cartao()) !== `${!celular} | Capítulo 2 | 3 de 50 | 3 | 50`) erro(`o cartão do progresso diz "${await cartao()}"`);
    await tocar(p.locator('.etapas label').nth(5));
    if (!(await cartao()).includes('Jogo terminado')) erro('o cartão do progresso não acompanha o capítulo');
    const depois = await p.evaluate(() => JSON.stringify({ ...localStorage }));
    if (depois !== JSON.stringify({ 'gta6wiki-capitulo': '6', 'gta6wiki-ck': guardado }) && depois !== JSON.stringify({ 'gta6wiki-ck': guardado, 'gta6wiki-capitulo': '6' })) erro(`a capa mudou o que estava salvo: ${depois}`);
    await p.evaluate(() => localStorage.clear());

    for (const caminho of paginas) {
      await p.goto(origem + caminho);
      await p.evaluate(() => document.fonts.ready);
      const t = await p.evaluate(() => {
        const r = (s) => document.querySelector(s)?.getBoundingClientRect();
        const primeiro = [...document.querySelector('main').children].find((e) => e.checkVisibility() && e.getBoundingClientRect().height > 0);
        const lateral = document.querySelector('.lateral') ?? document.createElement('nav'); // a home não tem
        const atual = lateral.querySelector('[aria-current]')?.getBoundingClientRect();
        const l = lateral.getBoundingClientRect();
        return {
          faixa: r('.faixa')?.height, linhas: Math.round(document.querySelector('h1').getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector('h1')).lineHeight)), titulo: r('h1').left, coluna: r('main').left,
          inicio: primeiro.getBoundingClientRect().top - document.querySelector('.topo').getBoundingClientRect().bottom,
          atual: !atual || (atual.top >= l.top - 1 && atual.bottom <= l.bottom + 1), noMenu: !!atual,
          cortados: l.height ? [...lateral.querySelectorAll('p, a')].filter((e) => { const r = e.getBoundingClientRect(); const [cima, baixo] = [l.top, Math.min(l.bottom, innerHeight)]; return r.bottom > cima + 1 && r.top < baixo - 1 && (r.top < cima - 1 || r.bottom > baixo + 1); }).map((e) => e.textContent.trim()) : [],
          campos: [...document.querySelectorAll('input[type=search]')].filter((e) => parseFloat(getComputedStyle(e).fontSize) < 16).map((e) => e.id),
          vidro: [...document.querySelectorAll('body *')].filter((e) => getComputedStyle(e).backdropFilter !== 'none' && !e.closest('.capa, .solto .topo')).map((e) => `${e.tagName}.${e.className}`),
          solto: !!document.querySelector('.sobre, .solto'),
          toque: [...document.querySelectorAll('.fontes')].some((e) => getComputedStyle(e).webkitTapHighlightColor !== 'rgba(0, 0, 0, 0)'),
        };
      });
      if (t.cortados.length) erro(`${caminho}: o menu lateral corta ${t.cortados}`);
      if (t.campos.length) erro(`${caminho}: campo com menos de 16 px: ${t.campos}`);
      if (t.toque) erro(`${caminho}: o destaque de toque de "N fontes" fica por cima do painel`);
      const home = caminho === base;
      if (t.vidro.length) erro(`${caminho}: vidro fora da capa: ${t.vidro.slice(0, 3)}`);
      if (t.solto !== home) erro(`${caminho}: o cabeçalho solto é só da home`);
      if (home !== !t.faixa) erro(`${caminho}: faixa do pôr do sol errada`);
      if (home) continue;
      if (Math.abs(t.titulo - t.coluna) > 1) erro(`${caminho}: o título não começa na coluna do conteúdo`);
      if (Math.abs(t.faixa - (celular ? 31 + 31 * t.linhas : 108)) > 0.5) erro(`${caminho}: a faixa tem ${t.faixa} px`);
      if (celular && t.inicio > (t.linhas > 1 ? 104 : 71)) erro(`${caminho}: o conteúdo começa ${Math.round(t.inicio)} px abaixo do cabeçalho`);
      if (!celular && !t.atual) erro(`${caminho}: o menu lateral não mostra a página atual`);
      if (!celular && !t.noMenu && !/busca|404/.test(caminho)) erro(`${caminho}: nenhuma página marcada no menu lateral`);

      // "Nesta página" (celular) e atalhos (PC): só um dos dois, com todas as partes da página.
      const botao = p.locator('.nesta button');
      if (!(await botao.count())) continue;
      if ((await botao.isVisible()) !== celular || (await p.locator('.partes').isVisible()) === celular) erro(`${caminho}: botão e atalhos trocados`);
      const falta = await p.evaluate(() => {
        const nas = (s) => [...document.querySelectorAll(s)].map((a) => a.hash.slice(1));
        const lista = nas('#nesta-pagina a');
        return { iguais: lista.join() === nas('.partes a').join(), quebrados: lista.filter((id) => !document.getElementById(id)), fora: [...document.querySelectorAll('main h2[id]')].map((h) => h.id).filter((id) => id !== 'outros' && !lista.includes(id)) };
      });
      if (!falta.iguais || falta.quebrados.length || falta.fora.length) erro(`${caminho}: partes erradas: ${JSON.stringify(falta)}`);
      if (!celular) continue;
      await botao.tap();
      const c = await p.locator('#nesta-pagina').boundingBox();
      const barra = await p.locator('.barra').boundingBox();
      if (!c || c.x < 0 || c.x + c.width > largura || c.y < 0 || c.y + c.height > barra.y) erro(`${caminho}: a lista "Nesta página" sai da tela`);
      if (/cheats|armas|policia/.test(caminho)) await foto(`nesta-pagina-${caminho.split('/').at(-2)}`);
      const ultimo = p.locator('#nesta-pagina a').last();
      const id = (await ultimo.getAttribute('href')).slice(1);
      await ultimo.tap();
      await p.waitForTimeout(60);
      const y = await p.evaluate((i) => ({ y: document.getElementById(i).getBoundingClientRect().top, fim: scrollY + innerHeight >= document.documentElement.scrollHeight - 2, topo: document.querySelector('.topo').getBoundingClientRect().bottom }), id);
      if (y.y < y.topo - 1 || (!y.fim && y.y > y.topo + 40)) erro(`${caminho}: o link não leva a #${id} (${Math.round(y.y)})`);
      if (await p.locator('#nesta-pagina').isVisible()) erro(`${caminho}: a lista continua aberta depois do toque`);
    }

    // Abrir e fechar: o mesmo botão, toque fora e Esc, com o foco de volta.
    await p.goto(`${origem}${base}cheats/`);
    if (celular) {
      const [botao, lista] = [p.locator('.nesta button'), p.locator('#nesta-pagina')];
      for (const [como, agir] of [['o mesmo botão', () => botao.tap()], ['toque fora', () => p.touchscreen.tap(largura - 10, 100)], ['Esc', () => p.keyboard.press('Escape')]]) {
        await botao.tap();
        if (!(await lista.isVisible())) erro('"Nesta página" não abre');
        await agir();
        if (await lista.isVisible()) erro(`"Nesta página" não fecha com ${como}`);
      }
      await botao.focus();
      await p.keyboard.press('Enter');
      await p.keyboard.press('Tab');
      if (!(await lista.evaluate((e) => e.contains(document.activeElement)))) erro('Tab não entra na lista "Nesta página"');
      await p.keyboard.press('Escape');
      if (!(await botao.evaluate((e) => e === document.activeElement))) erro('Esc não devolve o foco a "Nesta página"');
    }
    // Filtro: perto do topo, também pelo teclado, e com o resultado logo abaixo.
    for (const rota of ['cheats', 'armas', 'veiculos/lista', 'colecionaveis']) {
      await p.goto(`${origem}${base}${rota}/`);
      const campo = await p.locator('#filtro').boundingBox();
      if (campo.y + campo.height > (celular ? 480 : 400)) erro(`${rota}: o filtro está a ${Math.round(campo.y)} px do topo`);
      await p.keyboard.press('Tab');
      await p.keyboard.press('Enter');
      let passos = 0;
      do await p.keyboard.press('Tab');
      while (++passos < 12 && !(await p.evaluate(() => document.activeElement.id === 'filtro')));
      if (passos > 6) erro(`${rota}: do "Pular para o conteúdo" ao filtro são ${passos} toques em Tab`);
    }
    await p.goto(`${origem}${base}cheats/`);
    await p.fill('#filtro', 'bebado');
    const achado = p.locator('[data-ficha]:visible');
    if ((await achado.count()) !== 1 || !/^1 cheat$/.test(await p.textContent('#filtro-total'))) erro('o filtro não acha "bebado"');
    if ((await achado.first().boundingBox()).y > (celular ? 560 : 500)) erro('o resultado do filtro fica longe do campo');
    if ((await p.locator('.partes li:not([hidden])').count()) !== 1) erro('os atalhos mostram partes sem resultado');
    await foto('filtro');
    await p.fill('#filtro', 'qqqwww');
    if (!/^Nada encontrado/.test(await p.textContent('#filtro-total'))) erro('o filtro não avisa quando nada é encontrado');
    // Sem resultado: o link abre a busca do site com o que foi digitado, inclusive sinais, e Voltar devolve a página.
    const naWiki = p.locator('#filtro-busca');
    for (const texto of ['<b>"R&B" #1 + 50% ção?', 'x'.repeat(100)]) {
      await p.fill('#filtro', texto);
      if ((await naWiki.innerText()).trim() !== `Buscar por “${texto}” na wiki toda`) erro(`o link da busca diz "${await naWiki.innerText()}"`);
      if ((await naWiki.boundingBox()).height < 44) erro('o link da busca tem menos de 44 px');
      if (await p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)) erro('o link da busca passa da largura');
      if (texto.length === 100) break;
      await tocar(naWiki);
      await p.waitForURL('**/busca/?q=*');
      if ((await p.inputValue('#q')) !== texto) erro(`a busca abre com "${await p.inputValue('#q')}"`);
      await p.goBack();
      await p.waitForURL('**/cheats/');
    }
    await p.fill('#filtro', '?!');
    if (await naWiki.isVisible()) erro('o link da busca aparece sem palavra digitada');
    await p.goto(`${origem}${base}codigos/`);
    await p.fill('#filtro', ' joalheria ');
    await foto('filtro-sem-resultado');
    await tocar(naWiki);
    await p.waitForURL('**/busca/?q=joalheria');
    await p.locator('#resultados li').first().waitFor();
    // Nome de capítulo seguinte: o link e a busca só repetem o que a pessoa digitou.
    await p.evaluate(() => localStorage.setItem('gta6wiki-capitulo', '1'));
    const secreto = dados.trofeus.find((t) => t.capituloMin > 1 && proibidos(1).includes(t.nome)).nome;
    await p.goto(`${origem}${base}trofeus/`);
    await p.fill('#filtro', secreto);
    await tocar(naWiki);
    await p.waitForURL('**/busca/?q=*');
    await p.waitForFunction(() => /resultado|Nada/.test(document.querySelector('#resumo').textContent));
    if ((await p.textContent('#resultados')).includes(secreto)) erro('a busca aberta pelo filtro mostra um nome de capítulo seguinte');
    await p.goto(`${origem}${base}cheats/`);
    await p.fill('#filtro', 'qqqwww');
    // Link para uma parte escondida pelo filtro: limpa o filtro.
    await p.evaluate(() => (location.hash = '#combate'));
    await p.waitForTimeout(60);
    if ((await p.inputValue('#filtro')) !== '' || !(await p.locator('#combate').isVisible())) erro('link para item escondido não limpa o filtro');

    // Armas e veículos no PC: etiquetas sempre abaixo do nome, na mesma posição.
    if (!celular) for (const rota of ['armas', 'veiculos/lista']) {
      await p.goto(`${origem}${base}${rota}/`);
      const posicoes = await p.$$eval('[data-ficha]', (l) => [...new Set(l.filter((f) => f.checkVisibility()).map((f) => {
        const [c, n, e] = [f, f.querySelector('strong'), f.querySelector('.nomes > :nth-child(2)')].map((x) => x.getBoundingClientRect());
        return `${Math.round(e.left - c.left)} ${Math.round(e.top - n.bottom)}`;
      }))]);
      if (posicoes.length !== 1) erro(`${rota}: etiquetas em posições diferentes: ${posicoes}`);
    }
    // Painel de fontes: o código nunca fica sozinho na segunda linha.
    await p.evaluate(() => localStorage.setItem('gta6wiki-capitulo', '6'));
    for (const caminho of paginas) {
      await p.goto(origem + caminho);
      const sozinhos = await p.evaluate(() => {
        const painel = document.querySelector('#painel-fontes');
        if (!painel) return [];
        const b = document.querySelector('.fontes');
        const ids = Object.keys(JSON.parse(document.querySelector('#dados-fontes').textContent));
        const antes = b.dataset.fontes;
        b.dataset.fontes = ids.join();
        b.click();
        b.dataset.fontes = antes;
        const topos = (no, de, ate) => { const r = document.createRange(); r.setStart(no, de); r.setEnd(no, ate); return [...r.getClientRects()].map((c) => Math.round(c.top)); };
        return [...painel.querySelectorAll('li a > span:not(.invisivel)')].filter((s) => {
          const no = s.firstChild;
          const id = no.data.search(/\S+$/);
          const antes = Math.max(0, no.data.lastIndexOf('·', id - 4) + 1);
          return new Set([...topos(no, id, no.length), ...topos(no, no.data.slice(antes).search(/\S/) + antes, id - 2)]).size > 1;
        }).map((s) => s.textContent);
      });
      if (sozinhos.length) erro(`${caminho}: código sozinho na segunda linha: ${sozinhos.slice(0, 3)}`);
    }
  } catch (e) {
    erro(`o teste parou: ${e.message}`);
  } finally {
    await outro.close();
  }
};
// Home em várias larguras: a capa segue a margem da página, a linha do tempo segue a margem do vidro, o contraste vale atrás
// de cada texto da capa e do cabeçalho, o sol fica inteiro e aceso a partir de 720 px, e o desenho dos destaques não passa por trás do texto.
const testarLarguras = async (tamanhos) => {
  const outro = await nav.newContext();
  const p = await outro.newPage();
  for (const [largura, altura = 800] of tamanhos) {
    await p.setViewportSize({ width: largura, height: altura });
    await p.goto(origem + base);
    await p.evaluate(() => document.fonts.ready);
    for (const c of await medirNaImagem(p)) problemas.push(`home ${largura}x${altura}: contraste baixo na capa: ${c}`);
    // Do tablet para cima, a imagem muda de enquadramento para o sol não cair na sombra do título nem atrás do cartão.
    if (largura >= 720) for (const m of await medirSol(p)) problemas.push(`home ${largura}x${altura}: ${m}`);
    const r = await p.evaluate(() => {
      const caixa = (e) => e.getBoundingClientRect();
      const [main, vidro, pergunta] = ['main', '.tempo', '.pergunta'].map((s) => caixa(document.querySelector(s)));
      const pontos = [...document.querySelectorAll('.etapas .ponto')].map(caixa);
      const vaos = pontos.slice(1, 5).map((x, i) => x.left - pontos[i].left);
      const texto = (e) => { const alcance = document.createRange(); alcance.selectNodeContents(e); return caixa(alcance); };
      // Cada peça da capa: quanto falta (+) ou passa (-) da margem, à esquerda e à direita.
      const busca = document.querySelector('.capa form');
      const progresso = document.querySelector('.progresso');
      return {
        titulo: caixa(document.querySelector('.capa h1')).left - main.left,
        busca: busca.checkVisibility() ? [caixa(busca).left - main.left, main.right - caixa(busca).right] : [0, 0],
        progresso: progresso.checkVisibility() ? main.right - caixa(progresso).right : 0,
        vidro: [vidro.left - main.left, main.right - vidro.right],
        // Dentro do vidro: a pergunta e o primeiro círculo de um lado, "Terminei" do outro.
        dentro: [pergunta.left - vidro.left, innerWidth < 960 ? pontos[0].left - vidro.left : pergunta.left - vidro.left, vidro.right - pontos[5].right],
        desiguais: Math.max(...vaos) - Math.min(...vaos),
        sobra: document.documentElement.scrollWidth - innerWidth,
        cruzam: [...document.querySelectorAll('.destaque')].filter((d) => {
          const s = caixa(d.querySelector('svg'));
          return [...d.querySelectorAll('strong, span')].map(texto).some((t) => t.left < s.right && t.right > s.left && t.top < s.bottom && t.bottom > s.top);
        }).map((d) => d.querySelector('strong').textContent),
        cortados: [...document.querySelectorAll('.destaque')].some((d) => [...d.querySelectorAll('strong, span')].map(texto).some((t) => t.right > caixa(d).right || t.bottom > caixa(d).bottom)),
      };
    });
    // Abaixo de 350 px, as seis etapas de 44 px só cabem com o vidro 8 px mais largo de cada lado.
    const estreita = largura < 350;
    const longe = (valores, alvo) => valores.some((v) => Math.abs(v - alvo) > 1);
    if (longe([r.titulo, ...r.busca, r.progresso], 0) || longe(r.vidro, estreita ? -8 : 0)) problemas.push(`home ${largura}: a capa não alinha com a margem (${JSON.stringify([r.titulo, r.busca, r.progresso, r.vidro])})`);
    if (longe(r.dentro.slice(0, 2), r.dentro[0]) || (estreita ? r.dentro[2] < 4 : longe(r.dentro, r.dentro[0]))) problemas.push(`home ${largura}: a linha do tempo não alinha dentro do vidro (${r.dentro})`);
    if (r.desiguais > 1) problemas.push(`home ${largura}: etapas com espaços diferentes`);
    if (r.cruzam.length || r.cortados) problemas.push(`home ${largura}: desenho atrás do texto ou texto cortado: ${r.cruzam}`);
    if (r.sobra > 0) problemas.push(`home ${largura}: passa da largura`);
  }
  await outro.close();
};
// No PC, a altura da janela muda o corte da imagem: por isso, também janelas baixas e altas.
tarefas.push(...[
  [[320], [340], [360], [390], [430], [440]],
  [[475], [500], [540], [559], [600], [660], [719]],
  [[720], [768, 1024], [820, 1180], [834, 1112], [900], [932, 430], [959]],
  [[960, 560], [960, 600], [960, 640], [960], [1000, 700]],
  [[1024, 600], [1024, 768], [1024, 1366], [1099, 600], [1099], [1100, 600], [1100]],
  [[1120, 600], [1120], [1173, 600], [1173], [1174, 600], [1174], [1200], [1280, 600], [1280]],
  // Em volta de cada mudança de enquadramento (1174, 1480 e 2000 px de largura, 786 px de altura) e nos dois extremos.
  [[1366, 650], [1440, 600], [1440, 900], [1479, 600], [1479, 1300], [1480, 600], [1480, 785], [1480, 786]],
  [[1536, 730], [1536, 864], [1600, 600], [1600, 700], [1600, 785], [1600, 786], [1600, 1300], [1760, 600]],
  [[1893, 600], [1893, 700], [1893, 785], [1893, 950], [1893, 1300], [1920, 600], [1920, 950], [1920, 1080]],
  [[1999, 600], [1999, 786], [2000, 600], [2000, 785], [2000, 786], [2048, 600], [2048, 700], [2048, 1300]],
  [[2200, 600], [2200, 900], [2400, 600], [2400, 1300], [2560, 600], [2560, 670], [2560, 785], [2560, 786], [2560, 1300]],
].map((l) => () => testarLarguras(l)));

// Faixa das páginas internas, em todas elas: o título passa de 4,5 no pior ponto da imagem atrás dele, sem depender do tema.
const testarFaixa = async (largura) => {
  const outro = await nav.newContext({ viewport: { width: largura, height: 740 } });
  const p = await outro.newPage();
  for (const caminho of paginas.filter((c) => c !== base)) {
    await p.goto(origem + caminho);
    await p.evaluate(() => document.fonts.ready);
    for (const c of await medirNaImagem(p, 1)) problemas.push(`faixa ${caminho} ${largura}px: contraste baixo: ${c}`);
  }
  await outro.close();
};
tarefas.push(...[320, 360, 390, 430, 600, 768, 959, 960, 1280, 1893, 2560].map((l) => () => testarFaixa(l)));

// Sem JavaScript, o cabeçalho da home é liso: não haveria quem o mudasse ao rolar.
const semJs = await nav.newContext({ javaScriptEnabled: false, viewport: { width: 360, height: 740 } });
const pagSemJs = await semJs.newPage();
await pagSemJs.goto(origem + base);
if (await pagSemJs.locator('.solto').count()) problemas.push('sem JavaScript, o cabeçalho da home fica solto');
await semJs.close();

tarefas.push(...[[320, 'light'], [360, 'light'], [360, 'dark'], [1280, 'light'], [1280, 'dark']].map((c) => () => testarTopo(...c)));

// Filtro: em toda página que tem um, procura cada ficha e cada linha de tabela à vista, e nunca mostra nem conta o que está recolhido.
const comFiltro = paginas.filter((c) => readFileSync(achar(c), 'utf8').includes('id="filtro"'));
for (const rota of ['armas', 'lojas']) if (!comFiltro.includes(`${base}${rota}/`)) problemas.push(`filtro: a página ${rota} ficou sem filtro`);
/** Roda dentro da página. "secretos" são nomes que a pessoa ainda não pode ver. */
const conferirFiltro = (secretos) => {
  const erros = [];
  const semNada = new Set();
  const [campo, total, naWiki] = ['#filtro', '#filtro-total', '#filtro-busca'].map((s) => document.querySelector(s));
  const digitar = (t) => { campo.value = t; campo.dispatchEvent(new Event('input')); };
  const simples = (t) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean).map((p) => p.replace(/[oa]es$/, 'ao'));
  // Só os textos à vista, um por um, sem os botões "N fontes" e as setas dos códigos.
  const palavras = (e) => {
    const lista = [];
    const anda = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    while (anda.nextNode()) {
      const pai = anda.currentNode.parentElement;
      if (!pai.closest('.fontes, .codigo') && pai.checkVisibility()) lista.push(...simples(anda.currentNode.data));
    }
    return lista;
  };
  const bate = (busca, tem) => busca.every((b) => tem.some((t) => t.startsWith(b)));
  const todos = () => [...document.querySelectorAll('main [data-ficha], main section .tabela tbody tr')];
  const visivel = (e) => e.checkVisibility();
  const itens = new Map(todos().filter(visivel).map((e) => [e, { tem: palavras(e), titulo: palavras(e.closest('section').querySelector('h2')), nome: (e.querySelector('strong, td') ?? e).textContent.trim() }]));
  const avisos = [...document.querySelectorAll('main details')];
  const abertos = avisos.filter((d) => d.open).length;
  const conferir = (texto) => {
    digitar(texto);
    const onde = `"${texto}"`;
    const busca = simples(texto);
    const achados = todos().filter(visivel);
    const linhas = achados.filter((e) => e.matches('tr')).length;
    if (achados.some((e) => !itens.has(e)) || avisos.filter((d) => d.open).length !== abertos) erros.push(`${onde} mostra algo que estava recolhido`);
    for (const [e, i] of itens) {
      if (bate(busca, i.tem) && !visivel(e)) erros.push(`${onde} não mostra ${i.nome}`);
      if (visivel(e) && !bate(busca, [...i.tem, ...i.titulo])) erros.push(`${onde} mostra ${i.nome}, que não combina`);
    }
    const n = achados.length;
    const espera = !n ? /^Nada encontrado nas listas desta página\.$/ : linhas ? new RegExp(`^${n} resultados?$`) : new RegExp(`^${n} (?!resultado)`);
    if (!espera.test(total.textContent)) erros.push(`${onde}: a contagem diz "${total.textContent}", com ${n} à vista`);
    // Sem resultado, o link para a busca do site é sempre o mesmo, com só o que foi digitado: não entrega se há algo recolhido.
    if (visivel(naWiki) !== !n) erros.push(`${onde}: o link para a busca ${n ? 'sobra' : 'falta'}`);
    if (!n) {
      semNada.add(`${total.textContent}|${naWiki.innerText.trim().replace(texto.replace(/\s+/g, ' '), '')}`);
      if (new URL(naWiki.href).searchParams.get('q') !== texto || !naWiki.innerText.includes(texto.replace(/\s+/g, ' '))) erros.push(`${onde}: o link leva a "${naWiki.href}"`);
    }
    for (const s of document.querySelectorAll('main > section')) {
      const neste = achados.some((e) => s.contains(e));
      if (visivel(s) !== neste) erros.push(`${onde}: a seção ${s.querySelector('h2').textContent} ${neste ? 'sumiu' : 'ficou sem resultado'}`);
      if (neste && !visivel(s.querySelector('h2'))) erros.push(`${onde}: resultado sem o título da seção`);
      if (!s.hasAttribute('data-grupo') && [...s.children].some((c) => c.matches(':not(h2)') && visivel(c) && !achados.some((e) => c.contains(e)))) erros.push(`${onde}: sobra texto do guia em ${s.querySelector('h2').textContent}`);
      for (const t of s.querySelectorAll('.tabela')) {
        if (visivel(t) !== achados.some((e) => t.contains(e))) erros.push(`${onde}: tabela sem resultado à vista`);
        // No celular, o cabeçalho é o nome da coluna em cada célula.
        const cabecalho = innerWidth > 640 ? visivel(t.querySelector('thead')) : [...t.querySelectorAll('td')].every((c) => c.dataset.titulo);
        if (visivel(t) && !cabecalho) erros.push(`${onde}: tabela sem o cabeçalho`);
      }
    }
    return n;
  };
  // Tudo o que está à vista tem de ser encontrado, pelo nome e pelo título da seção.
  for (const nome of new Set([...itens.values()].map((i) => i.nome))) if (simples(nome).length) conferir(nome);
  for (const titulo of new Set([...itens.values()].map((i) => i.titulo.join(' ')))) if (!conferir(titulo)) erros.push(`o título "${titulo}" não acha nada`);
  // O que está recolhido: nos avisos fechados, nos <template> de capítulos futuros e nos nomes da lista.
  const guardados = [...document.querySelectorAll('main template')].flatMap((t) => [...t.content.querySelectorAll('[data-ficha] strong, tr td:first-child')]);
  const fechados = todos().filter((e) => !itens.has(e)).map((e) => e.querySelector('strong, td'));
  for (const nome of new Set([...secretos, ...[...guardados, ...fechados].map((e) => e.textContent.trim())])) if (simples(nome).length) conferir(nome);
  if (conferir('qqqwww')) erros.push('acha uma palavra que não existe');
  if (semNada.size !== 1) erros.push(`sem resultado, a página diz coisas diferentes: ${[...semNada].join(' / ')}`);
  digitar('');
  if (todos().filter(visivel).length !== itens.size || total.textContent || visivel(naWiki)) erros.push('limpar o filtro não traz tudo de volta');
  if ([...document.querySelectorAll('main section [hidden]')].length) erros.push('limpar o filtro deixa algo escondido');
  return { erros: [...new Set(erros)], fichas: [...itens.keys()].filter((e) => !e.matches('tr')).length, linhas: [...itens.keys()].filter((e) => e.matches('tr')).length };
};
const contagens = {};
const testarFiltro = async (largura, cap, lista) => {
  const celular = largura < 960;
  const outro = await nav.newContext({ viewport: { width: largura, height: 740 }, hasTouch: celular, isMobile: celular, reducedMotion: 'reduce' });
  await outro.addInitScript((c) => localStorage.setItem('gta6wiki-capitulo', c), String(cap));
  const p = await outro.newPage();
  p.setDefaultTimeout(10_000);
  for (const caminho of lista) {
    const erro = (m) => problemas.push(`filtro ${caminho} ${largura} capítulo ${cap}: ${m}`);
    try {
      await p.goto(origem + caminho);
      const r = await p.evaluate(conferirFiltro, [...proibidos(cap), ...nomesOcultos]);
      r.erros.slice(0, 5).forEach(erro);
      (contagens[caminho] ??= {})[cap] = [r.fichas, r.linhas];
    } catch (e) {
      erro(`o teste parou: ${e.message}`);
    }
  }
  // Uma tabela dentro de um aviso: fechado, não é procurada; aberto, é.
  if (lista.includes(`${base}lojas/`)) {
    await p.goto(`${origem}${base}lojas/`);
    const [fechado, aberto] = await p.evaluate(() => {
      const [campo, total, tabela] = ['#filtro', '#filtro-total', '#precos-1-1'].map((s) => document.querySelector(s));
      const quadro = tabela.closest('.tabela');
      const aviso = document.createElement('details');
      quadro.before(aviso);
      aviso.append(quadro);
      campo.value = 'jeans';
      return [false, true].map((abre) => {
        aviso.open = abre;
        campo.dispatchEvent(new Event('input'));
        return { linhas: [...quadro.querySelectorAll('tbody tr')].filter((l) => l.checkVisibility()).length, aviso: aviso.checkVisibility(), total: total.textContent };
      });
    });
    if (fechado.linhas || fechado.aviso || /resultado/.test(fechado.total)) problemas.push(`filtro: conta a tabela de um aviso fechado (${JSON.stringify(fechado)})`);
    if (!aberto.linhas || !/resultado/.test(aberto.total)) problemas.push(`filtro: não procura na tabela de um aviso aberto (${JSON.stringify(aberto)})`);
  }
  await outro.close();
};
tarefas.push(...[360, 1280].flatMap((l) => [1, 6].flatMap((c) => [0, 1].map((n) => () => testarFiltro(l, c, comFiltro.filter((_, i) => i % 2 === n))))));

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

await juntas(tarefas);

await nav.close();
servidor.close();
console.log(`${paginas.length} páginas, ${links.size} links internos, capturas em ${capturas}`);
if (problemas.length) {
  console.error(`${problemas.length} problemas:\n- ${problemas.join('\n- ')}`);
  process.exitCode = 1;
} else console.log('Nenhum problema encontrado.');
