# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Principal:** brasileiros que jogam GTA 6 e querem ajuda em português, cada um em um ponto diferente da história.
- **Também principal:** quem busca os 100% e precisa de listas completas, checklists, colecionáveis e troféus.
- **Quando usam:** a qualquer hora, jogando ou não. No meio do jogo, querem achar uma resposta no celular ou no PC sem perder tempo. Fora dele, querem ler com calma, planejar e acompanhar o progresso.
- **No futuro:** quem lê em inglês. Hoje o site existe só em português do Brasil.

## Product Purpose

Ajudar o máximo possível de pessoas que jogam GTA 6. O site reúne dicas, listas e passo a passo espalhados em vídeos e guias, reescritos com palavras próprias, checados e ligados à fonte.

Dá certo quando a pessoa:

- encontra o que procura, seja uma resposta curta ou a informação completa;
- confia no que leu;
- não leva spoiler;
- acha a visita agradável e recompensadora, e volta para marcar o que já fez.

## Positioning

A wiki de GTA 6 em português que junta três coisas:

1. **Sem spoiler, por capítulo.** A pessoa diz em que capítulo está, e o site recolhe o que vem depois, inclusive na busca.
2. **Informação checada.** Cada dica mostra de onde veio e a situação dela: confirmada, uma fonte ou a confirmar.
3. **Resposta rápida, sem ser rasa.** A busca leva direto ao item, e o conteúdo completo está ali para quem quer mais. Rapidez nunca é motivo para cortar informação.

## Operating Context

- **Durante o jogo:** celular na mão ou PC ao lado, atenção dividida com a tela do jogo e consultas curtas, geralmente pela busca.
- **Fora do jogo:** leitura mais longa, comparação de listas e planejamento dos 100%.
- **Mapa:** as fichas de lugares levam ao Map Genie, em nova aba. Um mapa próprio está planejado, a partir de capturas do autor.
- **Dúvidas:** onde as fontes discordam, a página "Pontos a confirmar" diz o que cada uma afirma. Parte é resolvida com testes do autor no jogo.
- **Publicação:** site estático no GitHub Pages, em subpasta (`/wiki-gta6/`). Todo push na `main` testa e publica.

## Capabilities and Constraints

**O que já existe**

- Páginas de guia, listas com filtro, busca sem acento, checklists salvos no aparelho com exportar e importar, escolha de capítulo e modos claro, escuro e automático.
- Astro com conteúdo em JSON validado no build. Sem servidor, sem conta e sem login.

**O que precisa continuar valendo**

- Funcionar bem com 360 px de largura.
- Preservar o que a pessoa já salvou no navegador: chaves `gta6wiki-ck`, `gta6wiki-capitulo` e `gta6wiki-tema`, e os ids dos checklists.
- Conteúdo de capítulo seguinte só aparece quando a pessoa pede. Títulos, endereços e descrições das páginas nunca citam nada além do capítulo 1.
- Easter eggs mostram o nome, mas o segredo fica fechado até a pessoa tocar em "Mostrar".
- Toda dica leva etiqueta de fonte e situação. Informação nova precisa de pelo menos uma fonte linkada, de preferência duas.
- Nada de texto copiado, imagens de terceiros ou capturas de outros sites. Ícones e ilustrações próprios são permitidos.
- Botões no padrão PlayStation, esquema Padrão, com o Xbox quando ajudar e a diferença do Clássico na mesma linha.
- Links internos funcionam em subpasta.

**Em aberto**

- Inglês: é um desejo confirmado, sem data nem forma definida (endereços, tradução dos dados, nomes de botões).
- Google: o site está com `noindex` por enquanto. Falta decidir quando liberar.
- Mapa próprio: depende das capturas do jogo.
- Página "Primeiras horas": planejada, ainda não escrita.

## Brand Commitments

- **Nome:** Wiki GTA 6.
- **Voz:** português do Brasil, frases curtas e diretas.
- **O que a experiência deve passar:** credibilidade, com uma visita agradável e recompensadora.
- **Site de fã:** sem ligação com a Rockstar Games. O aviso no rodapé continua.
- **Identidade visual:** o visual aprovado é o da prévia de 25/12/2026, com o tema "pôr do sol de Vice City" e as fontes Archivo e Inter. O plano e os ajustes estão na seção "Visual novo" do `PROGRESSO.md`. Os modos claro e escuro continuam.

## Evidence on Hand

- Conteúdo real em `src/data/`: missões, missões secundárias, colecionáveis, troféus, armas, veículos, lojas, cheats, códigos, atividades, controles, easter eggs e guias.
- 412 fontes em `src/data/fontes.json` (24/12/2026), exibidas na página Fontes.
- 50 dúvidas registradas em `src/data/duvidas.json` (24/12/2026): 20 resolvidas e 30 abertas, visíveis para quem lê.
- Testes do autor no jogo, registrados como fonte do tipo `teste`.
- `public/icone.svg` como ícone do site.

**Não existe, e não pode ser inventado:** depoimentos, número de usuários, menções na imprensa, parceria com a Rockstar e imagens do jogo com direito de uso.

## Product Principles

1. **Proteger a surpresa.** Na dúvida, o conteúdo fica fechado e a pessoa decide abrir.
2. **Mostrar de onde veio.** A incerteza aparece na página, em vez de ser escondida.
3. **Rápido primeiro, completo logo em seguida.** A resposta vem na frente, e o detalhe está à mão para quem quer.
4. **Progresso é da pessoa.** O que ela marcou nunca se perde em uma mudança do site.
5. **Recompensar a visita.** Consultar, descobrir e completar devem dar satisfação, sem atrapalhar quem só quer a resposta.

## Accessibility & Inclusion

- O teste de navegador do projeto cobra contraste mínimo WCAG AA nos modos claro e escuro, em 360 e 1280 px. Manter.
- O site já tem link para pular ao conteúdo, foco visível e respeito a "reduzir movimento". Manter.
- Um nível formal de acessibilidade para o site todo ainda não foi definido.
