---
name: Wiki GTA 6
description: Guia de bolso de GTA 6 em português, com o pôr do sol de Vice City no topo de cada página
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
  painel-solto: "#ffffff"
  painel-solto-noite: "#33252c"
  linha: "#f1ddd3"
  linha-noite: "#3a2a31"
  tinta: "#1d1418"
  tinta-noite: "#f7ece6"
  suave: "#6e5a60"
  suave-noite: "#bfa9b0"
  laranja: "#e8632a"
  laranja-noite: "#ff8c52"
  ambar: "#ffc86b"
  faixa-alto: "#46164f"
  faixa-baixo: "#1c0a24"
  sobre-capa: "#fff7f2"
  capa-sombra: "#180720"
  vidro: "#1e0926"
  vidro-risca: "#ffece2"
  dourado-capa: "#ffd894"
typography:
  display:
    fontFamily: "'Archivo Variable', system-ui, sans-serif"
    fontSize: "84px"
    fontWeight: 800
    lineHeight: 1
  headline:
    fontFamily: "'Archivo Variable', system-ui, sans-serif"
    fontSize: "40px"
    fontWeight: 800
    lineHeight: 1.15
  display-celular:
    fontFamily: "'Archivo Variable', system-ui, sans-serif"
    fontSize: "40px"
    fontWeight: 800
    lineHeight: 1.15
  numero-capa:
    fontFamily: "'Archivo Variable', system-ui, sans-serif"
    fontSize: "34px"
    fontWeight: 800
    lineHeight: 1.2
  headline-celular:
    fontFamily: "'Archivo Variable', system-ui, sans-serif"
    fontSize: "27px"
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
    fontSize: "16px"
    fontWeight: 700
    lineHeight: 1.25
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
  support:
    fontFamily: "'Inter Variable', system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "'Inter Variable', system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 700
    lineHeight: 1
rounded:
  pequeno: "8px"
  card: "14px"
  pilula: "999px"
spacing:
  minimo: "4px"
  curto: "8px"
  medio: "12px"
  interno: "16px"
  bloco: "24px"
  secao: "32px"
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
    padding: "4px 16px"
    height: "44px"
  chip-capitulo:
    backgroundColor: "{colors.painel}"
    textColor: "{colors.tinta}"
    typography: "{typography.control}"
    rounded: "{rounded.pilula}"
    padding: "0 16px"
    height: "44px"
  botao-fontes:
    textColor: "{colors.suave}"
    rounded: "{rounded.pequeno}"
  botao-fontes-ficha:
    textColor: "{colors.petroleo-texto}"
    rounded: "{rounded.pilula}"
    padding: "2px 9px"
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
  tecla:
    backgroundColor: "{colors.petroleo-claro}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.pequeno}"
    padding: "1px 7px"
  destaque:
    backgroundColor: "{colors.laranja}"
    textColor: "{colors.tinta}"
    typography: "{typography.section}"
    rounded: "{rounded.card}"
    padding: "18px 18px 0"
  ficha:
    backgroundColor: "{colors.painel}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.card}"
    padding: "8px 12px"
  segredo:
    backgroundColor: "{colors.segredo-claro}"
    textColor: "{colors.segredo-texto}"
    rounded: "{rounded.card}"
    padding: "12px"
  input-busca:
    backgroundColor: "{colors.painel}"
    textColor: "{colors.tinta}"
    typography: "{typography.body}"
    rounded: "{rounded.pilula}"
    height: "46px"
  vidro:
    backgroundColor: "{colors.vidro}"
    textColor: "{colors.sobre-capa}"
    rounded: "{rounded.card}"
  menu-item:
    textColor: "{colors.tinta}"
    typography: "{typography.control}"
    rounded: "{rounded.pequeno}"
    padding: "4px 12px"
    height: "44px"
  menu-item-active:
    backgroundColor: "{colors.rosa-claro}"
    textColor: "{colors.rosa-texto}"
  barra-inferior:
    backgroundColor: "{colors.painel-solto}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.pilula}"
    padding: "4px"
    height: "58px"
  barra-inferior-active:
    backgroundColor: "{colors.rosa-claro}"
    textColor: "{colors.rosa-texto}"
    rounded: "{rounded.pilula}"
    height: "48px"
  progresso:
    backgroundColor: "{colors.petroleo}"
    rounded: "{rounded.pilula}"
    height: "12px"
  toast:
    backgroundColor: "{colors.tinta}"
    textColor: "{colors.fundo}"
    rounded: "{rounded.card}"
    padding: "4px 4px 4px 16px"
