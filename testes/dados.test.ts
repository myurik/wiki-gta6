// Confere os dados antes do build: npm run validar
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { z } from 'astro/zod';
import { camposComuns, fato, fonte, regrasComuns } from '../src/lib/esquemas.ts';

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

test('fontes.json segue o modelo', () => {
  z.array(fonte).parse(JSON.parse(readFileSync(new URL('fontes.json', pasta), 'utf8')));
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

test('recusa frase sem fonte', () => {
  assert.equal(fato.safeParse({ texto: 'Aperte {bola}', fontes: [] }).success, false);
  assert.ok(fato.safeParse({ texto: 'Aperte {bola}', fontes: ['V1'] }).success);
});
