# Wiki GTA 6 — instruções do projeto

## O que é
Um site de consulta rápida sobre GTA 6 (lançado em 19/11/2026), em português do Brasil, para usar no celular ou no PC enquanto joga. Começou como uma página única (`legado/index.html`), montada a partir de resumos de vídeos do YouTube e de alguns guias da web. A meta agora é virar um site completo: mais páginas, mais conteúdo, mapa, busca boa e conteúdo checado em várias fontes.

## Estado atual
- A v2 está no ar em https://myurik.github.io/wiki-gta6/, feita com Astro. Todo push na `main` testa e publica sozinho.
- `PROGRESSO.md`: o andamento, as decisões, as pendências e onde fica cada coisa. Leia antes de começar. Se ele e este arquivo discordarem sobre o que já foi feito, vale o `PROGRESSO.md`.
- O conteúdo da v1 já foi migrado e conferido. As seções "Arquitetura sugerida" e "Conteúdo que falta", abaixo, são o plano original: veja no `PROGRESSO.md` o que já foi feito.
- `src/data/`: o conteúdo atual, em JSON. A lista completa das fontes é `src/data/fontes.json`.
- `legado/index.html`: a versão 1, um HTML único. Fica só como referência e não é publicada.
- `FONTES.md`: só as primeiras fontes, da v1 (V1–V9, F1, W1–W5).

## Convenções (manter)
- Idioma: português do Brasil, frases curtas e diretas.
- Botões no padrão PlayStation e esquema de controle **Padrão**, com o Xbox entre parênteses quando ajudar. Quando o botão mudar no esquema Clássico, mostrar a variação na mesma linha.
- Toda dica leva etiqueta de fonte. Se as fontes discordarem, ou se um nome vier de legenda automática, marcar com **Confirmar** e registrar em "Pontos a confirmar".
- Nomes corretos já confirmados: app de câmera **WAiNK**, banco **BuckMe**, item de cura "zombx" (nome ainda a confirmar).
- Sem spoilers da história principal. Spoilers de missões secundárias e easter eggs ficam atrás de um aviso ou de um botão "mostrar".
- Checklists precisam continuar salvando no navegador (localStorage), com as mesmas chaves (`gta6wiki-ck`) e ids, para não perder o que já foi marcado.
- Visual: o aprovado é o da prévia de 25/12/2026, com o tema "pôr do sol de Vice City" (rosa `#d62a62`, laranja `#e8632a`, azul-petróleo `#0b7f85`, fontes Archivo + Inter). O plano, os ajustes pedidos e o endereço da prévia estão na seção "Visual novo" do `PROGRESSO.md`. Continuam obrigatórios o modo claro e escuro e funcionar bem com 360 px de largura.

## Direitos autorais e fontes
- Nunca copiar texto de guias, wikis ou matérias. Reescrever com as próprias palavras e linkar a fonte.
- Não usar imagens de terceiros nem screenshots de sites sem permissão. Ícones e ilustrações próprios (SVG) estão liberados.
- Toda informação factual nova precisa de pelo menos uma fonte linkada, e de preferência duas para coisas que mudam com patch.

## Arquitetura sugerida para a v2 (pode propor outra)
- Site estático com conteúdo em Markdown/MDX ou JSON (sugestão: Astro), uma página por tema e um índice.
- Busca no site inteiro sem acento (sugestão: Pagefind, ou Fuse.js com um índice JSON).
- Dados estruturados em JSON para o que é lista: veículos, armas, missões, colecionáveis, easter eggs, cheats, troféus, lojas. Assim dá para gerar tabelas, filtros e checklists a partir de uma fonte só.
- Mapa interativo próprio (SVG ou Leaflet com um mapa desenhado), com marcadores por categoria. Não usar o mapa de outro site.
- Deploy grátis: GitHub Pages ou Vercel. Usuário no GitHub: `myurik`.

## Conteúdo que falta (pesquisar na web e checar em mais de uma fonte)
- Lista de missões por capítulo, sem spoiler: nome, requisitos e o que cada uma desbloqueia.
- Strangers & Freaks e outras missões secundárias: onde começam e qual a recompensa.
- Colecionáveis e o checklist de 100%: flamingos, esculturas do WAiNK, revistas e livros, animais, peixes, meditação, carros.
- Cheats: como liberar e como usar.
- Troféus e conquistas, com dicas para os difíceis.
- Armas: stats, onde conseguir, modificações.
- Veículos: categorias, os especiais e onde aparecem, garagens e oficinas especializadas.
- Lojas e serviços: roupas, barbearias, Ammu-Nation, oficinas, com localização.
- Códigos de cofres e portas.
- Atividades: pesca, caça, academia, esportes, minigames.
- Dinheiro: os melhores métodos por capítulo.
- Perfil criminal: como cada ação afeta o perfil.
- Relacionamento Jason e Lucia e os finais (com aviso de spoiler).

## Como trabalhar
1. Antes de pesquisar, proponha a estrutura de páginas e os modelos de dados, e espere aprovação.
2. Migre o conteúdo da v1 para a estrutura nova.
3. Pesquise um tema por vez, cite as fontes e marque o que não deu para confirmar.
4. Depois de cada etapa, rode o site localmente e confira no tamanho de celular.
