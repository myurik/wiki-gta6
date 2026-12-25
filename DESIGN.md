---
name: Wiki GTA 6
description: Guia de bolso de GTA 6 em português, com o clima do pôr do sol de Vice City
colors:
  rosa: "#d62a62"
  rosa-noite: "#ff5f8f"
  rosa-texto: "#b81d50"
  rosa-texto-noite: "#ff7aa2"
  rosa-claro: "#ffe6ee"
  rosa-claro-noite: "#3a1a27"
  petroleo: "#0b7f85"
  petroleo-noite: "#38c4c4"
  petroleo-texto: "#086a6f"
  petroleo-texto-noite: "#4ad0d0"
  petroleo-claro: "#dff4f3"
  petroleo-claro-noite: "#123436"
  ambar-texto: "#8a4a00"
  ambar-texto-noite: "#ffc86b"
  ambar-claro: "#ffe9c2"
  ambar-claro-noite: "#3d2a10"
  segredo: "#6b3fd4"
  segredo-noite: "#b79bff"
  segredo-texto: "#5429bd"
  segredo-texto-noite: "#c9b5ff"
  segredo-claro: "#f3eeff"
  segredo-claro-noite: "#221a38"
  fundo: "#fff6ef"
  fundo-noite: "#160f13"
  painel: "#ffffff"
  painel-noite: "#21171c"
  linha: "#f1ddd3"
  linha-noite: "#3a2a31"
  tinta: "#1d1418"
  tinta-noite: "#f7ece6"
  suave: "#6e5a60"
  suave-noite: "#bfa9b0"
typography:
  display:
    fontFamily: "'Archivo Variable', system-ui, sans-serif"
    fontSize: "clamp(34px, 6vw, 54px)"
    fontWeight: 800
    lineHeight: 1.15
  headline:
    fontFamily: "'Archivo Variable', system-ui, sans-serif"
    fontSize: "clamp(30px, 5vw, 42px)"
    fontWeight: 800
    lineHeight: 1.15
  section:
    fontFamily: "'Archivo Variable', system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 800
    lineHeight: 1.15
  subsection:
    fontFamily: "'Archivo Variable', system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 700
    lineHeight: 1.15
  title:
    fontFamily: "'Archivo Variable', system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 700
    lineHeight: 1.25
  lead:
    fontFamily: "'Inter Variable', system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.6
  body:
    fontFamily: "'Inter Variable', system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.6
  control:
    fontFamily: "'Inter Variable', system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: 1.6
  label:
    fontFamily: "'Inter Variable', system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 700
    lineHeight: 1
rounded:
  tecla: "6px"
  menu: "10px"
  campo: "12px"
  ficha: "14px"
  cartao: "16px"
  janela: "20px"
  pilula: "999px"
spacing:
  minimo: "4px"
  curto: "8px"
  medio: "12px"
  interno: "16px"
  bloco: "24px"
  secao: "36px"
