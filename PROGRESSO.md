# Progresso da v2

Para retomar em outra sessão: leia este arquivo e o `CLAUDE.md`, e siga em "Próxima etapa".

**Situação em 25/12/2026:** etapas 1 a 8 prontas, mais os spoilers por capítulo, o ajuste da busca, o visual novo (`5bbd725`), o filtro que também procura nas tabelas (`590e6d6`), o link do filtro para a busca (`c3dcd6b`), a capa com imagem e vidro, publicada junto com a barra de baixo em pílula (`98e6495`), e a faixa com imagem, com o sol da capa inteiro em tela larga (merge da `faixa-nova`). Site no ar em https://myurik.github.io/wiki-gta6/ (repositório público `myurik/wiki-gta6`). Todo push na `main` testa e publica sozinho.

**Para voltar à faixa antiga:** a tag `faixa-antiga` (`98e6495`, também no GitHub) é o site de antes da faixa com imagem. Na `main`, desfazer o merge da `faixa-nova` com `git revert -m 1` volta a ela sem force push.

**Para voltar à capa e à barra antigas:** a tag `capa-antiga` (`c3dcd6b`) é o site de antes das duas. Na `main`, desfazer primeiro o merge da `faixa-nova` e depois o da `capa-vidro`, com `git revert -m 1`, volta a ela sem force push.

**Para voltar ao visual antigo:** a tag `visual-antigo` (`2e09207`, também no GitHub) é o site de antes. Na `main`, desfazer os merges do mais novo para o mais antigo (`faixa-nova`, `capa-vidro`, `busca-pelo-filtro`, `filtro-tabelas` e `5bbd725`), com `git revert -m 1`, volta ao visual antigo sem force push. A branch `visual-novo` foi mantida, só neste computador. O site continua sem indexação no Google (`noindex`).

## Pedidos do usuário (valem para todas as etapas)
- Parar ao fim de cada etapa, atualizar este arquivo e mostrar como ver o resultado no navegador.
- O usuário está no **final do capítulo 1**. No chat, nada do **capítulo 3 em diante**, **nem nomes de missões**, até ele avisar.
- O site é para outras pessoas, em pontos diferentes do jogo: cada item de história leva o capítulo em que fica seguro (ver "Spoilers por capítulo").
- Etapa 5: cada fato confirmado pede uma fonte linkada, de preferência duas. O que não der para confirmar fica como "Confirmar", com nota do que foi tentado (campo `tentativa` em `duvidas.json`). Prioridade: Controles, Dinheiro, Rotina, Polícia, Veículos e easter eggs dos capítulos 1 e 2. Mostrar o resumo antes do commit.
- Etapa 7: começar pelas missões e desbloqueios do **capítulo 2** e pelos **colecionáveis**.

## Etapas
- [x] 1. Base: Node, git, Astro, tema, menu, etiquetas e validação
- [x] 2. Migração dos dados: controles, configurações, trajes, easter eggs, checklists e dúvidas (fontes já migradas)
- [x] 3. Migração dos guias: as outras seções, com conferência de que nada da v1 se perdeu
- [x] 4. Busca (MiniSearch) e exportar/importar o progresso dos checklists
- [x] 5. Checagem dos fatos da v1 na web, em três rodadas
- [x] 6. Publicação no GitHub Pages (conta `myurik`)
- [x] 7. Pesquisa: missões do cap. 2 e colecionáveis primeiro; depois secundárias, troféus, armas, veículos e oficinas, lojas, cheats e códigos, dinheiro e atividades, perfil criminal, relacionamento e finais, e missões dos outros capítulos
- [x] 8. Link "Ver no Map Genie" nas fichas com lugar e página `/mapa/` curta (o mapa esquemático foi descartado)
- [ ] 9. Mapa próprio estilo Map Genie, a partir de capturas do mapa do jogo (quando o usuário voltar a jogar)

## Feito na etapa 1
- Node.js 26.15.1 LTS instalado pelo winget; git local na branch `main`, sem repositório remoto.
- Astro 7 + MDX + TypeScript, com fontes Archivo e Inter servidas pelo próprio site.
- Páginas: início, `/como-ler/`, `/fontes/` e 404.
- Tema claro, escuro e automático (no celular, só um ícone: meio a meio, sol ou lua; no PC, texto); menu lateral no PC; barra inferior e menu em painel no celular.
- Componentes prontos: `Botao`, `Texto`, `Fontes`, `Status`, `Spoiler`, `Menu`, `Capa`.
- `src/data/fontes.json` com as 23 fontes.
- Testes: 12 de dados e o teste de navegador, sem problemas em 360 e 1280 px, claro e escuro, na raiz e em subpasta.

## Feito na etapa 2
- Páginas novas: `/controles/`, `/configuracoes/`, `/trajes/`, `/easter-eggs/`, `/checklists/` e `/a-confirmar/`.
- Dados: 51 controles, 17 configurações, 3 trajes, 65 easter eggs, 5 checklists (40 itens) e 16 dúvidas (14 abertas, 2 resolvidas).
- Textos e etiquetas de fonte comparados com a v1 por script: nada se perdeu. "Desencalhar barco" aparecia duas vezes e ficou só em "Barcos e aviões".
- Corrigido: a Fonte da Juventude não é mais tratada como permanente (são cinco melhorias permanentes, mais ela).
- Quatro dúvidas novas, que na v1 só tinham a etiqueta: horário do alienígena, Fonte da Juventude, código de Tallaloko e ovo de Páscoa.
- Checklists: contagem, "Desmarcar tudo" com "Desfazer" e link "Ver", que aparece sozinho quando a página de destino existir.

