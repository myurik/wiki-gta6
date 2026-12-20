// No navegador: mostra ou recolhe o conteúdo de cada capítulo conforme o capítulo escolhido.
// O build põe o que é de capítulo futuro dentro de <template> (Depois.astro e Neutro.astro).
// Aqui o que a pessoa já pode ver é copiado para a página. O resto vira uma linha recolhida por grupo.
// Tudo o que este arquivo cria leva data-gerado, para sumir quando o capítulo muda.
import { CHAVE_CAPITULO, FIM, rotuloCap } from './capitulos.ts';

export interface Escolha {
  cap: number;
  /** A pessoa já respondeu. Sem resposta, vale o capítulo 1. */
  salvo: boolean;
}

export function lerCapitulo(): Escolha {
  try {
    const v = Number(localStorage.getItem(CHAVE_CAPITULO));
    if (Number.isInteger(v) && v >= 1 && v <= FIM) return { cap: v, salvo: true };
  } catch {}
  return { cap: 1, salvo: false };
}

export function salvarCapitulo(cap: number) {
  try {
    localStorage.setItem(CHAVE_CAPITULO, String(cap));
  } catch {}
  const raiz = document.documentElement;
  raiz.dataset.capitulo = String(cap);
  raiz.dataset.capSalvo = '';
  aplicar();
  dispatchEvent(new CustomEvent('capitulo', { detail: cap }));
}

/** Texto do aviso ao trocar de capítulo. */
export const avisoDaTroca = (cap: number) => (cap >= FIM ? 'Mostrando tudo, até o fim do jogo' : `Mostrando conteúdo até o Cap. ${cap}`);

const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

/** Copia o conteúdo do template para a página, logo depois dele. */
function materializar(t: HTMLTemplateElement, onde: Element | null, mostrarTudo: boolean) {
  const copia = t.content.cloneNode(true) as DocumentFragment;
  const nos = [...copia.children];
  nos.forEach((n) => n.setAttribute('data-gerado', ''));
  if (onde) onde.append(...nos);
  else t.after(...nos);
  nos.forEach((n) => processar(n, mostrarTudo ? FIM : lerCapitulo().cap));
}

/** Linha recolhida: "3 troféus de capítulos que você ainda não jogou · Mostrar". */
function linhaRecolhida(titulo: string, detalhe: string, futuros: HTMLTemplateElement[]) {
  const linha = document.createElement('details');
  linha.className = 'depois';
  linha.setAttribute('data-gerado', '');
  const resumo = document.createElement('summary');
  const nomes = document.createElement('span');
  nomes.className = 'nomes';
  const forte = document.createElement('strong');
  forte.textContent = titulo;
  nomes.append(forte, ` ${detalhe}`);
  const acao = document.createElement('span');
  acao.className = 'acao';
  acao.innerHTML = '<span class="mostrar">Mostrar</span><span class="esconder">Esconder</span>';
  resumo.append(nomes, acao);
  const dentro = document.createElement('div');
  dentro.className = 'dentro';
  linha.append(resumo, dentro);
  // Só copia ao abrir. Fechar e abrir de novo não duplica. Vale só para esta visita.
  linha.addEventListener('toggle', () => {
    if (linha.open && !dentro.childElementCount) futuros.forEach((t) => materializar(t, dentro, true));
  });
  futurosDe.set(linha, futuros);
  return linha;
}

const futurosDe = new WeakMap<HTMLDetailsElement, HTMLTemplateElement[]>();

/** Mostra ou recolhe os templates de capítulo dentro de "raiz". */
function processar(raiz: Element | Document, cap: number) {
  const templates = [...raiz.querySelectorAll<HTMLTemplateElement>('template.depois')];
  // Agrupa por pai: as fichas de um mesmo grupo viram uma linha só.
  const porPai = new Map<Element, HTMLTemplateElement[]>();
  for (const t of templates) {
    if (!t.parentElement) continue;
    porPai.set(t.parentElement, [...(porPai.get(t.parentElement) ?? []), t]);
  }
  for (const [pai, lista] of porPai) {
    const futuros: HTMLTemplateElement[] = [];
    for (const t of lista) {
      if (Number(t.dataset.cap) <= cap) materializar(t, null, false);
      else if (t.dataset.aviso) t.after(linhaRecolhida(t.dataset.aviso, t.dataset.detalhe ?? 'De um capítulo que você ainda não jogou.', [t]));
      else futuros.push(t);
    }
    if (futuros.length) {
      const [um, varios] = [futuros[0]!.dataset.um ?? 'item', futuros[0]!.dataset.varios ?? 'itens'];
      // No fim das fichas do grupo, antes dos avisos de spoiler.
      const ultima = [...pai.querySelectorAll(':scope > [data-ficha], :scope > template.depois')].at(-1) ?? futuros.at(-1)!;
      ultima.after(linhaRecolhida(plural(futuros.length, um, varios), 'de capítulos que você ainda não jogou', futuros));
    }
  }
  for (const s of raiz.querySelectorAll<HTMLElement>('.cap-inline')) {
    const ok = Number(s.dataset.cap) <= cap;
    s.classList.toggle('liberado', ok);
    if (ok && !s.querySelector(':scope > [data-gerado]')) {
      const real = document.createElement('span');
      real.setAttribute('data-gerado', '');
      real.append(s.querySelector('template')!.content.cloneNode(true));
      s.append(real);
    }
  }
}

/** Refaz a página para o capítulo escolhido. */
export function aplicar() {
  document.querySelectorAll('[data-gerado]').forEach((e) => e.remove());
  document.querySelectorAll('.cap-inline.liberado').forEach((e) => e.classList.remove('liberado'));
  processar(document, lerCapitulo().cap);
}

/**
 * Link direto (ex.: da busca). Se o item já aparece, vai até ele.
 * Se é de capítulo futuro, vai até a linha recolhida e a destaca, sem abrir.
 */
export function irParaAncora() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (!id) return;
  if (document.getElementById(id)) {
    // Refaz a navegação para o navegador marcar o alvo (:target), que nasceu depois de carregar.
    location.replace(location.hash);
    dispatchEvent(new HashChangeEvent('hashchange'));
    return;
  }
  for (const linha of document.querySelectorAll<HTMLDetailsElement>('details.depois')) {
    if (!futurosDe.get(linha)?.some((t) => t.content.getElementById(id) || t.dataset.alvo === id)) continue;
    linha.classList.add('alvo');
    linha.scrollIntoView({ block: 'center' });
    return;
  }
}

export { rotuloCap };
