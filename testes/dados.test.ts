// Confere os dados antes do build: npm run validar
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { z } from 'astro/zod';
import * as esquemas from '../src/lib/esquemas.ts';
import { COLECOES, gruposDe } from '../src/lib/fichas.ts';
import { capituloDoTexto, lerTexto, semMarcas } from '../src/lib/texto.ts';

const { camposComuns, fato, regrasComuns } = esquemas;
const modelos: Record<string, z.ZodType> = {
  'fontes.json': esquemas.fonte,
  'controles.json': esquemas.controle,
  'configuracoes.json': esquemas.configuracao,
  'trajes.json': esquemas.traje,
  'easter-eggs.json': esquemas.easterEgg,
  'capitulos.json': esquemas.capitulo,
  'guias.json': esquemas.guia,
  'checklists.json': esquemas.checklist,
  'duvidas.json': esquemas.pontoAberto,
  ...Object.fromEntries(COLECOES.map((c) => [`${c}.json`, esquemas.ficha])),
};

const pasta = new URL('../src/data/', import.meta.url);
const arquivos = readdirSync(pasta).filter((a) => a.endsWith('.json'));
const item = z.strictObject(camposComuns).superRefine(regrasComuns);
const valido = { id: 'teste', nome: 'Teste', fontes: ['V1', 'V2'], status: 'confirmado', verificadoEm: '2026-12-19' };

// O Astro só avisa quando um id se repete e fica com o último. Aqui isso vira erro.
for (const arquivo of arquivos) {
  test(`${arquivo}: ids sem repetição`, () => {
    const ids = JSON.parse(readFileSync(new URL(arquivo, pasta), 'utf8')).map((i: { id: string }) => i.id);
    const repetidos = ids.filter((id: string, n: number) => ids.indexOf(id) !== n);
    assert.deepEqual(repetidos, []);
  });
}

for (const arquivo of arquivos) {
  test(`${arquivo} segue o modelo`, () => {
    assert.ok(modelos[arquivo], 'Falta o modelo deste arquivo');
    z.array(modelos[arquivo]).parse(JSON.parse(readFileSync(new URL(arquivo, pasta), 'utf8')));
  });
}

// O id da ficha e o do grupo viram âncoras: não podem se repetir na mesma página.
test('fichas em grupos que existem', () => {
  for (const colecao of COLECOES) {
    const grupos = new Set(gruposDe(colecao).map((g) => g.id));
    for (const f of JSON.parse(readFileSync(new URL(`${colecao}.json`, pasta), 'utf8'))) {
      assert.ok(grupos.has(f.grupo), `${colecao}/${f.id}: ${f.grupo}`);
      assert.ok(!grupos.has(f.id), `${colecao}/${f.id}: id igual ao de um grupo`);
    }
  }
});

test('ficha do capítulo 2 em diante não usa o aviso de história', () => {
  const f = { ...valido, grupo: 'teste', capituloMin: 3 };
  assert.ok(esquemas.ficha.safeParse(f).success);
  assert.equal(esquemas.ficha.safeParse({ ...f, spoiler: 'historia' }).success, false);
  assert.ok(esquemas.ficha.safeParse({ ...f, capituloMin: 1, spoiler: 'historia' }).success);
});

// Sem isto, a busca mostraria o título original da fonte em vez do card selado.
test('fontes de easter eggs dizem de qual segredo tratam', () => {
  const ler = (a: string) => JSON.parse(readFileSync(new URL(a, pasta), 'utf8'));
  const ids = new Set(['todos', ...ler('easter-eggs.json').map((e: { id: string }) => e.id)]);
  for (const f of ler('fontes.json') as { id: string; titulo: string; assunto: string; easterEggs?: string[] }[]) {
    if (/easter|furac/i.test(f.titulo + f.assunto)) assert.ok(f.easterEggs, f.id);
    for (const id of f.easterEggs ?? []) assert.ok(ids.has(id), `${f.id}: ${id}`);
  }
});