## Feito na etapa 3
- Páginas novas: `/capitulos/`, `/regioes/`, `/rotina/`, `/jason-e-lucia/`, `/perfil-criminal/`, `/dinheiro/`, `/crimes/`, `/policia/`, `/combate/`, `/veiculos/` e `/exploracao/` (a antiga seção "Mundo").
- 233 trechos da v1 comparados por script: nenhuma informação se perdeu. Só saiu a barra que comparava o tamanho dos capítulos.
- Capítulo 3 em diante, e o que depende dele, atrás do aviso de história. Fora do aviso, o texto diz só "mais adiante". O `npm run testar` acusa nome ou número de capítulo futuro aberto em qualquer página.
- "Geral" trocado pelos códigos G depois de abrir as páginas. A G2 recusou o acesso (erro 403) e a G3 só abriu em parte.
- Duas dúvidas novas: `numero-de-missoes` (91 ou 95) e `troca-livre`. A missão Coffee Break passou do capítulo 1 para o 2, como dizem G3, G4 e G6. O usuário confirmou que no final do capítulo 1 a troca livre ainda não funciona; falta saber se ela vem logo depois da missão.
- Os links "Ver" dos checklists agora levam à seção certa. Os ids não mudaram.

## Feito na etapa 4
- Página `/busca/`: resultados enquanto digita, sem acento. A ordem é: palavra exata; depois começo de palavra (quem ainda está digitando); erro de digitação só entra quando nada bate, para "furacao" não trazer "duração". Em cada nível, primeiro os itens com todas as palavras; se forem menos de 5, completa com os parciais. Regras em `src/lib/busca.ts`, com teste em `testes/busca.test.ts`. A pesquisa fica no endereço (`?q=`), e o botão Voltar traz os resultados de novo.
- Campo de busca no topo (PC), no início (celular) e atalho "Buscar" na barra inferior.
- Cada resultado leva direto ao item, que aparece destacado. Os itens dos guias ganharam id automático: `secao-bloco-item`.
- Spoilers: do que está fechado, o resultado mostra só o título do aviso.
- Easter eggs: card selado (roxo, com cadeado) e rótulo "Easter egg · Nome", igual na página e na busca, com uma linha curta embaixo. Cada segredo tem o próprio "Mostrar". A busca leva ao card fechado (`#segredo-id`); o link com o id puro, usado nos checklists, abre o card.
- Vídeos e guias de easter eggs: o campo `easterEggs` em `fontes.json` diz de qual segredo tratam (ou "todos"). Na busca, levam ao card, sem o título original. Na página Fontes, nada muda.
- Checklists: "Levar para outro aparelho", com exportar (arquivo ou código) e importar (soma com o que já está marcado e dá para desfazer). "Escolher arquivo" abre uma janela com área de arrastar e prévia por lista.
- "Desmarcar todos os checklists" (desde 25/12 no fim da página), com confirmação e "Desfazer" no aviso.
- Avisos rápidos (toast): somem em 6 s, 10 s se for erro e 15 s se houver "Desfazer". Esperam com o mouse ou o foco em cima.
- O `npm run testar` confere cada entrada do índice: tem que estar aberta na página, ou ser só o título de um aviso.

## Etapa 5, primeira rodada
51 fontes novas da web em `fontes.json`: W6 a W54, G7 e G8. Todas foram abertas, e os trechos usados, lidos na própria página.

**Pontos em aberto:** dos 16, 14 resolvidos. Continuam abertos `entregas-gratis` (o próprio jogo diz 3 num lugar e 5 em outro) e `dois-carros` (nenhum guia fala do truque). Dos quatro novos, `joey-gratis` e `corrimao` foram fechados com teste do usuário. Seguem abertos `desencalhar` (o usuário ainda vai testar: Quadrado, L1 ou R1; não fechar antes) e `ultima-missao-do-kyle`.

**Testes do usuário no jogo:** código T1, tipo `teste`, a única fonte sem link. Um teste novo em outro dia vira T2. O Joey conserta sempre de graça; corrimão é L3; parede, veículo e descansar é Bola.

**Erros da v1 corrigidos:** botão de escanear no WAiNK ({r1}, não {r2}); olhar para trás é segurar {r3}; rastreador comum não mostra onde você está; o dinheiro do bolso se perde em qualquer ponto do jogo, ao ser preso ou morrer; perfil criminal tem cinco níveis; a Poupança Família não permite saque (a v1 não avisava); contêiner do cogumelo é laranja; a Fonte da Juventude é temporária.

**Sites que recusaram o acesso (erro 403):** Insider Gaming, GameLeap, KeenGamer, AlcastHQ, games.gg, VGC, Mobalytics, MeowDB, Dot Esports, Red Bull e Kotaku. Não insistir: usar outra fonte.

## Etapa 5, segunda rodada
48 fontes novas (W55 a W102), todas abertas. Rotina, Dinheiro, Polícia e Veículos não têm mais seção "não revisada": cada uma está como confirmada ou "Confirmar".

**Resolvido:** `dois-carros` (a W92 testou o passo a passo).

**Dúvidas novas (11), quase todas fáceis de testar no jogo:** `repeticoes-do-treino`, `habitos-de-foco`, `lucia-volta`, `meta-de-5-mil`, `compras-no-porta-malas`, `sinais-da-policia`, `cor-da-seta`, `troca-de-traje`, `cura-debaixo-dagua`, `oficina-so-em-video` e `dicas-de-veiculos`. São coisas que só os vídeos dizem, ou em que as fontes discordam.

**Erros da v1 corrigidos:** gancho comum não arranca caixa eletrônico (precisa de guincho); dá para pescar do barco; banho só dá bônus de foco passageiro; helicóptero recua com alguns tiros, e derrubar piora; o carro cinza no mapa é só o último que não é seu.

**Não abriram:** GTABase (agora recusa, erro 403) e FandomWire. Dexerto (treino e polícia) e GamesRadar abriram sem o texto do guia.

## Etapa 5, terceira rodada (final)
Regras desta rodada: commit local ao fim de cada página ou grupo, com este arquivo atualizado antes. No fim, mostrar o resumo geral e parar antes da etapa 6.

**Andamento:**
- [x] Crimes e Combate (W103 a W125)
- [x] Exploração, Jason e Lucia (W126 a W137)
- [x] Configurações e os 16 controles (W138 a W148)
- [x] Easter eggs: os 57 que faltavam, não só os dos capítulos 1 e 2 (W149 a W197)
- [x] Regiões, capítulos e trajes (W198 a W203)

