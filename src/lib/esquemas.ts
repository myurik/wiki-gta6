// Regras de validação dos arquivos em src/data. Se algo aqui falhar, o build para.
import { z } from 'astro/zod';
import listaDuvidas from '../data/duvidas.json' with { type: 'json' };
import listaFontes from '../data/fontes.json' with { type: 'json' };
import { lerTexto } from './texto.ts';

const codigos = new Set(listaFontes.map((f) => f.id));
const duvidasAbertas = new Set(listaDuvidas.filter((d) => !d.resolvida).map((d) => d.id));

const data = z.iso.date();

export const fonte = z
  .strictObject({
  id: z.string().regex(/^[A-Z]\d+[a-z]?$/),
  /** "teste" é o que o usuário conferiu no próprio jogo: a única fonte sem link. */
  tipo: z.enum(['video', 'materia', 'guia', 'geral', 'teste']),
  titulo: z.string().min(1),
  autor: z.string().optional(),
  data: data.optional(),
  url: z.url({ protocol: /^https$/ }).optional(),
  assunto: z.string().min(1),
  /**
   * Só para vídeos e guias de easter eggs: ids dos segredos de que tratam, ou "todos".
   * Na busca, a fonte leva ao card do segredo, sem mostrar o título original.
   */
  easterEggs: z.array(z.string().min(1)).min(1).optional(),
  /** O título, o assunto ou o endereço citam algo deste capítulo (6 = fim do jogo): ficam neutros para quem ainda não chegou. */
  capituloMin: z.int().min(2).max(6).optional(),
  })
  .refine((f) => (f.tipo === 'teste') === !f.url, { path: ['url'], error: 'Só fonte do tipo "teste" fica sem link' });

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

/** Id de um ponto ainda aberto em duvidas.json. Mostra a etiqueta "Confirmar" com link para ele. */
const duvida = z
  .string()
  .refine((d) => duvidasAbertas.has(d), { error: (i) => `Dúvida não cadastrada ou já resolvida: ${i.input}` })
  .optional();

