// Progresso dos checklists no navegador. Mesma chave e mesmos ids da versão 1: { "a1": true, ... }
export const CHAVE = 'gta6wiki-ck';
export type Marcas = Record<string, boolean>;

const ID = /^[a-z]\d{1,4}$/;

const lerMarcas = (texto: string): Marcas | null => {
  try {
    const valor: unknown = JSON.parse(texto);
    return valor && typeof valor === 'object' && !Array.isArray(valor) ? (valor as Marcas) : null;
  } catch {
    return null;
  }
};

export function ler(): Marcas {
  try {
    return lerMarcas(localStorage.getItem(CHAVE) ?? '{}') ?? {};
  } catch {
    return {};
  }
}

/** Devolve false quando o navegador não deixa salvar. */
export function gravar(marcas: Marcas): boolean {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(marcas));
    return true;
  } catch {
    return false;
  }
}

/** Marca ou desmarca os ids, sem mexer no resto, e atualiza as listas da página. */
export function marcar(ids: string[], valor: boolean): boolean {
  const marcas = ler();
  for (const id of ids) marcas[id] = valor;
  if (!gravar(marcas)) return false;
  // O evento "storage" só chega sozinho às outras abas.
  dispatchEvent(new StorageEvent('storage', { key: CHAVE }));
  return true;
}

/** Nome e ids de cada checklist da página aberta, na ordem, inclusive os recolhidos por capítulo (ficam em <template>). */
export const listasDaPagina = () => {
  const listas = [...document.querySelectorAll<HTMLElement>('[data-lista], template.depois')].flatMap((e) =>
    e instanceof HTMLTemplateElement ? [...e.content.querySelectorAll<HTMLElement>('[data-lista]')] : [e],
  );
  // A lista já liberada aparece duas vezes: no <template> e na página.
  return [...new Map(listas.map((l) => [l.dataset.lista!, [...l.querySelectorAll('input')].map((c) => c.id)]))].map(([nome, ids]) => ({ nome, ids }));
};

export const contar = (n: number) => `${n} ${n === 1 ? 'item' : 'itens'}`;

/** Código curto, só com letras, números e vírgulas, para passar por mensagem sem estragar. */
export const paraCodigo = (marcas: Marcas) =>
  `${CHAVE}: ${Object.keys(marcas).filter((id) => ID.test(id) && marcas[id] === true).sort((a, b) => a.localeCompare(b, 'pt-BR', { numeric: true })).join(', ')}`;

/** Ids marcados no código, ou no conteúdo salvo pela versão 1. Devolve null se o texto não for nenhum dos dois. */
export function lerCodigo(texto: string): string[] | null {
  const limpo = texto.replace(/^\uFEFF/, '').trim();
  const v1 = lerMarcas(limpo);
  if (v1) {
    const chaves = Object.keys(v1);
    return chaves.length && chaves.every((id) => ID.test(id)) ? chaves.filter((id) => v1[id] === true) : null;
  }
  const lista = /^gta6wiki-ck:([\sa-z0-9,]*)$/i.exec(limpo)?.[1];
  if (lista === undefined) return null;
  const ids = lista.toLowerCase().split(/[\s,]+/).filter(Boolean);
  return ids.length && ids.every((id) => ID.test(id)) ? [...new Set(ids)] : null;
}