Nenhum item está como "não revisado". Os 3 trajes ficaram como "uma fonte": só o vídeo V6 mostra as combinações. No do Arthur, o chapéu foi confirmado.

**Dúvidas resolvidas:** `cor-da-seta` (vale o círculo).

**Dúvidas novas:** `crimes-so-em-video`, `operacoes-no-capitulo-1`, `combate-so-em-video`, `sinais-do-mapa`, `truques-da-troca`, `comandos-so-em-video`, `segredos-de-uma-fonte` e `horario-do-scarface`.

**Erros da v1 corrigidos:** a lista de operações ilegais fica em Mapa → Roubos → Alvos, não em Dinheiro; a troca de traje depois do assalto é fora da vista de todos, não dentro da loja; o assobio traz um guarda só; foco fora de combate não gasta a barra; ícone roxo é lugar de exploração, não treino de foco; o presente para a Lucia é um colar, não chocolate; em missão, a morte do parceiro é falha; o barco sozinho só mantém o rumo, não vai ao destino; legendas ligadas na primeira tela valem só para missões; nos furacões, a entrada é pelo túnel sob o contêiner laranja; cheats só funcionam depois da história; a calça do Arthur é de uma loja só da Ultimate Edition.

**"Teste no jogo":** toda dúvida que o usuário pode conferir jogando começa assim no campo `situacao`.

**Não abriram nesta rodada:** TechWiser, That Love Podcast, PlayNews, Push Square, GamePro e RosenBerry Rooms, além do KeenGamer. O GTABase voltou a abrir.

**Fontes W5a e W5c** (AlcastHQ e games.gg) não abrem: saíram das citações dos furacões. Cada passo agora cita só o que foi lido (W5b, W149 e W150).

**Teste alterado:** a busca por "dexerto" deixou de ter um resultado único; o caso agora usa "prodigy gamers".

## Feito na etapa 6
- Repositório público `myurik/wiki-gta6`, com o histórico todo. O usuário aprovou manter o nome completo nos commits.
- `.github/workflows/publicar.yml`: a cada push na `main`, roda `npm run build` e `npm run testar` (Chrome do runner) com `BASE_PATH=/wiki-gta6`, e só publica no Pages se o teste passar. Se falhar, as capturas ficam em Actions → Artifacts por 7 dias. Rodar o teste no PC antes do push continua valendo, para não travar a publicação. No Git Bash, use `MSYS_NO_PATHCONV=1` antes de `BASE_PATH=/wiki-gta6`, senão o caminho vira pasta do Windows.
- As páginas têm `noindex, nofollow`, a pedido do usuário ("por enquanto"). Para liberar o Google, apagar a linha `robots` em `src/layouts/Base.astro`.
- Conferido no ar, em 360 e 1280 px: páginas, busca, checklists, avisos fechados, 404 e HTTPS. A v1 (`legado/`) fica só no repositório, não no site.
- GitHub CLI (`gh`) instalado e logado como `myurik`. Se o terminal não achar o `gh`, abrir um novo.