---

# Design System: Wiki GTA 6

<!-- Retrato do visual novo, com a capa de imagem e vidro (branch capa-vidro) e a faixa com imagem (branch faixa-nova), em 25/12/2026. Valores em src/styles/global.css; os da capa ficam em Capa.astro, os da faixa, em Faixa.astro, e os do cabeçalho da home, em Base.astro. -->

## Overview

**Creative North Star: "Guia de bolso ao pôr do sol"**

O site parece um guia pequeno que se abre no meio do jogo: fundo creme, frases curtas e a fonte a um toque de cada dica. O pôr do sol de Vice City abre todas as páginas. No início, ele é a capa: uma imagem larga, com o título e peças de vidro por cima. Nas outras, a mesma cena vira uma faixa baixa, sem vidro, com o nome da página à esquerda.

O peso é desigual de propósito. A home tem quatro destaques em cor cheia, para o que se procura jogando, e depois grupos compactos, em linhas. Dentro das páginas, a cor cheia some e quem manda é o texto. Fontes e etiquetas ficam discretas e só crescem quando a pessoa toca.

O sistema é plano e fácil de tocar. A exceção é o vidro, que só existe sobre a imagem da capa e no cabeçalho da home antes de rolar. Rosa é ação e história, azul-petróleo é lugar e informação confirmada, âmbar é dúvida e roxo é segredo. À noite, a mesma organização passa para um fundo quase preto, puxado para o vinho, com os acentos mais claros.

**Key Characteristics:**
- Pôr do sol no topo de todas as páginas: capa no início, faixa baixa da mesma cena nas outras.
- Vidro só sobre a imagem da capa e no cabeçalho da home antes de rolar. No resto, tudo liso.
- Modo claro creme e modo escuro vinho, com os mesmos papéis de cor.
- Títulos em Archivo pesada e texto em Inter, em cinco tamanhos fixos.
- Três cantos: 8px no que é pequeno, 14px em cards e pílula só em botões e etiquetas.
- "N fontes" em texto discreto; o painel mostra título e link de cada uma.
- Conteúdo fechado tem aparência própria: contorno tracejado ou botão "Mostrar".
- Todo botão reage ao mouse e ao toque, em 140ms.

## Colors

Uma base quente e clara, com rosa forte na frente. As cores de apoio aparecem quando têm algo a dizer, ou em cor cheia na home. Cada cor da interface tem um par para o modo escuro, com o final `-noite`. No CSS, os dois ficam na mesma variável, com `light-dark()`.