/** Uma frase, um passo ou uma observação com as próprias fontes. */
export const fato = z.strictObject({
  texto,
  fontes,
  duvida,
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

const comSpoiler = z.enum(['secundario', 'historia']);

export const controle = z
  .strictObject({
    ...camposComuns,
    grupo: z.enum(['a-pe', 'combate', 'veiculo', 'barcos-e-avioes']),
    comando: texto,
    /** Só quando o botão muda no esquema Clássico. */
    classico: texto.optional(),
    duvida,
  })
  .superRefine(regrasComuns);

/** O motivo da recomendação vai em "resumo". */
export const configuracao = z
  .strictObject({ ...camposComuns, resumo: texto, recomendado: z.string().min(1) })
  .superRefine(regrasComuns);

export const traje = z
  .strictObject({
    ...camposComuns,
    duvida,
    pecas: z
      .array(
        z.strictObject({
          peca: z.string().min(1),
          onde: texto,
          escolha: texto,
          /** Detalhe que entrega a história: fica atrás do botão de spoiler. */
          historia: texto.optional(),
        }),
      )
      .min(1),
  })
  .superRefine(regrasComuns);

export const easterEgg = z
  .strictObject({
    ...camposComuns,
    spoiler: comSpoiler,
    categoria: z.enum(['melhoria', 'furacao', 'recompensa', 'terror', 'referencia', 'sem-passos']),
    /** Título que aparece com o spoiler fechado. Não pode entregar o segredo. */
    pista: z.string().min(1).optional(),
    /** Etiquetas curtas: onde, quando e com quem. */
    detalhes: z.array(z.string().min(1)).default([]),
    recompensa: texto.optional(),
    partes: z
      .array(z.strictObject({ titulo: z.string().min(1).optional(), intro: fato.optional(), passos: z.array(fato).min(1) }))
      .default([]),
    notas: z.array(fato).default([]),
    duvida,
    /** Não é um lugar do mapa (rádio, celular, acontece em qualquer lugar): fica sem o link do mapa. */
    semLugar: z.literal(true).optional(),
  })
  .superRefine(regrasComuns)
  .superRefine((item, ctx) => {
    if ((item.categoria === 'melhoria' || item.categoria === 'furacao') && !item.pista) {
      ctx.addIssue({ code: 'custom', path: ['pista'], message: 'Esta categoria precisa de um título sem spoiler' });
    }
  });

/** Os ids são as chaves salvas no navegador (gta6wiki-ck): nunca mudar nem reaproveitar. */
export const checklist = z.strictObject({
  id: z.string().regex(/^[a-z]$/),
  nome: z.string().min(1),
  spoiler: comSpoiler.optional(),
  /** Lista de uso repetido, como a rotina do dia: tem só o contador dela, sem entrar no progresso geral. */
  repete: z.literal(true).optional(),
  /** Fica recolhida para quem ainda não chegou a este capítulo. O nome da lista aparece: não pode entregar nada. */
  capituloMin: z.number().int().min(2).max(6).optional(),
  itens: z
    .array(
      z.strictObject({
        id: z.string().regex(/^[a-z]\d+$/),
        texto,
        /** Página com os detalhes e as fontes. O link só aparece quando a página existe. */
        ver: z.string().regex(/^\/[a-z0-9/-]+\/(#[a-z0-9-]+)?$/),
      }),
    )
    .min(1),
});

/** O que cada fonte diz vai em "resumo". */
export const pontoAberto = z
  .strictObject({ ...camposComuns, resumo: texto, situacao: texto, resolvida: z.boolean(), /** O que já foi pesquisado sem resolver. */ tentativa: texto.optional() })
  .superRefine(regrasComuns);

const ver = z
  // O link já começa com "Ver:". O título diz para onde ele leva.
  .strictObject({ titulo: z.string().min(1).refine((t) => t !== 'Ver', 'Diga para onde o link leva'), rota: z.string().regex(/^\/[a-z0-9/-]+\/(#[a-z0-9-]+)?$/) })
  .optional();

/** Fato com link opcional para outra parte do site. */
const itemGuia = fato.extend({ ver });
const cartao = itemGuia.extend({ titulo: z.string().min(1) });

/**
 * Põe o bloco inteiro atrás do botão de spoiler. O título não pode entregar nada.
 * Com "capitulo" (6 = fim do jogo), o bloco aparece aberto para quem já chegou lá e recolhido para os outros.
 */
const aviso = z.strictObject({ nivel: comSpoiler, titulo: z.string().min(1), capitulo: z.int().min(2).max(6).optional() }).optional();

const bloco = z.discriminatedUnion('tipo', [
  z.strictObject({ tipo: z.literal('lista'), aviso, itens: z.array(itemGuia).min(1) }),
  z.strictObject({ tipo: z.literal('passos'), aviso, itens: z.array(itemGuia).min(1) }),
  z.strictObject({ tipo: z.literal('cartoes'), aviso, itens: z.array(cartao).min(1) }),
  /** Cartões com o desenho do círculo do minimapa. */
  z.strictObject({
    tipo: z.literal('sinais'),
    aviso,
    itens: z.array(cartao.extend({ sinal: z.enum(['branco', 'preto', 'cinza']) })).min(1),
  }),
  z.strictObject({
    tipo: z.literal('tabela'),
    aviso,
    colunas: z.tuple([z.string().min(1), z.string().min(1)]),
    linhas: z.array(z.strictObject({ celulas: z.tuple([texto, texto]), fontes, duvida, ver })).min(1),
  }),
]);
export type Bloco = z.infer<typeof bloco>;

const secao = z
  .strictObject({
    id: camposComuns.id,
    nome: camposComuns.nome,
    status: camposComuns.status,
    verificadoEm: camposComuns.verificadoEm,
    /** A seção lista lugares do mapa: ganha o link do mapa abaixo do título. */
    mapa: z.literal(true).optional(),
    blocos: z.array(bloco).min(1),
  })
  .superRefine((s, ctx) => {
    const usadas = s.blocos.flatMap((b): { fontes: string[] }[] => (b.tipo === 'tabela' ? b.linhas : b.itens)).flatMap((i) => i.fontes);
    regrasComuns({ ...s, fontes: [...new Set(usadas)] }, ctx);
  });

/** Página de guia: abertura e seções. Cada seção tem a própria situação e vira uma âncora (#id). */
export const guia = z.strictObject({
  id: camposComuns.id,
  nome: z.string().min(1),
  descricao: z.string().min(1),
  abre: z.array(itemGuia).min(1),
  secoes: z
    .array(secao)
    .min(1)
    .refine((l) => new Set(l.map((s) => s.id)).size === l.length, 'Seção com id repetido'),
});

/** "resumo" diz onde o capítulo se passa. Do 2 em diante, só aparece para quem já chegou ao capítulo. */
export const capitulo = z
  .strictObject({
    ...camposComuns,
    numero: z.int().min(1).max(5),
    missoes: z.int().min(1),
    resumo: texto,
    duvida,
    libera: z.array(itemGuia).min(1),
    /** Detalhe que entrega o que vem depois: fica atrás do botão de spoiler. */
    historia: z.array(itemGuia).default([]),
  })
  .superRefine(regrasComuns)
  .superRefine((c, ctx) => {
    if (c.spoiler !== 'nenhum') ctx.addIssue({ code: 'custom', path: ['spoiler'], message: 'O número do capítulo já esconde o que vem depois: tire "spoiler"' });
  });

/**
 * Modelo único das listas (missões, colecionáveis, troféus, armas, veículos, lojas, cheats e códigos).
 * "grupo" precisa existir em src/lib/fichas.ts. Com spoiler, a ficha vai para dentro do aviso do grupo.
 * Com "capituloMin" 2 ou mais, só aparece aberta para quem já chegou ao capítulo. Para os outros, entra na linha recolhida do grupo.
 */
export const ficha = z
  .strictObject({
    ...camposComuns,
    grupo: camposComuns.id,
    /** Etiquetas curtas: quanto vale, quem joga, quando. */
    detalhes: z.array(z.string().min(1)).default([]),
    /** Linhas com rótulo: "Onde: ...", "Libera: ...". */
    linhas: z.array(itemGuia.extend({ rotulo: z.string().min(1) })).default([]),
    passos: z.array(fato).default([]),
    duvida,
    ver,
    /** Num grupo de lugares (comLugar em src/lib/fichas.ts), a ficha que não é um lugar: resultado, mensagem, ligação. */
    semLugar: z.literal(true).optional(),
  })
  .superRefine(regrasComuns)
  .superRefine((f, ctx) => {
    if ((f.capituloMin ?? 1) >= 2 && f.spoiler === 'historia') {
      ctx.addIssue({ code: 'custom', path: ['spoiler'], message: 'Do capítulo 2 em diante, o capítulo já esconde a ficha: tire "historia"' });
    }
    if (!f.resumo && (f.duvida || f.ver)) {
      ctx.addIssue({ code: 'custom', path: ['resumo'], message: '"duvida" e "ver" aparecem junto do resumo' });
    }
  });
export type Ficha = z.infer<typeof ficha>;