## Etapa 7, concluída e publicada
Regras desta etapa: um grupo por vez, com este arquivo atualizado e um commit local no fim de cada um. **Sem push** até o usuário aprovar. Parar antes da etapa 8.
**Andamento:**
- [x] Capítulo 2 e colecionáveis (W204 a W244)
- [x] Missões secundárias (W245 a W302)
- [x] Troféus (W303 a W305)
- [x] Armas (W306 a W314)
- [x] Veículos e oficinas (W315 a W354)
- [x] Lojas (W355 a W359)
- [x] Cheats e códigos (W360 a W368)
- [x] Dinheiro e atividades (W369 a W385)
- [x] Perfil criminal (W386 a W387)
- [x] Relacionamento e finais (W388 a W390)
- [x] Missões dos outros capítulos (W391)
**Como as listas funcionam:** todas usam o modelo `ficha` (`src/lib/esquemas.ts`). `src/lib/fichas.ts` diz a página e os grupos de cada coleção. A página é `<Lista id="..." colecao="..." />` (guia + fichas + filtro a partir de 16 itens). Busca e testes já pegam coleção nova sozinhos. Ficha com spoiler vai para um aviso único no fim do grupo, sem nome nem quantidade. Do capítulo 2 em diante, basta `capituloMin`: o build recusa `spoiler: "historia"`, e o teste acusa o nome da ficha se aparecer para quem ainda não chegou ao capítulo (ver "Spoilers por capítulo").
**Link `ver`** para página planejada que ainda não existe fica escondido até ela existir.
**Grupo 1:** as 29 missões e tarefas do capítulo 2 ficam em `/capitulos/`. `/colecionaveis/` tem os requisitos dos 100%, meditação, leituras, WAiNK e naufrágios. Flamingos e cartas: só números e regiões, com link para a lista da fonte (copiar a lista inteira não dá). Checklists novos: `f` (antes de sair do capítulo 2) e `g` (rumo aos 100%).
**Dúvidas novas do grupo 1:** `travas-da-checking-out`, `aluguel-do-motel`, `pagamento-do-daily-driver` e `briga-no-lava-rapido`.
**Grupo 2:** `/missoes-secundarias/` tem uma ficha por contato, com os passos da série. Das oito que contam para o troféu, cinco ficam abertas e três no aviso do fim. Os desfechos do Kirk e do Kyle têm aviso próprio. Dúvida nova: `final-do-kirk-no-capitulo-1`.
**Grupo 3:** `/trofeus/` tem os 55, com tipo, pontos do Xbox e dicas. Os da história a partir do capítulo 3 ficam no aviso; os escondidos têm aviso próprio. Dúvida nova: `meditacao-do-trofeu`.
**Grupo 4:** `/armas/` tem os números e preços das armas comuns, peças, estoque das lojas e todas as armas únicas com local conhecido. As das missões do capítulo 3 em diante ficam no aviso. Faltam nove variantes que o guia lista sem dizer onde estão.
**Grupo 5:** página `/veiculos/lista/` (281 especiais em 25 categorias, modelos comuns por classe, aviões) e `/veiculos/oficinas/` (14 oficinas, 19 Pay 'n' Spray, 20 garagens). Coleções novas: `especiais` e `garagens`. Quatro especiais têm local divergente (dúvida `veiculos-em-dois-lugares`).
**Grupo 6:** página `/lojas/` com 48 fichas (redes agrupadas), horários e preços. Coleção nova: `lojas`.
**Grupo 7:** páginas `/cheats/` (62 cheats; códigos cruzados entre PowerPyx e GTA BOOM) e `/codigos/` (46 códigos, com segredos e história atrás de aviso). Coleções novas: `cheats` e `codigos`. Dúvida nova: `cheats-divergentes`.
**Grupo 8:** página `/atividades/` (estandes, pesca, caça, esportes, corridas, drones e os 80 desafios) e a seção "O melhor em cada capítulo" em `/dinheiro/`. Coleção nova: `atividades`.
**Grupo 9:** `/perfil-criminal/` ganhou o que leva a cada nível, o efeito no foco e como limpar o perfil. O efeito no final fica atrás de aviso.
**Grupo 10:** página `/finais/` (só a preparação fica aberta; como conseguir e o que acontece ficam em avisos separados) e os quatro níveis do relacionamento em `/jason-e-lucia/`. Dúvida nova: `numero-de-finais`.
**Grupo 11:** `/capitulos/` tem agora as missões dos cinco capítulos: o que fazer, com quem, o que libera e o que se perde. Do 3 em diante, tudo no aviso. No capítulo 1, a missão 18 tem aviso próprio.
**Endereços conferidos no fim da etapa:** 200 de 201 fontes novas abriram. A W219 (ScreenHype) deu erro 500, do servidor deles: tentar de novo depois.
**Ficou de fora:** a página `/primeiras-horas/` continua só planejada, e quatro veículos especiais não têm local em nenhuma fonte lida.
## Etapa 8: link para o Map Genie
**Mudança de plano:** a primeira ideia (mapa esquemático desenhado à mão, com Leaflet) chegou a ter uma prévia local, mas o usuário descartou. Nada dela foi para o git, e o Leaflet saiu do `package.json`.
- **Link:** `MapaExterno.astro` mostra "Ver no Map Genie", que abre em nova aba (`target=_blank`, `rel=noopener noreferrer`). Endereço único em `src/lib/mapa-externo.ts`. Nada do Map Genie é copiado: nem imagem, nem coordenada, nem texto.
- **Sempre o mapa geral:** o usuário testou no navegador: o Map Genie não muda o endereço ao filtrar nem ao abrir um ponto. Não há link mais específico.
- **Quem ganha o link:** em `src/lib/fichas.ts`, `comLugar` diz os grupos de cada lista (`true` = todos). Hoje: colecionáveis, lojas, garagens e missões secundárias inteiras; em atividades, todos os grupos menos `desafios`. A ficha que não é um lugar leva `semLugar: true` (10 secundárias: desfechos, mensagens e ligações). Nos guias, a seção com `mapa: true` ganha o link abaixo do título (as tabelas de oficinas e de Pay 'n' Spray).
- **Easter eggs:** o link fica dentro do card selado, então só aparece depois de "Mostrar". Ficam sem link os `sem-passos` e os 10 com `semLugar` (rádio, celular, missão, acontece em qualquer lugar).
- **Contagem no build:** 106 colecionáveis, 48 lojas, 22 em oficinas (20 garagens e 2 seções), 50 atividades, 17 secundárias e 50 easter eggs.
- **Página `/mapa/`:** curta. Recomenda o Map Genie, explica o botão, avisa que lá não há filtro por capítulo e diz que o mapa próprio está em preparação. Ela não tem item na busca (fica em `semEntrada` no teste, como `/como-ler/`).
- **Teste:** o `npm run testar` confere o link (endereço, nova aba e mínimo de links visíveis por página), a falta dele nos desafios e num easter egg sem lugar, e que nos easter eggs ele só aparece depois de "Mostrar".

## Etapa 9 (planejada): mapa próprio estilo Map Genie
Para quando o usuário voltar a jogar. Não começar sem ele pedir.
- **Imagem do mapa:** o usuário captura o mapa do jogo no PS5 com a placa de captura, em partes, com o mesmo zoom. Eu junto as capturas numa imagem só e corto em blocos para o zoom (Leaflet com `CRS.Simple`, ou parecido). As capturas são do próprio usuário: não usar imagem de outro site.
- **Como vai ser:** zoom e arrastar; barra lateral de categorias com contagem (folha que sobe no celular); busca; filtros; card ao tocar no pino; "marcar como encontrado" salvo no aparelho; respeitar o capítulo escolhido (o que é de capítulo futuro fica recolhido, com "Mostrar") e os easter eggs selados.
- **Pinos:** entram aos poucos pela ferramenta `?marcar` (tocar no mapa mostra a posição), com o usuário conferindo no jogo. Cada pino leva fonte (teste do usuário, T2 em diante) e a ficha a que pertence. Nada de coordenadas de outros sites.
- **Quando existir:** os botões viram "Ver no mapa" (levando ao pino da ficha) e o Map Genie fica como alternativa.
- Ideias da prévia descartada que ainda servem: dados do mapa num `/mapa.json` com `cap`, como o índice da busca; linha "N pontos de capítulos que você ainda não jogou · Mostrar" por categoria; pinos no mesmo lugar em roda, com número; escolhas salvas em `gta6wiki-mapa`.