components:
  button-primary:
    backgroundColor: "{colors.rosa}"
    textColor: "{colors.painel}"
    typography: "{typography.control}"
    rounded: "{rounded.pilula}"
    padding: "0 20px"
    height: "48px"
  button-secondary:
    backgroundColor: "{colors.rosa-claro}"
    textColor: "{colors.tinta}"
    typography: "{typography.control}"
    rounded: "{rounded.pilula}"
    padding: "0 16px"
    height: "44px"
  link-mapa:
    backgroundColor: "{colors.petroleo-claro}"
    textColor: "{colors.petroleo-texto}"
    rounded: "{rounded.pilula}"
    padding: "4px 14px"
    height: "36px"
  chip-capitulo:
    backgroundColor: "{colors.painel}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.pilula}"
    padding: "0 12px"
    height: "40px"
  etiqueta-confirmado:
    backgroundColor: "{colors.petroleo-claro}"
    textColor: "{colors.petroleo-texto}"
    typography: "{typography.label}"
    rounded: "{rounded.pilula}"
    padding: "4px 8px"
  etiqueta-confirmar:
    backgroundColor: "{colors.ambar-claro}"
    textColor: "{colors.ambar-texto}"
    typography: "{typography.label}"
    rounded: "{rounded.pilula}"
    padding: "4px 8px"
  etiqueta-fonte-web:
    backgroundColor: "{colors.rosa-claro}"
    textColor: "{colors.rosa-texto}"
    typography: "{typography.label}"
    rounded: "{rounded.pilula}"
    padding: "4px 8px"
  tecla:
    backgroundColor: "{colors.petroleo-claro}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.tecla}"
    padding: "1px 7px"
  card:
    backgroundColor: "{colors.painel}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.cartao}"
    padding: "16px"
  ficha:
    backgroundColor: "{colors.painel}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.ficha}"
    padding: "12px 16px"
  segredo:
    backgroundColor: "{colors.segredo-claro}"
    textColor: "{colors.segredo-texto}"
    rounded: "{rounded.cartao}"
    padding: "12px"
  input-busca:
    backgroundColor: "{colors.painel}"
    textColor: "{colors.tinta}"
    typography: "{typography.body}"
    rounded: "{rounded.pilula}"
    height: "46px"
  menu-item:
    textColor: "{colors.tinta}"
    typography: "{typography.control}"
    rounded: "{rounded.menu}"
    padding: "4px 12px"
    height: "44px"
  menu-item-active:
    backgroundColor: "{colors.rosa-claro}"
    textColor: "{colors.rosa-texto}"
  toast:
    backgroundColor: "{colors.tinta}"
    textColor: "{colors.fundo}"
    rounded: "{rounded.ficha}"
    padding: "4px 4px 4px 16px"
---

# Design System: Wiki GTA 6

<!-- Retrato do visual em uso em 24/12/2026. Ele pode ser trocado (ver PRODUCT.md, "Brand Commitments"). Quando o visual novo existir, este arquivo deve ser substituído. -->

## Overview

**Creative North Star: "Guia de bolso ao pôr do sol"**

O site parece um guia pequeno que se abre no meio do jogo: fundo creme, cards brancos de borda fina, frases curtas e uma etiqueta ao lado de cada dica. O clima de Vice City aparece inteiro na capa do início, com sol, prédios e palmeiras. Nas outras páginas, ele fica só nas cores.

O sistema é plano e macio. Os cantos são redondos, as áreas de toque são grandes e quase nada tem sombra. A cor carrega significado: rosa é ação e história, azul-petróleo é lugar e informação confirmada, âmbar é dúvida e roxo é segredo. À noite, a mesma organização passa para um fundo quase preto, puxado para o vinho, com os acentos mais claros.

O peso é parecido em todo lugar, e esse é o limite conhecido do visual atual: no início, os cards das páginas são iguais e nada se destaca.

**Key Characteristics:**
- Modo claro creme e modo escuro vinho, com os mesmos papéis de cor.
- Títulos em Archivo pesada e texto em Inter.
- Cards planos, com borda de 1px e cantos de 14px a 16px.
- Botões, etiquetas e campo de busca em formato de pílula.
- Fonte e situação ao lado da dica, não em nota de rodapé.
- Conteúdo fechado tem aparência própria: contorno tracejado ou botão "Mostrar".

## Colors

Uma base quente e clara, com rosa forte na frente e três cores de apoio que só aparecem quando têm algo a dizer. Cada cor tem um par para o modo escuro, com o final `-noite`. No CSS, os dois ficam na mesma variável, com `light-dark()`.

