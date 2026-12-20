// Índice da busca, montado a partir dos dados no build.
// Regra: de tudo que fica atrás de um aviso de spoiler, só entra o título do aviso.
// Os easter eggs entram com o nome e uma linha curta. O campo "chaves" serve para achar, mas nunca aparece.
import { listar } from '../lib/dados.ts';
import type { Entrada } from '../lib/busca.ts';
import { avisoDoGrupo, COLECOES, gruposDe, LISTAS } from '../lib/fichas.ts';
import { existe, menuPronto } from '../lib/menu.ts';
import { ancora, linha, nomeCurto, rotulo } from '../lib/segredos.ts';
import { semMarcas } from '../lib/texto.ts';
import { dicas, salvar } from '../lib/trajes.ts';

const paginas = menuPronto.flatMap((g) => g.itens);
const nomePagina = (rota: string) => {
  const p = paginas.find((i) => i.rota === rota);
  if (!p) throw new Error(`Busca: a página ${rota} não está no menu`);
  return p.titulo;
};
const juntar = (...partes: (string | undefined)[]) => partes.filter(Boolean).map((p) => semMarcas(p!)).join(' · ') || undefined;
const marca = (duvida?: string) => (duvida ? (true as const) : undefined);

// Guias cujo endereço não é o próprio id.
const ROTA_DO_GUIA: Record<string, string> = { 'lista-de-veiculos': '/veiculos/lista/', oficinas: '/veiculos/oficinas/' };