## Spoilers por capítulo
Pedido antes do push da etapa 7. O usuário testou e aprovou. Publicado junto com a etapa 7.
- **Escolha:** chip "Cap. X" no cabeçalho (1 a 5 e "Terminei"), salvo no aparelho (`gta6wiki-capitulo`, 6 = terminou). Na home, a linha do tempo faz o mesmo, e os dois andam juntos. Sem escolha, vale o capítulo 1 e nada fica salvo. Ao trocar, aviso rápido "Mostrando conteúdo até o Cap. 2".
- **Como marcar:** fichas com `capituloMin` 2 ou mais; blocos de guia com `aviso.capitulo` (6 = fim do jogo); trechos de texto com `{cap2:Nome}` ou `{cap2:Nome|texto neutro}`; fontes com `capituloMin` quando o título, o assunto ou o endereço citam o capítulo. `spoiler: "historia"` agora é só para o que entrega algo dentro do próprio capítulo 1 (o build recusa nos outros). Capítulos não usam mais `spoiler`.
- **Na página:** o que é de capítulo seguinte vai em `<template>` (`Depois.astro`, `Neutro.astro`), fora da tela e do Ctrl+F. `src/lib/escolha-capitulo.ts` mostra o que já pode e junta o resto numa linha tracejada por grupo ("3 troféus de capítulos que você ainda não jogou · Mostrar"). "Mostrar" vale só para aquela linha, naquela visita. Ao mostrar, cada ficha ganha a etiqueta "Cap. N".
- **Âncoras:** fichas do capítulo 2 em diante usam âncora neutra (`c3-xxxx`, `ancoraNeutra`). Links "Ver" e dos checklists convertem sozinhos (`rotaSegura`). Link direto para item futuro leva à linha recolhida, destacada e fechada.
- **Busca:** o índice tem tudo, com `cap` e `neutro`. Para quem não chegou, item futuro aparece selado (tracejado rosa, selo "Cap. N") e trecho marcado aparece neutro.
- **Título, endereço e descrição** das páginas não mudam com a escolha: nunca citam nada além do capítulo 1.
- **Easter eggs:** seguem selados como antes, em qualquer capítulo.
- **Teste:** o `npm run testar` abre todas as páginas em cada escolha (1 a 5 e Terminei) e acusa nome de capítulo seguinte no texto (inclusive dentro de avisos fechados), nos atributos, ids e links, no título e na descrição. Também confere o índice da busca e a primeira visita (sem capítulo salvo), a linha do tempo, o chip, o "Mostrar" e o aviso. Palavras comuns que são nome de ficha ficam em `COMUNS` no teste.
- **Mudou nos dados:** capítulo 2 passou a ser escondido para quem está no 1 (antes ficava aberto). Duas dúvidas trocaram de id, porque o id tinha nome de missão. Uma ficha de contato perdeu o nome da missão no título.

## Visual novo (publicado em 25/12/2026)
Evolução do visual atual, não um tema novo. Continuam: pôr do sol, Archivo + Inter, claro e escuro, proteção contra spoilers, ids dos checklists, Astro e CSS (sem React nem Tailwind). `PRODUCT.md` tem o público e as regras do produto; `DESIGN.md` descreve o visual novo, com os valores de `src/styles/global.css`.

**Regras:** uma etapa por vez. No fim de cada uma, rodar os testes, mostrar antes e depois (PC e 360 px, claro e escuro) e parar. Commit só com aprovação; push só quando o usuário pedir.

**Prévia aprovada em 25/12/2026:** `.capturas/previa-visual/` (`previa-visual.html` abre no navegador). A pasta não vai para o git. **Cuidado:** `npm run testar` apaga `.capturas/` inteira. Para manter a prévia, rodar com `CAPTURAS=.capturas/testes`.

**Plano em 6 etapas:**
- [x] 1. **Feita e aprovada em 25/12/2026** (antes e depois em `.capturas/etapa-1/`; valores em `src/styles/global.css`). Base: textos em 13, 15, 16, 19 e 24 px, mais o título; cantos de 8 px (itens pequenos), 14 px (cards) e pílula (botões e etiquetas); cabeçalho alinhado ao conteúdo; reação ao mouse e ao clique; toque de 44 px (no menu lateral do PC, só em tela de toque).
- [x] 2. **Feita e aprovada em 25/12/2026**, testada pelo usuário no iPhone (antes e depois em `.capturas/etapa-2/`). Fontes e fichas: botão e painel "N fontes"; ficha em quadro, com rótulo à esquerda e valor à direita; fonte única citada uma vez por tabela; "Confirmar" sem repetir; títulos que dariam spoiler continuam neutros; atualizar "Como ler a wiki".
- [x] 3. **Feita e aprovada em 25/12/2026** (antes e depois em `.capturas/etapa-3/`). Topo e navegação: faixa baixa do pôr do sol com o título nas páginas internas; botão "Nesta página" no celular e atalhos no PC; filtro logo abaixo da abertura, antes dos atalhos; menu lateral rolado até a página atual, sem cortar itens; linha do tempo dos capítulos só na home (5 etapas e "Terminei", sem nomes). Saiu de todas as páginas a faixa "Em que capítulo você está?" com o "Agora não".
- [x] 4. **Feita e aprovada em 25/12/2026**, testada pelo usuário no iPhone (antes e depois em `.capturas/etapa-4/`). Home: capa nova; linha do tempo mantida; 4 destaques em cor cheia (Controles, Polícia, Dinheiro e Checklists); 8 grupos com ícone próprio, em linhas compactas. Saíram "Páginas prontas", "Em construção" e, no PC, o menu lateral da home.
- [x] 5. **Feita e aprovada em 25/12/2026** (antes e depois em `.capturas/etapa-5/`). Checklists: progresso geral no topo, só com números, somando as listas que se fazem uma vez (Primeiras horas, Caçada de easter eggs, Antes de sair do capítulo 2 e Rumo aos 100%: 50 itens). As de uso repetido (`repete` no JSON) têm só o contador delas. "Antes de sair do capítulo 2" fica recolhida até a pessoa chegar lá (`capituloMin`), com as marcas guardadas. "Desmarcar todos os checklists" discreto, no fim da página, com a mesma confirmação e o mesmo "Desfazer". Ids, chave e formato salvos não mudaram.
- [x] 6. **Feita e aprovada em 25/12/2026, testada no iPhone** (cinco páginas em `.capturas/etapa-6/`). Conferência geral das 34 páginas, no PC e em 360 px, em claro e escuro:
  - Corrigido: 14 links "Ver: Ver" de Colecionáveis agora dizem o destino (o modelo recusa esse título); parêntese e vírgula depois de um botão não caem mais sozinhos na linha de baixo; áreas de toque dos links "Ver", do último botão das fichas, da coluna de fontes no tablet e do "Confirmar" dos easter eggs; o foco do teclado não fica mais atrás da barra de atalhos; o texto do filtro de Colecionáveis cabe no campo; o painel de fontes reabre mesmo com Esc e Espaço em seguida.
  - Conferido sem mudança: spoilers do capítulo 1 ao 5, "Terminei" e primeira visita (páginas, busca, "Nesta página" e painel de fontes); contraste; rolagem lateral de 320 a 1280 px; versão com `BASE_PATH`; fontes iguais às do site publicado.
  - `DESIGN.md` e `.impeccable/design.json` refeitos com o visual novo.
  - O `npm run testar` ganhou três conferências: painel de fontes por capítulo, área de toque (360 e 768 px) e teclado (360 e 1280 px).