### Primary
- **Rosa Neon** (#d62a62; noite #ff5f8f): botão principal, contorno de foco, borda ao passar o mouse, marca da aba atual, caixa marcada e borda de spoiler da história.
- **Rosa de Leitura** (#b81d50; noite #ff7aa2): links, item atual do menu, marcadores de lista e o "GTA 6" do logo. É a versão com contraste para texto.
- **Rosa Algodão** (#ffe6ee; noite #3a1a27): botão secundário, etiqueta de fonte da web, cabeçalho de tabela, faixa de escolha do capítulo e trecho achado na busca.

### Secondary
- **Azul-Petróleo da Baía** (#0b7f85; noite #38c4c4): borda do item aberto por link direto e lateral do aviso rápido.
- **Petróleo de Leitura** (#086a6f; noite #4ad0d0): texto de "Confirmado", etiqueta de fonte em vídeo, matéria ou teste e link do mapa.
- **Água Rasa** (#dff4f3; noite #123436): fundo dessas etiquetas, das teclas do controle e do item em destaque.

### Tertiary
- **Âmbar de Dúvida** (#8a4a00 sobre #ffe9c2; noite #ffc86b sobre #3d2a10): só a etiqueta "Confirmar".
- **Roxo de Segredo** (#6b3fd4; noite #b79bff), com **Roxo de Leitura** (#5429bd; noite #c9b5ff) e **Lilás de Selo** (#f3eeff; noite #221a38): só easter eggs, na página e na busca.

### Neutral
- **Creme** (#fff6ef; noite #160f13): fundo da página, do cabeçalho, do menu e das janelas.
- **Papel** (#ffffff; noite #21171c): cards, fichas, tabelas, campos e barra inferior.
- **Fio de Areia** (#f1ddd3; noite #3a2a31): bordas e divisórias. O contraste é baixo (1,23:1 sobre o Creme): serve de acabamento, não de único sinal de que algo é clicável.
- **Tinta** (#1d1418; noite #f7ece6): texto principal. Também é o fundo do aviso rápido.
- **Tinta Suave** (#6e5a60; noite #bfa9b0): descrições, rótulos de grupo e texto de apoio.

O laranja `--laranja` (#e8632a; noite #ff8c52) está declarado em `global.css`, mas nenhuma tela usa. As cores da capa são fixas, dentro da ilustração, e não mudam com o tema.

### Named Rules
**The Cor com Recado Rule.** Âmbar é só dúvida, e roxo é só easter egg. Usar uma dessas cores como enfeite quebra a leitura do site inteiro.

**The Dois Tons Rule.** Texto colorido usa sempre a versão `-texto` da cor. O tom cheio, como o Rosa Neon, nunca vira texto.

## Typography

**Display Font:** Archivo Variable (com system-ui, sans-serif)
**Body Font:** Inter Variable (com system-ui, sans-serif)

Archivo pesada dá presença aos títulos, e Inter segura o texto pequeno e as tabelas. As duas são servidas pelo próprio site. Não há fonte monoespaçada: as teclas do controle usam Inter em negrito.

### Hierarchy
- **Display** (800, `clamp(34px, 6vw, 54px)`, 1.15): só o título sobre a capa do início.
- **Headline** (800, `clamp(30px, 5vw, 42px)`, 1.15): título da página, um por página.
- **Section** (800, 24px, 1.15): seções, com 36px acima e 12px abaixo.
- **Subsection** (700, 19px, 1.15): subseções, com 24px acima e 8px abaixo.
- **Title** (700, 18px, 1.2 a 1.25): nome da ficha e do card.
- **Lead** (400, 17px, 1.6): parágrafo de abertura.
- **Body** (400, 16px, 1.6): texto e listas, com no máximo 70ch por linha. Campos de texto nunca ficam abaixo de 16px, para o iPhone não dar zoom.
- **Control** (600, 15px): menu e botões. Tabelas e descrições usam o mesmo tamanho em peso 400.
- **Label** (700, 12px, 1): etiquetas de fonte e situação. Os rótulos de apoio vão de 13px a 14px, em peso 600 ou 700.

### Named Rules
**The Peso Antes do Tamanho Rule.** Os tamanhos pequenos ficam próximos (12px a 16px). Quem separa título, rótulo e texto é o peso e a cor, em letras normais, sem caixa-alta.

## Layout

A página tem no máximo 1200px, com margem lateral de `max(16px, 3vw)`. A partir de 960px, são duas colunas: menu fixo de 220px à esquerda, 40px de espaço e o conteúdo. Abaixo disso, tudo vira uma coluna, o menu lateral some e entra a barra inferior.

O cabeçalho fica preso no topo, com 61px, e ocupa a largura toda. Por isso, em telas largas, o logo não alinha com a coluna do conteúdo. No celular, a barra inferior tem 56px por atalho e respeita a área segura do aparelho.

- **Mudanças de tela:** 640/641px (tabelas, janelas) e 960px (menu, busca no topo, barra inferior).
- **Grade de cards:** colunas de pelo menos 220px, que se ajustam sozinhas, com 12px entre elas.
- **Ritmo:** 4, 6, 8, 12, 14 e 16px dentro dos componentes; 24px e 36px entre blocos e seções.
- **Tabelas:** até 640px, cada linha vira um bloco, com o nome da coluna em um espaço de 6.5em à esquerda.
- **Largura mínima atendida:** 360px, sem rolagem lateral.

## Elevation & Depth

O sistema é plano. A profundidade vem da diferença entre Creme e Papel e da borda de 1px. Sombra de verdade só existe no que flutua sobre a página.

### Shadow Vocabulary
- **Menu flutuante** (`box-shadow: 0 10px 30px rgb(0 0 0 / 0.2)`): lista de escolha do capítulo.
- **Aviso rápido** (`box-shadow: 0 8px 28px rgb(0 0 0 / 0.35)`): mensagem no rodapé da tela.
- **Anel de destaque** (`box-shadow: 0 0 0 3px` em Água Rasa): ficha aberta por link direto. Em card selado, o anel é roxo. Em item de lista, o anel tem 4px.

As janelas não têm sombra: escurecem o fundo com `rgb(22 10 18 / 0.6)`.

### Named Rules
**The Só Flutua Quem Sai Rule.** Se o elemento faz parte da página, ele não tem sombra. Anel colorido é marcação, não altura.

## Shapes

Cantos bem redondos em tudo, em uma escala de passos curtos:

- **6px:** teclas do controle.
- **10px:** itens de menu.
- **12px:** campo de filtro, caixa de texto e etiquetas pequenas dentro das fichas.
- **14px:** fichas, tabelas, resultados da busca, linha recolhida e aviso rápido.
- **16px:** cards, avisos de spoiler, easter eggs e checklists.
- **20px:** janelas. No celular, só em cima, porque a janela sobe da borda.
- **999px:** botões, etiquetas, campo de busca e escolha do capítulo.

As bordas são de 1px. O contorno tracejado marca conteúdo que ainda não foi aberto: 1px em Tinta Suave na linha recolhida e 2px na cor do assunto nos cards selados. A área de soltar arquivo também é tracejada, com 2px.

Os ícones são SVG de traço, com 2px a 2.4px e pontas redondas.

### Named Rules
**The Tracejado É Fechado Rule.** Na leitura, contorno tracejado quer dizer "tem algo aqui que você ainda não viu". O card de easter egg passa a contorno contínuo quando abre.

## Components

Macios e fáceis de tocar: formas arredondadas, texto em peso 600 e alvo de 44px como referência.

### Buttons
- **Shape:** pílula (999px).
- **Primary:** Rosa Neon com texto branco (quase preto à noite), peso 700, 48px de altura e `0 20px`.
- **Secondary:** Rosa Algodão com texto em Tinta, peso 600, 44px de altura e `0 16px`.
- **Hover / Focus:** o foco é um contorno de 3px em Rosa Neon, a 2px do botão. Os botões não têm estado próprio para o mouse nem para o clique.
- **Disabled:** o "Desmarcar tudo" some quando não há o que desmarcar.
- **Link do mapa:** pílula em Água Rasa com texto Petróleo de Leitura, ícone de pino e sinal de nova aba. Sublinha com o mouse.

### Chips
- **Escolha do capítulo:** Papel com borda, 40px de altura e uma seta. Abre um menu de 230px com opções de 44px, e a atual leva "✓".
- **Atalhos da página:** Papel com borda, 44px, texto em Rosa de Leitura.
- **Etiquetas de fonte:** o código da fonte (V1, W303). Petróleo para vídeo, matéria e teste; rosa para guias da web e informações gerais. Sublinha com o mouse.
- **Etiquetas de situação:** "Confirmado" em petróleo, "Confirmar" em âmbar, "Uma fonte" e "Não revisado" neutras, com borda.

### Cards / Containers
- **Card de página:** Papel, borda de 1px, 16px de canto e 16px de espaço interno. A borda fica rosa com o mouse.
- **Ficha:** 14px de canto e `12px 16px`. Nome e etiquetas na primeira linha, resumo abaixo, depois linhas com rótulo em negrito e passos numerados. Aberta por link, ganha borda petróleo e o anel de destaque.
- **Checklist:** card de 16px com contagem no topo. Cada linha tem 48px, caixa de 22px em rosa e link "Ver". Item marcado fica riscado e em Tinta Suave.

### Inputs / Fields
- **Busca:** pílula de 46px, Papel com borda e lupa em rosa à direita.
- **Filtro de lista:** 48px, canto de 12px, até 420px de largura.
- **Focus:** a busca ganha borda e contorno de 2px em Rosa Neon. Os outros usam o contorno padrão.
- **Error:** texto em Rosa de Leitura, peso 600, abaixo do campo ou no aviso rápido.

### Navigation
- **Menu lateral (PC):** grupos com rótulo de 13px em Tinta Suave e itens de 38px. Mouse e página atual usam Rosa Algodão, e o texto da atual fica em Rosa de Leitura.
- **Barra inferior (celular):** quatro atalhos e o botão "Menu". O atual tem texto rosa e um traço de 3px em cima.
- **Menu do celular:** janela que sobe da borda, com itens de 44px.

### Card selado
O componente mais próprio do site. Fundo Lilás de Selo com listras diagonais bem leves, contorno tracejado roxo de 2px, cadeado em um selo redondo de 40px e botão "Mostrar" em roxo cheio. O nome do easter egg fica visível; o conteúdo, não. Ao abrir, as listras somem, o contorno fica contínuo e o arco do cadeado gira 28° em 0.2s.

Na busca, item de capítulo futuro usa a mesma forma em rosa, com um selo "Cap. N" no lugar do cadeado.

### Avisos de spoiler e linha recolhida
O aviso de spoiler é um card com o tipo de spoiler em 13px, o título e o botão "Mostrar" em Rosa Algodão. O da história tem borda rosa. A linha recolhida, de capítulos futuros, é mais discreta: sem fundo, tracejada, com a contagem e "Mostrar" em texto rosa.

### Aviso rápido
Cores invertidas em relação à página, com faixa lateral de 6px em petróleo (rosa se for erro). Sobe 12px em 0.2s. No celular, fica acima da barra inferior.

### Tecla do controle
Símbolo e nome do botão em uma caixa Água Rasa de 6px, na mesma linha do texto. O nome no Xbox aparece ao parar o mouse em cima.

## Do's and Don'ts

### Do:
- **Do** usar as variáveis de `src/styles/global.css`, que já trocam entre claro e escuro.
- **Do** manter contraste WCAG AA no texto. O `npm run testar` mede isso em 360 e 1280 px, nos dois modos.
- **Do** dar a cada dica a etiqueta de fonte e, se houver dúvida, a etiqueta "Confirmar" em âmbar, na mesma linha.
- **Do** manter 44px de altura nos alvos de toque. Hoje, a escolha do capítulo (40px) e o link do mapa (36px) ficam abaixo.
- **Do** respeitar `prefers-reduced-motion`, que já desliga toda animação e transição.

### Don't:
- **Don't** usar roxo fora de easter eggs, nem âmbar fora de "Confirmar".
- **Don't** pôr sombra em card, ficha ou botão que faz parte da página.
- **Don't** usar `#d62a62` em texto pequeno sobre fundo rosa claro: use `#b81d50`.
- **Don't** levar para o visual novo telas em que tudo tem o mesmo peso, como a grade de cards iguais do início.
- **Don't** levar para o visual novo o arredondado em tudo: cantos de 14px a 20px e pílulas em todos os componentes ao mesmo tempo.
