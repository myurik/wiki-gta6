// Mapa interativo recomendado enquanto o mapa próprio (etapa 9) não existe. Só o link: nada do site deles é copiado.
// O Map Genie recusa leitura automática, então não deu para confirmar endereços que abram num ponto ou numa categoria.
// Por isso todo link vai para o mapa geral. Quando o mapa próprio existir, o botão vira "Ver no mapa".
import { LISTAS, type ColecaoDeFichas } from './fichas.ts';

export const MAP_GENIE = 'https://mapgenie.io/grand-theft-auto-6/maps/leonida';

/** A ficha é de um lugar do mapa: o grupo está em "comLugar" da lista e a ficha não tem "semLugar". */
export function temLugar(colecao: ColecaoDeFichas, grupo: string, ficha: { semLugar?: true | undefined }) {
  const lista = LISTAS[colecao] as { comLugar?: true | readonly string[] };
  const grupos = lista.comLugar;
  if (ficha.semLugar) return false;
  return grupos === true || (grupos?.includes(grupo) ?? false);
}

/** Easter egg com lugar no mapa. Os sem passos confirmados ficam de fora. */
export const segredoTemLugar = (e: { categoria: string; semLugar?: true | undefined }) => e.categoria !== 'sem-passos' && !e.semLugar;