**Ajustes pedidos depois da prévia:**
- [x] Etapa 2: códigos de até 10 setas em uma linha só em 360 px, sem perder legibilidade.
- [x] Etapa 2: "N fontes" sem contorno nas listas, como texto discreto; nas fichas, igual à prévia. Área de toque confortável nos dois.
- [x] Etapa 3 (conferido na 4; a linha fica sempre na home): linha do tempo dentro da margem em 360 px e também em 320 px.
- [x] Etapa 4: capa no PC sem mancha escura de borda visível atrás do título; escurecido suave e uniforme, em tom de vinho do tema, com contraste de 4,5.
- [x] Etapa 4: capa no celular com o sol em cor viva e sem ficar atrás do título.
- [x] Etapa 4: esconder da home as páginas em construção.
- [x] Etapa 4: as páginas em destaque também continuam nos seus grupos.

**Cores:** só rosa, petróleo, laranja e âmbar, alternados, sem uma cor por grupo. Roxo só nos easter eggs. Todo texto com contraste mínimo de 4,5. Âmbar pode decorar a home; nas fichas, continua só em "Confirmar". Sem brilho, sem degradê em texto e sem animação pesada.

## Capa com imagem e vidro (branch `capa-vidro`)
Aplicada em 25/12/2026 a partir de `capa-nova.patch`, em cima de `c3dcd6b`. **Aprovada pelo usuário em 25/12/2026, testada no iPhone,** e liberada para publicar junto com a barra de baixo (seção seguinte).

- **O que muda:** só a home. Imagem de fundo (`public/capa.webp` e `public/capa-celular.webp`), busca e linha do tempo em vidro, cartão do progresso no PC e cabeçalho solto até rolar. As páginas internas têm o mesmo HTML e as mesmas regras de CSS da `main`.
- **Regra:** vidro só em cima da imagem da capa e no cabeçalho da home antes de rolar (`DESIGN.md`).
- **Decidido pelo usuário:** sombra mais forte de 450 a 719 px, para o contraste chegar a 4,5; vidro sempre, mesmo com "Efeitos de transparência" desligado no Windows; sol aceso de 720 a 1099 px.
- **Sol de 720 a 1099 px** (de 960 px para cima, mudou na `faixa-nova`)**:** a imagem tem enquadramento próprio, em `Capa.astro`. Até 959 px, o sol fica entre a frase e a palmeira. De 960 a 1099 px, fica inteiro ao lado do cartão e acima do título. Antes, caía na sombra do título ou atrás do cartão. Com isso, a sombra mais forte de 960 a 1099 px deixou de ser necessária e saiu. Abaixo de 720 px e a partir de 1100 px, nada mudou.
- **Corrigido no patch:** o cabeçalho fica liso logo ao rolar (com 40 px de folga, o logo caía a 2,1 de contraste); liso também sem JavaScript; reação ao mouse nas peças do cabeçalho; barra do progresso no Firefox.
- **Checklists e capítulo:** o cartão só lê. Ids, chaves e formato salvos não mudaram.
- **Teste:** o contraste da capa e do cabeçalho da home é medido na imagem (`medirNaImagem`), de 320 a 2560 px. Também confere o sol (inteiro, sem nada na frente e com pelo menos 85% da cor original, em 360 e 1280 px e de 720 a 1099 px), o alinhamento da linha do tempo dentro do vidro, o cabeçalho ao rolar e se há vidro fora da capa.
- **Origem das imagens:** `capa.webp` e `capa-celular.webp` são arte própria, desenhadas por código (Python) para este projeto pelo Claude, a pedido do usuário. Não têm foto, material do jogo nem arte de terceiros. Confirmado pelo usuário em 25/12/2026.

## Barra de baixo em pílula (branch `capa-vidro`)
Pedida pelo usuário em 25/12/2026. **Aprovada no mesmo dia, sem contorno, testada no iPhone,** e liberada para publicar junto com a capa.

- **O que muda:** só até 959 px, em todas as páginas. A barra é uma pílula lisa e solta (12 px dos lados, 10 px embaixo, mais a área segura), com a página atual em uma pílula rosa-claro no lugar da linha de cima.
- **Sem contorno (pedido do usuário, 25/12/2026):** a barra se separa da página pela cor e pela sombra. O fundo é `--painel-solto` (`global.css`): branco no claro e `#33252c` no escuro, um tom acima do `--painel`. A borda de 1 px ficou transparente, para não mudar o tamanho e aparecer no alto contraste do sistema. Os outros botões mantêm o contorno.
- **Degradê:** é o `body::after` de `Base.astro`. Esconde o texto que passaria embaixo da barra e não bloqueia o toque.
- **Espaço:** a variável `--barra` (`global.css`) vai da borda da tela até o alto da barra. Saem dela o lugar do aviso rápido, a folga do rodapé e a rolagem por teclado. "Nesta página" mede a barra na hora. Painel de fontes, menu e janelas abrem por cima dela, e o menu ganhou a folga da área segura.
- **PC:** nada muda.
- **Teste:** `testarBarra` passa por todas as páginas, e `testarVoltaDaBarra`, por oito tamanhos de 320 a 959 px, em pé e deitado, com a área segura do iPhone imitada. Outra parte confere o contorno no alto contraste.