### Primary
- **Rosa Neon** (#d62a62; noite #ff5f8f): botão principal, contorno de foco, capítulo atual, caixa marcada, aba atual e borda de spoiler da história.
- **Rosa de Leitura** (#b81d50; noite #ff7aa2): links, item atual do menu, marcadores de lista, "Mostrar" da linha recolhida e o "GTA 6" do logo.
- **Rosa Algodão** (#ffe6ee; noite #3a1a27): botão secundário, cabeçalho de tabela, item atual do menu e reação ao mouse em quase tudo que é tocável.

### Secondary
- **Azul-Petróleo da Baía** (#0b7f85; noite #38c4c4): barra do progresso geral, borda do item aberto por link direto e lateral do aviso rápido.
- **Petróleo de Leitura** (#086a6f; noite #4ad0d0): texto de "Confirmado", "N fontes" dentro das fichas e link do mapa.
- **Água Rasa** (#dff4f3; noite #123436): fundo dessas etiquetas, das teclas do controle, das setas dos cheats e do item em destaque.

### Tertiary
- **Âmbar de Dúvida** (#8a4a00 sobre #ffe9c2; noite #ffc86b sobre #3d2a10): só a etiqueta "Confirmar".
- **Roxo de Segredo** (#6b3fd4; noite #b79bff), com **Roxo de Leitura** (#5429bd; noite #c9b5ff) e **Lilás de Selo** (#f3eeff; noite #221a38): só easter eggs, na página e na busca.
- **Cores cheias da home:** Rosa Neon, Azul-Petróleo da Baía, **Laranja de Vice** (#e8632a) e **Âmbar de Néon** (#ffc86b), iguais no claro e no escuro. Texto branco nas duas primeiras e quase preto (#1d1418) nas outras. Ficam nas classes `.cheio-*`, que já trazem a cor certa do texto e do desenho.

### Neutral
- **Creme** (#fff6ef; noite #160f13): fundo da página, do cabeçalho e das janelas.
- **Papel** (#ffffff; noite #21171c): fichas, tabelas, campos e painel de fontes.
- **Papel Solto** (`--painel-solto`, #ffffff; noite #33252c): só a barra inferior. À noite, fica um tom acima do Papel, para a barra aparecer sem contorno.
- **Fio de Areia** (#f1ddd3; noite #3a2a31): divisórias e borda do que não se toca.
- **Tinta** (#1d1418; noite #f7ece6): texto principal e fundo do aviso rápido.
- **Tinta Suave** (#6e5a60; noite #bfa9b0): descrições, rótulos e "N fontes" nas listas. Misturada a 70% com o Creme (`--borda`), é o contorno do que se toca.

### Capa e faixa
As cores são fixas e não mudam com o tema.

- **Faixa:** a imagem traz as cores, e o texto é #fff7f2. À esquerda, ela some em um fundo de vinho, de #46164f a #1c0a24. Atrás do título, a Sombra da Capa a 78%, borrada, sem borda visível.
- **Capa:** a imagem traz as cores, e o texto é #fff7f2. **Sombra da Capa** (#180720, de 50% a 82%) escurece o alto, a água e o lugar do texto, em degradê ou borrada, sem borda visível.
- **Vidro** (#1e0926): 50% no cabeçalho, 66% na busca e na linha do tempo e 74% no cartão do progresso, com contorno em #ffece2 a 22%.
- **Dourado:** Âmbar de Néon (#ffc86b) no "GTA 6" do logo e na barra do progresso, e #ffd894 no capítulo do cartão. Só sobre a capa.
- **Dentro da capa:** a linha do tempo e o foco usam os tons da noite nos dois temas.

### Named Rules
**The Cor com Recado Rule.** Roxo é só easter egg. Âmbar é só "Confirmar" dentro das páginas; na home, pode ser cor cheia ou o dourado da capa. Fora disso, usar uma dessas cores como enfeite quebra a leitura do site inteiro.

**The Quatro Cheias Rule.** Cor cheia só na home, e só rosa, petróleo, laranja e âmbar, alternadas. Grupo novo repete uma das quatro: não ganha cor própria.

**The Dois Tons Rule.** Texto colorido usa sempre a versão `-texto` da cor. O tom cheio, como o Rosa Neon, nunca vira texto.

## Typography

**Display Font:** Archivo Variable (com system-ui, sans-serif)
**Body Font:** Inter Variable (com system-ui, sans-serif)

Archivo pesada dá presença aos títulos, e Inter segura o texto pequeno e as tabelas. As duas são servidas pelo próprio site. Não há fonte monoespaçada: as teclas do controle usam Inter em peso 600.

### Hierarchy
- **Display** (800, 84px com entrelinha 1 no PC e 40px com 1.15 até 959px): só o título da capa.
- **Número da capa** (800, 34px, 1.2): só o "0 de 50" do cartão do progresso.
- **Headline** (800, 40px no PC e 27px no celular, 1.15): título da página, na faixa do pôr do sol.
- **Section** (800, 24px, 1.15): seções, com 32px acima e 12px abaixo. Também o nome dos destaques no PC e o número do progresso geral.
- **Subsection** (700, 19px, 1.15): subseções, grupos da home e nome da ficha no PC.
- **Title** (700, 16px, 1.25): nome da ficha no celular.
- **Body** (400, 16px, 1.6): texto e listas, com no máximo 70ch por linha. Campos de texto nunca ficam abaixo de 16px, para o iPhone não dar zoom.
- **Control** (600, 15px): menu, botões e atalhos.
- **Support** (400, 15px, 1.5): tabelas, linhas das fichas e descrições.
- **Label** (700, 13px, 1): etiquetas de situação. Rótulos e textos de apoio usam 13px em peso 400 a 700.

### Named Rules
**The Cinco Tamanhos Rule.** O texto usa só 13, 15, 16, 19 e 24px (`--texto-1` a `--texto-5`). Só ficam fora da escala os títulos da capa e da faixa e o número do cartão da capa. Se faltar destaque, mude o peso ou a cor, não o tamanho.

## Layout

A coluna tem no máximo 1200px, com margem de `max(16px, 3vw)` até 959px e de 40px a partir de 960px. Cabeçalho, capa, conteúdo e rodapé começam na mesma linha (`--lado`). Nas páginas internas, a partir de 960px, são duas colunas: menu fixo de 220px, 40px de espaço e o conteúdo, com o título da faixa alinhado a ele. A home não tem menu lateral.

O cabeçalho fica preso no topo, com 61px. Na home, a capa começa atrás dele. Até 959px, a barra inferior é uma pílula de 58px, solta: 12px dos lados e 10px embaixo, mais a área segura do aparelho. O espaço que ela ocupa está em `--barra` (`global.css`), e dele saem a rolagem até o foco do teclado, o lugar do aviso rápido e a folga do rodapé. A rolagem até um item também desconta o cabeçalho.

- **Mudanças de tela:** 450px (sombra da capa mais larga), 640/641px (tabelas e janelas), 720px (destaques em quatro colunas, imagem larga da capa), 960px (menu lateral, busca no topo, cartão do progresso na capa, fichas em duas colunas), 1174px (a imagem da capa passa a ocupar a largura toda), 1200px (desenho do destaque ao lado do texto), 1480px e 2000px (a imagem da capa sobe, para o sol ficar acima do cartão). A partir de 1480px, janela com até 785px de altura tem enquadramento próprio.
- **Fichas:** uma coluna no celular e duas no PC, com 12px entre elas. As longas usam a linha inteira.
- **Home:** quatro destaques e oito grupos, em uma, duas ou quatro colunas.
- **Tabelas:** até 640px, cada linha vira um bloco, com o nome da coluna em 6.5em à esquerda.
- **Ordem no topo da página:** abertura, filtro e "Nesta página", conteúdo.
- **Largura mínima atendida:** 320px, sem rolagem lateral.

## Elevation & Depth

O sistema é plano. A profundidade vem da diferença entre Creme e Papel e da borda de 1px. Sombra de verdade só existe no que flutua sobre a página, como menus, painéis, avisos e a barra inferior. O que flutua se separa do fundo pela cor e pela sombra, e a barra inferior não tem contorno. Vidro, só sobre a imagem da capa.

### Shadow Vocabulary
- **Menu flutuante** (`box-shadow: 0 10px 30px rgb(0 0 0 / 0.2)`): escolha do capítulo e barra inferior do celular. Em "Nesta página" e no painel de fontes, a mesma sombra a 0.28.
- **Aviso rápido** (`box-shadow: 0 8px 28px rgb(0 0 0 / 0.35)`): mensagem no rodapé da tela.
- **Anel de destaque** (`box-shadow: 0 0 0 3px` em Água Rasa): item aberto por link direto. Em card selado, o anel é roxo. Em item de lista, tem 4px.

As janelas não têm sombra: escurecem o fundo com `rgb(22 10 18 / 0.6)`.

### Vidro
Fundo translúcido em #1e0926, com `backdrop-filter: blur(16px) saturate(1.5)` (14px no cabeçalho), contorno de 1px, um reflexo diagonal claro de 13% e um fio de luz interno no alto (`inset 0 1px 0`). Não tem sombra para fora: o vidro se separa da imagem pelo desfoque.

### Named Rules
**The Vidro Só na Capa Rule.** Vidro só em cima da imagem da capa (busca, cartão do progresso e linha do tempo) e no cabeçalho da home antes de rolar. Rolou 1px, o cabeçalho fica liso, igual ao das outras páginas. No resto do site, tudo continua liso. O `npm run testar` procura `backdrop-filter` em todas as páginas.

**The Só Flutua Quem Sai Rule.** Se o elemento faz parte da página, ele não tem sombra. A barra inferior fica solta por cima da página, que rola embaixo dela: flutua, então tem. A cor e a sombra bastam para separá-la da página, sem contorno. Anel colorido é marcação, não altura.

## Shapes

Três cantos, por função:

- **8px** (`--canto-p`): itens pequenos, como teclas, linhas de menu, setas dos cheats e ícones dos grupos.
- **14px** (`--canto`): fichas, tabelas, destaques, avisos, janelas e painéis. No celular, janela e painel sobem da borda e só têm canto em cima.
- **Pílula** (`--pilula`): o padrão de navegação e botões. Vale para a barra inferior e a marca da página atual nela, botões, chips, etiquetas, campos de busca e filtro e a barra do progresso. Linha de menu em lista continua com 8px.

As bordas são de 1px. A da barra inferior é transparente e só aparece no modo de alto contraste do sistema. O contorno tracejado marca conteúdo que ainda não foi aberto: 1px em Tinta Suave na linha recolhida e 2px na cor do assunto nos cards selados. A área de soltar arquivo também é tracejada, com 2px.

Os ícones são SVG de traço, com 2px a 2.8px e pontas redondas. Os desenhos dos destaques são formas cheias, em um tom da própria cor do card.

### Named Rules
**The Tracejado É Fechado Rule.** Na leitura, contorno tracejado quer dizer "tem algo aqui que você ainda não viu". O card de easter egg passa a contorno contínuo quando abre.

**The Desenho Tem Lugar Rule.** Ilustração nunca passa por trás de texto. No destaque, ela tem linha ou coluna própria. A capa é a exceção: a imagem ocupa tudo, com sombra ou vidro atrás de cada texto, e o sol fica livre no celular comum, no tablet e no PC. Para isso, o enquadramento da imagem muda com o tamanho da janela. A faixa é a outra: o título fica sobre a imagem, com uma sombra só atrás dele.

## Components

Macios e fáceis de tocar: texto em peso 600 e alvo de 44px. Quando o visual é menor, a área de toque cresce em volta, sem mudar o desenho.

### Buttons
- **Primary:** Rosa Neon com texto branco (quase preto à noite), peso 700, 48px de altura e `0 20px`.
- **Secondary:** Rosa Algodão com texto em Tinta, peso 600, 44px de altura e `0 16px`.
- **Link do mapa:** pílula em Água Rasa com texto Petróleo de Leitura, ícone de pino e sinal de nova aba.
- **Ação discreta:** "Desmarcar todos os checklists" é texto sublinhado em Tinta Suave, no fim da página. Ação rara ou que apaga algo não ganha cor cheia.
- **Hover / Active / Focus:** com o mouse, o fundo escurece um passo; no toque, escurece mais e o botão encolhe para 97%. O foco é um contorno de 3px em Rosa Neon, a 2px do botão.

### Botão "N fontes" e painel
Nas listas e tabelas, texto de 13px em Tinta Suave, sublinhado. Dentro das fichas, pílula com contorno petróleo. Abre um painel com título, código e link de cada fonte: sobe da borda no celular e aparece junto do botão no PC, com 360px. Tabela com as mesmas fontes em todas as linhas mostra o botão uma vez, no alto. Fonte que cita um capítulo futuro aparece com título neutro.

### Chips
- **Escolha do capítulo:** Papel com contorno, 44px de altura e uma seta. Abre um menu de 230px com opções de 44px, e a atual leva "✓".
- **Atalhos da página (PC):** Papel com contorno, 44px, texto em Tinta. No celular, viram o botão "Nesta página", com a lista em um menu.
- **Etiquetas de situação:** "Confirmado" em petróleo, "Confirmar" em âmbar, "Uma fonte" e "Não revisado" neutras, com borda.

### Cards / Containers
- **Destaque da home:** cor cheia, nome em Archivo 800, uma linha de texto e desenho próprio embaixo ou ao lado. Sobe 2px com o mouse.
- **Grupo da home:** ícone de 32px em cor cheia, nome em 19px e uma linha de 52px por página, com divisória fina.
- **Ficha:** quadro de 14px. No alto, nome, etiquetas e "N fontes"; depois o resumo e linhas com o rótulo à esquerda, em fundo próprio, e o valor à direita. Código de cheat cabe em uma linha a partir de 360px.
- **Checklist:** card com contagem no topo. Cada linha tem 48px, caixa de 22px em rosa e link "Ver". Item marcado fica riscado e em Tinta Suave.
- **Progresso geral:** abre a página de checklists com o número em 24px e uma barra petróleo de 12px. Só mostra números, sem nome de lista fechada.

### Inputs / Fields
- **Busca:** pílula de 46px, Papel com contorno e lupa em rosa à direita.
- **Filtro de lista:** pílula de 48px, até 420px de largura, ao lado de "Nesta página" no celular.
- **Focus:** a busca ganha borda e contorno em Rosa Neon. Os outros usam o contorno padrão.
- **Error:** texto em Rosa de Leitura, peso 600, abaixo do campo ou no aviso rápido.

### Navigation
- **Menu lateral (PC):** grupos com rótulo de 13px em Tinta Suave e itens de 38px com mouse ou 44px em tela de toque. Mouse e página atual usam Rosa Algodão. Abre já rolado até a página atual.
- **Barra inferior (até 959px):** pílula lisa em Papel Solto, sem contorno, com a sombra do menu flutuante. A borda de 1px é transparente: guarda o tamanho e aparece no alto contraste do sistema. Quatro atalhos e o botão "Menu", com 48px de altura e pelo menos 44px de largura, sem cortar texto a partir de 320px. A página atual ganha uma pílula Rosa Algodão com texto em Rosa de Leitura. Atrás dela, um degradê de transparente para Creme começa 20px acima e fecha 24px abaixo do alto da barra: a página some ali, sem texto cortado, e o toque passa por ele. Painel de fontes, menu e janelas abrem por cima da barra. "Nesta página" abre entre ela e o cabeçalho.
- **Cabeçalho da home:** antes de rolar, sem fundo, sobre a imagem, com a busca, o capítulo e o tema em vidro, e o menu do capítulo em tons da noite. Ao rolar, volta ao Creme com divisória.
- **Linha do tempo:** só na home, dentro de uma peça de vidro da capa. Cinco círculos de 32px e a pílula "Terminei", ligados por um trilho. O que já passou fica em Rosa Algodão, e o atual, em Rosa Neon. Até 959px, o primeiro círculo começa junto com a pergunta. Abaixo de 350px, o vidro fica 8px mais largo de cada lado, para as seis etapas de 44px caberem.

### Capa e faixa
A capa é uma ilustração do pôr do sol, com uma versão larga (2400 x 1350, a partir de 720px) e outra para o celular (1056 x 1104). Começa atrás do cabeçalho e vai até o fim da linha do tempo; no PC, tem até 660px ou 84% da janela. No celular, a ordem é título, frase, busca e linha do tempo. No PC, a busca fica no cabeçalho, e o cartão do progresso, à direita do título.

O **cartão do progresso** (só no PC, 300px) leva a `/checklists/`: capítulo em dourado, total em 34px e barra de 8px. Só mostra números, os mesmos de `/checklists/`. Sobe 2px com o mouse.

**Onde fica o sol da capa.** Inteiro, abaixo do cabeçalho, sem texto nem vidro na frente. De 960 a 1479px, à esquerda do cartão do progresso; a partir de 1480px, acima dele. Em janela baixa, a capa encolhe, e o sol fica no meio do espaço entre o cabeçalho e o cartão.

A faixa das páginas internas usa a mesma cena em um recorte baixo (`faixa.webp`, 3200 x 268), preso à direita. No PC e nos títulos curtos do celular, o sol e as palmeiras ficam à vista. Tem 108px no PC e 62px no celular; título de duas linhas, no celular, leva a 93px, e a imagem cresce junto. A imagem é decorativa e não tem texto alternativo.

### Card selado
O componente mais próprio do site. Fundo Lilás de Selo com listras diagonais bem leves, contorno tracejado roxo de 2px, cadeado em um selo redondo de 40px e botão "Mostrar" em roxo cheio. O nome do easter egg fica visível; o conteúdo, não. Ao abrir, as listras somem, o contorno fica contínuo e o arco do cadeado gira 28° em 0.2s.

Na busca, item de capítulo futuro usa a mesma forma em rosa, com um selo "Cap. N" no lugar do cadeado.

### Avisos de spoiler e linha recolhida
O aviso de spoiler é um card com o tipo de spoiler em 13px, o título e o botão "Mostrar" em Rosa Algodão. O da história tem borda rosa. A linha recolhida, de capítulos futuros, é mais discreta: sem fundo, tracejada, com a contagem e "Mostrar" em texto rosa.

### Aviso rápido
Cores invertidas em relação à página, com faixa lateral de 6px em petróleo (rosa se for erro). Sobe 12px em 0.2s. No celular, fica 10px acima da barra inferior.

### Tecla do controle
Símbolo e nome do botão em uma caixa Água Rasa de 8px, na mesma linha do texto. O parêntese ou a vírgula do lado nunca caem sozinhos na linha de baixo. O nome no Xbox aparece ao parar o mouse em cima.

## Do's and Don'ts

### Do:
- **Do** usar as variáveis de `src/styles/global.css`, que já trocam entre claro e escuro.
- **Do** manter contraste mínimo de 4,5:1 em todo texto, também sobre cor cheia. O `npm run testar` mede isso em 360 e 1280px, nos dois modos. Na capa, no cabeçalho da home e na faixa de todas as páginas, mede na imagem, no pior ponto atrás de cada texto, de 320 a 2560px. Imagem nova na capa ou na faixa precisa passar nesse teste.
- **Do** dar a cada dica o botão de fontes e, se houver dúvida, a etiqueta "Confirmar" em âmbar, na mesma linha.
- **Do** dar 44px de altura a todo botão em tela de toque e afastar os vizinhos para as áreas não se encostarem.
- **Do** dizer para onde o link leva: "Ver: Crimes", nunca "Ver: Ver".
- **Do** respeitar `prefers-reduced-motion`, que já desliga toda animação e transição.

### Don't:
- **Don't** usar roxo fora de easter eggs, nem âmbar fora de "Confirmar", das cores cheias da home e do dourado da capa.
- **Don't** pôr sombra em card, ficha ou botão que faz parte da página. A barra inferior flutua, então pode.
- **Don't** pôr contorno na barra inferior. Se ela sumir no fundo, ajuste a cor (`--painel-solto`) ou a sombra. Os outros botões mantêm o deles.
- **Don't** usar vidro, desfoque ou fundo translúcido fora da capa e do cabeçalho da home antes de rolar. A faixa só tem a sombra borrada atrás do título. A barra inferior também é lisa: pílula é forma, não vidro.
- **Don't** usar `#d62a62` em texto pequeno sobre fundo rosa claro: use `#b81d50`.
- **Don't** criar tamanho de texto ou canto novo: a escala tem cinco tamanhos e três cantos.
- **Don't** usar brilho, degradê em texto ou animação pesada. O degradê existe só no fundo da faixa, atrás da barra inferior e, na capa, na sombra e no reflexo do vidro.
- **Don't** dar o mesmo peso a tudo: cor cheia é para poucos itens da home.
