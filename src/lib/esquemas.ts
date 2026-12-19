// Regras de validação dos arquivos em src/data. Se algo aqui falhar, o build para.
import { z } from 'astro/zod';
import listaFontes from '../data/fontes.json' with { type: 'json' };
import { lerTexto } from './texto.ts';

const codigos = new Set(listaFontes.map((f) => f.id));

const data = z.iso.date();

export const fonte = z.strictObject({
  id: z.string().regex(/^[A-Z]\d+[a-z]?$/),
  tipo: z.enum(['video', 'materia', 'guia', 'geral']),
  titulo: z.string().min(1),
  autor: z.string().optional(),
  data: data.optional(),
  url: z.url({ protocol: /^https$/ }),
  assunto: z.string().min(1),
});

/** Texto curto com {botao} e **negrito**. */
export const texto = z
  .string()
  .min(1)
  .superRefine((valor, ctx) => {
    try {
      lerTexto(valor);
    } catch (e) {
      ctx.addIssue({ code: 'custom', message: (e as Error).message });
    }
  });

/** Códigos de fonte: pelo menos um, sem repetir, e todos cadastrados em fontes.json. */
export const fontes = z
  .array(z.string().refine((c) => codigos.has(c), { error: (i) => `Fonte não cadastrada: ${i.input}` }))
  .min(1, 'Toda informação precisa de pelo menos uma fonte')
  .refine((l) => new Set(l).size === l.length, 'Fonte repetida');

/** Uma frase, um passo ou uma observação com as próprias fontes. */
export const fato = z.strictObject({
  texto,
  fontes,
  confirmar: z.boolean().default(false),
});

/** Campos comuns. Uso: z.strictObject({ ...camposComuns, outros }).superRefine(regrasComuns) */
export const camposComuns = {
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use letras minúsculas, números e hífen'),
  nome: z.string().min(1),
  resumo: texto.optional(),
  capituloMin: z.int().min(1).max(5).optional(),
  regiao: z.string().optional(),
  spoiler: z.enum(['nenhum', 'secundario', 'historia']).default('nenhum'),
  fontes,
  status: z.enum(['confirmado', 'uma-fonte', 'confirmar', 'nao-revisado']),
  verificadoEm: data.optional(),
};

export function regrasComuns(
  item: { status: string; fontes: string[]; verificadoEm?: string | undefined },
  ctx: z.RefinementCtx,
) {
  if (item.status === 'confirmado' && item.fontes.length < 2) {
    ctx.addIssue({ code: 'custom', path: ['status'], message: '"confirmado" pede duas fontes ou mais' });
  }
  if (item.status !== 'nao-revisado' && !item.verificadoEm) {
    ctx.addIssue({ code: 'custom', path: ['verificadoEm'], message: 'Item revisado precisa da data da checagem' });
  }
}