## Faixa com imagem e sol em tela larga (branch `faixa-nova`)
Aplicada em 25/12/2026 a partir de `faixa-nova.patch`, em cima de `98e6495`. **Aprovada pelo usuário em 25/12/2026, testada no iPhone:** a faixa nova e a capa com o sol inteiro. Liberada para publicar.

- **Faixa:** o topo das páginas internas usa a mesma cena da capa (`public/faixa.webp`), em um recorte baixo preso à direita. À esquerda, a imagem some no vinho, e uma sombra curta acompanha o título. Sem vidro. A altura é a de antes: 108 px no PC e 62 px no celular, ou 93 px com título de duas linhas.
- **Sol da capa a partir de 960 px:** sempre inteiro, sem o cartão do progresso na frente. Antes, em 1893 px, ele ficava pela metade atrás do cartão. O enquadramento fica no fim de `Capa.astro`:
  - de 960 a 1173 px, a imagem tem tamanho fixo, presa à direita, e o sol fica ao lado do cartão;
  - de 1174 a 1479 px, enquadramento comum, com o sol ainda ao lado do cartão;
  - a partir de 1480 px, a imagem sobe, e o sol fica acima do cartão;
  - a partir de 1480 px, em janela de até 785 px de altura, a capa encolhe junto. O sol fica no meio do espaço entre o cabeçalho e o cartão. O mesmo vale acima de 2560 px de largura. Ali, a sombra do alto da capa vai de 62% para 72% (`--alto`), porque o "GTA 6" do logo caía a 4,29 de contraste.
- **Corrigido no patch:** o sol nas janelas largas e baixas (1600x600, 2048x700 e 2560x600); a folga de 2 a 14 px entre o sol e o cartão em 1120 px e de 1500 a 1559 px; e a faixa com título de duas linhas, que tinha encolhido de 93 para 81 px.
- **Checklists e capítulo:** nada mudou em ids, chaves e formato salvo.
- **Teste:** `testarFaixa` mede o contraste do título na imagem, em todas as páginas internas e em 11 larguras de 320 a 2560 px. `testarTopo` confere a altura exata da faixa. `testarLarguras` confere o sol em todos os tamanhos a partir de 720 px, até 2560 px de largura e com 600 a 1300 px de altura, e se a imagem cobre a capa toda.
- **Origem da imagem:** `faixa.webp` é arte própria, desenhada por código para este projeto pelo Claude, a pedido do usuário, como `capa.webp` e `capa-celular.webp`. Não tem foto, material do jogo nem arte de terceiros. Confirmado pelo usuário em 25/12/2026.

## Como rodar
Se `npm` não for reconhecido, abra um terminal novo (o Node foi instalado em 19/12/2026).

| Comando | O que faz |
|---|---|
| `npm install` | Instala os pacotes (só na primeira vez) |
| `npm run dev` | Site local que atualiza sozinho, em http://localhost:4321 |
| `npm run dev -- --host` | Igual, mas abre também no celular, na mesma rede Wi-Fi |
| `npm run build` | Valida os dados e os tipos e gera o site em `dist/` |
| `npm run testar` | Depois do build: abre tudo no Brave, Chrome ou Edge e salva capturas em `.capturas/` |

## Onde fica cada coisa
- `src/data/*.json`: dados. Cada arquivo novo precisa de um modelo em `src/lib/esquemas.ts` e de uma coleção em `src/content.config.ts`.
- `src/lib/menu.ts`: estrutura completa do site. A página entra no menu quando o arquivo dela passa a existir em `src/pages`.
- `src/lib/texto.ts`: nos JSON, `{bola}` vira botão e `**texto**` vira negrito.
- `src/lib/url.ts`: todo link interno usa `url('/rota/')`, com barra no fim, para funcionar em subpasta.
- Tabelas: usar a classe `.tabela` e `data-titulo` em cada `td`, para virar blocos no celular.

- `src/data/guias.json`: textos das páginas de guia, em seções com blocos (`lista`, `passos`, `cartoes`, `sinais`, `tabela`). Cada seção tem a própria situação. `aviso` põe o bloco atrás do spoiler e `ver` cria um link interno. A página é só `<Guia id="..." />` (`src/layouts/Guia.astro`).
- `src/pages/busca.json.ts`: monta o índice da busca. **Coleção nova precisa entrar aqui** (o teste acusa página sem nenhum item, menos `/como-ler/`). `src/lib/busca.ts` tem as regras da pesquisa.
- `src/lib/progresso.ts`: lê, salva, exporta e importa as marcas dos checklists.
- `ProgressoGeral.astro`: total no topo dos checklists. Reconta quando uma lista dispara o evento `contagem`.
- `src/lib/toast.ts` + `Toast.astro`: aviso rápido (`mostrarToast`). O componente está em `Base.astro`, então vale em todas as páginas. `Modal.astro`: janela que fecha com Esc, X ou toque fora.
- `src/lib/segredos.ts` + `Segredo.astro`: rótulo, linha curta e âncora dos easter eggs, para a página e para a busca.
- `src/lib/trajes.ts`: dicas gerais da página de trajes, usadas também pela busca.
- `src/data/capitulos.json`: um item por capítulo. O campo `numero` já esconde os capítulos seguintes, e o build recusa `spoiler`.
- `src/lib/mapa-externo.ts` + `MapaExterno.astro`: link do mapa externo e a regra de quem ganha o link (`comLugar`, `semLugar`, `mapa` nas seções de guia).
- `src/lib/dados.ts`: `listar('colecao')` devolve os itens na ordem do JSON. Usar no lugar de `getCollection`.
- `Fontes.astro` + `PainelFontes.astro` + `src/lib/fontes.ts`: botão "N fontes" e o painel único da página. `Base.astro` lê o HTML do conteúdo e leva só as fontes citadas nele. Fonte com `capituloMin` aparece com título neutro e link para `/fontes/` até a pessoa chegar ao capítulo.
- `Ficha.astro`: as fontes do alto valem para a ficha toda; linha ou passo com outras fontes tem botão próprio. Em `src/lib/fichas.ts`, `rotulo` dá nome ao resumo ("Efeito", "Onde") e `inteira` deixa uma ficha por linha no PC. Tabela de guia com as mesmas fontes em todas as linhas mostra o botão uma vez, no alto.
- `Faixa.astro`: topo das páginas internas, com a imagem e o `h1`. `Base.astro` põe sozinho em toda página sem `slot="capa"`; usar `h1="..."` quando o título grande for diferente do da aba. Não escrever `<h1>` nas páginas.
- `NestaPagina.astro`: botão do celular e atalhos do PC, com o `Filtro.astro` no slot. `Guia` e `Lista` já montam os dois.
- `Filtro.astro`: procura nas fichas e nas linhas das tabelas da página (Armas, Atividades, Cheats, Códigos, Colecionáveis, Lojas, Troféus e Lista de veículos).
  - Com algo digitado, ficam o título da seção, o cabeçalho da tabela e as linhas que combinam. Os textos do guia somem e **não** são procurados: para eles, há a busca do site.
  - Se nenhuma ficha ou linha da lista combinar, vale o título da seção: "pistola" mostra a tabela "Números: pistolas e revólveres" inteira.
  - A contagem soma fichas e linhas: "13 cheats" só com fichas, "5 resultados" quando há linhas.
  - Sem resultado, diz "Nada encontrado nas listas desta página." e um link, "Buscar por “...” na wiki toda", leva o que foi digitado para `/busca/?q=...`. Ele é sempre igual, para não entregar se há algo recolhido na página.
  - O que está em aviso fechado ou de capítulo futuro não é procurado nem contado. Aberto pela pessoa, passa a ser.
  - O teste (`conferirFiltro`, em `testes/navegador.mjs`) acha sozinho as páginas com filtro e procura cada ficha e cada linha, nos capítulos 1 e "Terminei", em 360 e 1280 px.