// Trocar um destes ids apaga o que a pessoa já marcou. Itens novos entram no fim da lista.
test('checklists mantêm os ids da versão 1', () => {
  const listas: { id: string; itens: { id: string }[] }[] = JSON.parse(readFileSync(new URL('checklists.json', pasta), 'utf8'));
  for (const [letra, total] of Object.entries({ a: 7, b: 7, c: 6, d: 6, e: 14, f: 8, g: 21 })) {
    const ids = listas.find((l) => l.id === letra)?.itens.map((i) => i.id) ?? [];
    assert.deepEqual(ids.slice(0, total), Array.from({ length: total }, (_, n) => letra + (n + 1)));
  }
  const todos = listas.flatMap((l) => l.itens.map((i) => i.id));
  assert.equal(new Set(todos).size, todos.length);
});

test('recusa dúvida que não está aberta', () => {
  const frase = { texto: 'Teste', fontes: ['V1'] };
  assert.ok(fato.safeParse({ ...frase, duvida: 'desencalhar' }).success);
  assert.equal(fato.safeParse({ ...frase, duvida: 'botoes-do-carro' }).success, false);
  assert.equal(fato.safeParse({ ...frase, duvida: 'nao-existe' }).success, false);
});

test('item válido passa', () => {
  assert.ok(item.safeParse(valido).success);
});

const invalidos: [string, object][] = [
  ['sem fonte', { fontes: [] }],
  ['fonte não cadastrada', { fontes: ['V1', 'V99'] }],
  ['fonte repetida', { fontes: ['V1', 'V1'] }],
  ['confirmado com uma fonte só', { fontes: ['V1'] }],
  ['revisado sem data', { verificadoEm: undefined }],
  ['campo com nome errado', { capitulo: 2 }],
  ['id com espaço ou acento', { id: 'Polícia 1' }],
  ['botão que não existe no resumo', { resumo: 'Aperte {zz}' }],
];
for (const [nome, troca] of invalidos) {
  test(`recusa item: ${nome}`, () => {
    assert.equal(item.safeParse({ ...valido, ...troca }).success, false);
  });
}

test('só teste no jogo fica sem link', () => {
  const f = { id: 'T1', tipo: 'teste', titulo: 'Teste', assunto: 'Teste' };
  assert.ok(esquemas.fonte.safeParse(f).success);
  assert.equal(esquemas.fonte.safeParse({ ...f, tipo: 'guia' }).success, false);
});

test('recusa frase sem fonte', () => {
  assert.equal(fato.safeParse({ texto: 'Aperte {bola}', fontes: [] }).success, false);
  assert.ok(fato.safeParse({ texto: 'Aperte {bola}', fontes: ['V1'] }).success);
});

test('capítulo não usa aviso de spoiler: o número já esconde', () => {
  const c = { ...valido, numero: 3, missoes: 1, resumo: 'Teste', libera: [{ texto: 'Teste', fontes: ['V1'] }] };
  assert.ok(esquemas.capitulo.safeParse(c).success);
  assert.equal(esquemas.capitulo.safeParse({ ...c, spoiler: 'historia' }).success, false);
});

test('marca de capítulo no texto', () => {
  assert.deepEqual(lerTexto('Depois de {cap3:Nome}'), [{ tipo: 'texto', valor: 'Depois de ' }, { tipo: 'capitulo', cap: 3, valor: 'Nome', neutro: 'uma missão do capítulo 3' }]);
  assert.equal(semMarcas('Depois de {cap2:Nome|algo}', 'neutro'), 'Depois de algo');
  assert.equal(semMarcas('Depois de {cap2:Nome|algo}'), 'Depois de Nome');
  assert.equal(capituloDoTexto('a {cap2:X}', 'b {cap4:Y}'), 4);
  assert.throws(() => lerTexto('{cap9:X}'));
});

test('seção de guia confirmada pede duas fontes', () => {
  const pagina = (fontes: string[]) => ({
    id: 'teste',
    nome: 'Teste',
    descricao: 'Teste',
    abre: [{ texto: 'Teste', fontes: ['V1'] }],
    secoes: [
      {
        id: 'a',
        nome: 'A',
        status: 'confirmado',
        verificadoEm: '2026-12-19',
        blocos: [{ tipo: 'lista', itens: [{ texto: 'Teste', fontes }] }],
      },
    ],
  });
  assert.ok(esquemas.guia.safeParse(pagina(['V1', 'V2'])).success);
  assert.equal(esquemas.guia.safeParse(pagina(['V1'])).success, false);
});
