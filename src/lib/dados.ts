import { getCollection, type CollectionEntry, type CollectionKey } from 'astro:content';

const arquivos = import.meta.glob<{ id: string }[]>('../data/*.json', { eager: true, import: 'default' });

/** Itens de uma coleção na ordem em que aparecem no JSON (o getCollection não garante a ordem). */
export async function listar<C extends CollectionKey>(colecao: C): Promise<CollectionEntry<C>['data'][]> {
  const ordem = new Map(arquivos[`../data/${colecao}.json`]!.map((item, n) => [item.id, n]));
  const itens = (await getCollection(colecao)) as CollectionEntry<C>[];
  return itens.sort((a, b) => ordem.get(a.id)! - ordem.get(b.id)!).map((item) => item.data);
}

/** Itens das listas que se fazem uma vez só: o total do progresso, na capa e em /checklists/. */
export const idsDeUmaVez = async () => (await listar('checklists')).filter((l) => !l.repete).flatMap((l) => l.itens.map((i) => i.id));