- `LinhaDoTempo.astro`: escolha do capítulo na home, dentro da capa.
- `Capa.astro`: capa da home, com a imagem, a busca (celular), o cartão do progresso (PC) e a linha do tempo em vidro. O cabeçalho solto fica em `Base.astro`: a classe `solto` no `<html>` vale só antes de rolar.
- `idsDeUmaVez` (`src/lib/dados.ts`): itens que contam no total do progresso, na capa e em `/checklists/`.
- `Destaques.astro` e `Grupos.astro`: atalhos da home, montados a partir de `src/lib/menu.ts`. Grupo novo no menu precisa de ícone e cor em `Grupos.astro` (sem isso, o build para). Página planejada sem arquivo não aparece.
- `.cheio-rosa`, `.cheio-petroleo`, `.cheio-laranja` e `.cheio-ambar` (`global.css`): cor cheia com a cor certa do texto.
- Em `src/lib/fichas.ts`, `etiquetasEmbaixo` põe as etiquetas sempre abaixo do nome no PC (hoje, Armas e Lista de veículos).
- `Fato`: frase com fontes e "Confirmar". `AvisoRevisao`: aviso no topo enquanto houver item `nao-revisado`. `Situacao`: etiqueta dos itens já revisados.

## Decisões
- **Confirmar:** o campo `duvida` guarda o id de um ponto aberto em `duvidas.json`. Ao resolver um ponto (`resolvida: true`), o build acusa os itens que ainda apontam para ele.
- **Easter eggs:** por pedido do usuário, o nome aparece com o card fechado, e o conteúdo não. O nome curto tira o que está entre parênteses. A linha curta vem do campo `pista`; sem ele, mostra só o tipo, para não entregar a recompensa. Um link direto abre o aviso, menos os da história principal.
- **Busca:** MiniSearch em vez de Pagefind, para levar direto ao item e ignorar acentos.
- **Códigos de fonte:** W5 virou W5a (AlcastHQ), W5b (Dexerto) e W5c (games.gg). "Geral" virou G1 a G6. Ao migrar, trocar cada "Geral" da v1 pelo código certo.
- **Status:** `confirmado` (duas fontes ou mais), `uma-fonte`, `confirmar` e `nao-revisado`. Tudo que vem da v1 entra como `nao-revisado` até a etapa 5.
- **Checklists:** manter a chave `gta6wiki-ck` e os ids `a1`–`a7`, `b1`–`b7`, `c1`–`c6`, `d1`–`d6`, `e1`–`e14`, `f1`–`f8` e `g1`–`g21`. O localStorage é separado por endereço, então as marcações da v1 só passam com exportar/importar. O importar aceita o conteúdo cru dessa chave.
- **Git:** nome e e-mail "noreply" do GitHub configurados só neste projeto, para não expor o e-mail pessoal. Commits só quando o usuário pedir.
- **Tema salvo:** chave `gta6wiki-tema`.
- **Deploy em subpasta:** definir `BASE_PATH` (ex.: `/wiki-gta6`) no build.
- **TypeScript 6**, porque o `@astrojs/check` ainda não aceita o 7.

## Pendências do usuário
- Testar no jogo as dúvidas marcadas como "Teste no jogo" em "Pontos a confirmar" (`/a-confirmar/`), incluindo o **desencalhar barco** (Quadrado, L1 ou R1). O usuário já foi lembrado e preferiu publicar antes. Registrar os resultados como fonte tipo `teste`, T2 em diante.
- **Antes de sair do capítulo 1:** `operacoes-no-capitulo-1` e `habitos-de-foco` (a Dolores pode sumir depois).

## Pendências
- A versão 1 não tem botão de exportar. Se o usuário quiser trazer as marcas dela, acrescentar um em `legado/index.html` (só serve para a cópia aberta no mesmo endereço).
- O npm aponta 5 avisos moderados, todos do `css-what` (usado pelo Astro via `svgo`). A correção sugerida volta para o Astro 5: **não** usar `npm audit fix --force`. Rever quando sair versão nova do Astro.

## Próxima etapa
O visual novo e o filtro estão publicados. A próxima é a:

**Etapa 9: mapa próprio** (ver a seção acima), só quando o usuário voltar a jogar e mandar as capturas. Antes, perguntar se há resultados dos testes de "Pendências do usuário".

No chat, não citar nada do capítulo 3 em diante.