export async function GET() {
  const entradas: Entrada[] = paginas.map((p) => ({ titulo: p.titulo, texto: p.descricao, onde: 'Página', rota: p.rota }));
  const incluir = (rota: string, secao: string | undefined, e: Omit<Entrada, 'onde' | 'rota'>, ancora?: string) =>
    entradas.push({
      ...e,
      onde: secao ? `${nomePagina(rota)} › ${secao}` : nomePagina(rota),
      rota: ancora ? `${rota}#${ancora}` : rota,
    });

  for (const c of await listar('controles')) {
    if (c.spoiler !== 'nenhum') continue;
    const classico = c.classico && `No Clássico: ${c.classico}`;
    incluir('/controles/', undefined, { titulo: c.nome, texto: juntar(c.comando, classico, c.resumo), confirmar: marca(c.duvida) }, c.id);
  }
  for (const o of await listar('configuracoes')) {
    if (o.spoiler !== 'nenhum') continue;
    incluir('/configuracoes/', undefined, { titulo: o.nome, texto: juntar(o.recomendado, o.resumo) }, o.id);
  }

  [...salvar, ...dicas].forEach((f) =>
    incluir('/trajes/', 'Guarda-roupa e trajes salvos', { titulo: semMarcas(f.texto) }, 'guarda-roupa'),
  );
  for (const t of await listar('trajes')) {
    if (t.spoiler !== 'nenhum') continue;
    const pecas = t.pecas.map((p) => `${p.peca}: ${p.escolha} (${p.onde})`);
    incluir('/trajes/', 'Trajes temáticos', { titulo: t.nome, texto: juntar(t.resumo, ...pecas), confirmar: marca(t.duvida) }, t.id);
  }

  const fontes = await listar('fontes');
  const segredos = (await listar('easter-eggs')).filter((e) => e.spoiler === 'secundario');
  const alvos = new Set(['todos', ...segredos.map((e) => e.id)]);
  for (const f of fontes) for (const id of f.easterEggs ?? []) if (!alvos.has(id)) throw new Error(`Busca: a fonte ${f.id} cita um easter egg que não existe: ${id}`);
  /** Código, título e autor dos vídeos e guias que tratam do segredo. */
  const palavrasDasFontes = (id: string) => fontes.filter((f) => f.easterEggs?.includes(id)).map((f) => juntar(f.id, f.titulo, f.autor, f.assunto)!);
  for (const e of segredos) {
    incluir(
      '/easter-eggs/',
      undefined,
      { titulo: rotulo(nomeCurto(e)), texto: linha(e), aviso: 'secundario', segredo: true, chaves: [e.nome, ...palavrasDasFontes(e.id)].join(' ') },
      ancora(e),
    );
  }
  incluir('/easter-eggs/', undefined, {
    titulo: rotulo('Todos os segredos'),
    texto: `${segredos.length} cards, cada um fechado`,
    aviso: 'secundario',
    segredo: true,
    chaves: palavrasDasFontes('todos').join(' '),
  });

  for (const c of await listar('capitulos')) {
    const nome = `Capítulo ${c.numero}`;
    if (c.spoiler !== 'nenhum') {
      incluir('/capitulos/', undefined, { titulo: nome, aviso: c.spoiler }, c.id);
      continue;
    }
    incluir('/capitulos/', undefined, { titulo: `${nome}: ${c.nome}`, texto: juntar(`${c.missoes} missões`, c.resumo), confirmar: marca(c.duvida) }, c.id);
    for (const f of c.libera) incluir('/capitulos/', nome, { titulo: semMarcas(f.texto), confirmar: marca(f.duvida) }, c.id);
  }

  for (const g of await listar('guias')) {
    const rota = ROTA_DO_GUIA[g.id] ?? `/${g.id}/`;
    if (!existe(rota)) throw new Error(`Busca: o guia ${g.id} não tem página`);
    for (const f of g.abre) incluir(rota, undefined, { titulo: semMarcas(f.texto), confirmar: marca(f.duvida) });
    for (const s of g.secoes) {
      incluir(rota, undefined, { titulo: s.nome }, s.id);
      s.blocos.forEach((b, n) => {
        const ancora = `${s.id}-${n + 1}`;
        if (b.aviso) {
          incluir(rota, s.nome, { titulo: b.aviso.titulo, aviso: b.aviso.nivel }, ancora);
        } else if (b.tipo === 'tabela') {
          b.linhas.forEach((l, i) =>
            incluir(rota, s.nome, { titulo: semMarcas(l.celulas[0]), texto: semMarcas(l.celulas[1]), confirmar: marca(l.duvida) }, `${ancora}-${i + 1}`),
          );
        } else {
          b.itens.forEach((i, k) => {
            const texto = semMarcas(i.texto);
            const corpo = 'titulo' in i && typeof i.titulo === 'string' ? { titulo: i.titulo, texto } : { titulo: texto };
            incluir(rota, s.nome, { ...corpo, confirmar: marca(i.duvida) }, `${ancora}-${k + 1}`);
          });
        }
      });
    }
  }

  const capitulosFechados = new Set((await listar('capitulos')).filter((c) => c.spoiler !== 'nenhum').map((c) => c.id));
  for (const colecao of COLECOES) {
    const { rota } = LISTAS[colecao];
    const fichas = await listar(colecao);
    for (const g of gruposDe(colecao)) {
      if (colecao === 'missoes' && capitulosFechados.has(g.id)) continue; // o capítulo inteiro já está atrás de um aviso
      const doGrupo = fichas.filter((f) => f.grupo === g.id);
      for (const f of doGrupo) {
        if (f.spoiler !== 'nenhum') continue;
        const texto = juntar(...f.detalhes, f.resumo, ...f.linhas.map((l) => `${l.rotulo}: ${l.texto}`), ...f.passos.map((p) => p.texto));
        const duvida = [f, ...f.linhas, ...f.passos].find((i) => i.duvida)?.duvida;
        incluir(rota, g.nome, { titulo: f.nome, texto, confirmar: marca(duvida) }, f.id);
      }
      for (const nivel of ['secundario', 'historia'] as const) {
        const aviso = avisoDoGrupo(g, nivel);
        if (doGrupo.some((f) => f.spoiler === nivel)) incluir(rota, undefined, { titulo: aviso.titulo, aviso: nivel }, aviso.id);
      }
    }
  }

  for (const l of await listar('checklists')) {
    if (l.spoiler) incluir('/checklists/', undefined, { titulo: l.nome, aviso: l.spoiler }, `lista-${l.id}`);
    else for (const i of l.itens) incluir('/checklists/', l.nome, { titulo: semMarcas(i.texto) }, i.id);
  }
  for (const d of await listar('duvidas')) {
    if (d.spoiler !== 'nenhum') continue;
    incluir('/a-confirmar/', d.resolvida ? 'Resolvidos' : 'Em aberto', { titulo: d.nome, texto: juntar(d.resumo, d.situacao) }, d.id);
  }
  for (const f of fontes) {
    if (f.easterEggs) continue; // já leva ao card do segredo
    incluir('/fontes/', undefined, { titulo: `${f.id}: ${f.titulo}`, texto: juntar(f.autor, f.assunto) }, f.id);
  }

  return new Response(JSON.stringify(entradas), { headers: { 'content-type': 'application/json; charset=utf-8' } });
}
