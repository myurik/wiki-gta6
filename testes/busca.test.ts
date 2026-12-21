// Regras da busca e do código de progresso: npm run validar
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { criarBusca, normalizar } from '../src/lib/busca.ts';
import { lerCodigo, paraCodigo } from '../src/lib/progresso.ts';

const buscar = criarBusca([
  { titulo: 'Polícia', texto: 'Como despistar', onde: 'Página', rota: '/policia/' },
  { titulo: 'Conserto no posto', texto: 'Troque os pneus', onde: 'Veículos', rota: '/veiculos/#a' },
  { titulo: 'Posto de vigia', onde: 'Exploração', rota: '/exploracao/#b' },
]);
const rotas = (consulta: string) => buscar(consulta).map((r) => r.rota);

test('busca ignora acento e maiúscula, e aceita começo de palavra e erro de digitação', () => {
  for (const q of ['policia', 'POLÍCIA', 'polí', 'polícia'.normalize('NFD'), 'pulicia']) assert.equal(rotas(q)[0], '/policia/', q);
});
test('busca põe na frente quem tem todas as palavras e ignora as vazias', () => {
  assert.deepEqual(rotas('conserto no posto'), ['/veiculos/#a', '/exploracao/#b']);
  assert.equal(rotas('posto').length, 2);
  assert.deepEqual(rotas('como de'), []);
});
test('busca junta singular e plural em -ão', () => {
  assert.equal(normalizar('Furacões'), normalizar('furacao'));
});
test('palavra exata vem antes; erro de digitação só entra sem resultado exato', () => {
  const b = criarBusca([
    { titulo: 'Fonte da juventude', texto: 'Aumenta a duração do bônus', onde: 'Easter eggs', rota: '/fonte/' },
    { titulo: 'Furacões', texto: 'Tempestades', onde: 'Easter eggs', rota: '/furacao/' },
    { titulo: 'Furacão grande', onde: 'Mundo', rota: '/mundo/' },
  ]);
  const r = (q: string) => b(q).map((x) => x.rota);
  assert.deepEqual(r('furacao'), ['/furacao/', '/mundo/']);
  assert.deepEqual(r('duracao'), ['/fonte/']);
  assert.ok(r('furacaoo').length > 0, 'sem exato, ainda aceita erro de digitação');
});
test('sem item com todas as palavras, aceita parte delas', () => {
  assert.deepEqual(rotas('pneus xyzxyz'), ['/veiculos/#a']);
});

test('código de progresso vai e volta', () => {
  const codigo = paraCodigo({ a1: true, a2: false, e14: true });
  assert.equal(codigo, 'gta6wiki-ck: a1, e14');
  assert.deepEqual(lerCodigo(codigo), ['a1', 'e14']);
  assert.deepEqual(lerCodigo('\uFEFF Gta6wiki-ck:A1,\n a1,b2 \r\n'), ['a1', 'b2']);
});
test('importa o conteúdo salvo pela versão 1', () => {
  assert.deepEqual(lerCodigo('{"a1":true,"a2":false}'), ['a1']);
});
test('recusa o que não é progresso', () => {
  for (const t of ['', 'oi', 'a1, a2', 'gta6wiki-ck:', 'gta6wiki-ck: a1, <b>', 'gta6wiki-ck: a1 casa', '[]', '{}', 'null', '{"nome":true}', '{"__proto__":true}'])
    assert.equal(lerCodigo(t), null, t);
});

test('nome de easter egg acha o item, mas não volta no resultado', () => {
  const [r] = criarBusca([{ titulo: 'Bônus de vida', onde: 'Easter eggs', rota: '/x/#segredo-1', aviso: 'secundario', chaves: 'Alienígena' }])('alien');
  assert.equal(r?.titulo, 'Bônus de vida');
  assert.equal('chaves' in r!, false);
});
