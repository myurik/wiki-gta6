# Progresso da v2

Para retomar em outra sessão: leia este arquivo e o `CLAUDE.md`, e siga em "Próxima etapa".

**Situação em 19/12/2026:** etapa 1 concluída, com commit local. Etapa 2 concluída, testada pelo usuário no PC e no iPhone e com commit local. Pode começar a etapa 3.

## Pedidos do usuário (valem para todas as etapas)
- Parar ao fim de cada etapa, atualizar este arquivo e mostrar como ver o resultado no navegador.
- O usuário está no **final do capítulo 1**. Até ele avisar, nada da história principal do **capítulo 3 em diante** pode aparecer aberto, **nem nomes de missões**. Vai atrás do botão de spoiler (`<Spoiler nivel="historia">`), com título que não entregue nada. Vale também para as respostas no chat.
- Etapa 6: antes de criar o repositório no GitHub ou publicar, explicar o que será feito e **esperar a aprovação**.
- Etapa 7: começar pelas missões e desbloqueios do **capítulo 2** e pelos **colecionáveis**.

## Etapas
- [x] 1. Base: Node, git, Astro, tema, menu, etiquetas e validação
- [x] 2. Migração dos dados: controles, configurações, trajes, easter eggs, checklists e dúvidas (fontes já migradas)
- [ ] 3. Migração dos guias: as outras seções, com conferência de que nada da v1 se perdeu
- [ ] 4. Busca (MiniSearch) e exportar/importar o progresso dos checklists
- [ ] 5. Checagem dos fatos da v1 na web, começando pelos 14 pontos em aberto de `duvidas.json`
- [ ] 6. Publicação no GitHub Pages (conta `myurik`), só com aprovação
- [ ] 7. Pesquisa: missões do cap. 2 e colecionáveis primeiro; depois secundárias, troféus, armas, veículos e oficinas, lojas, cheats e códigos, dinheiro e atividades, perfil criminal, relacionamento e finais, e missões dos outros capítulos
- [ ] 8. Mapa próprio (Leaflet + SVG), com posições marcadas como exatas ou aproximadas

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

- `src/lib/dados.ts`: `listar('colecao')` devolve os itens na ordem do JSON. Usar no lugar de `getCollection`.
- `Fato`: frase com fontes e "Confirmar". `AvisoRevisao`: aviso no topo enquanto houver item `nao-revisado`. `Situacao`: etiqueta dos itens já revisados.

## Decisões
- **Confirmar:** o campo `duvida` guarda o id de um ponto aberto em `duvidas.json`. Ao resolver um ponto (`resolvida: true`), o build acusa os itens que ainda apontam para ele.
- **Easter eggs:** o título fechado vem do campo `pista`, sem entregar o segredo. Um link direto abre o aviso, menos os da história principal.
- **Busca:** MiniSearch em vez de Pagefind, para levar direto ao item e ignorar acentos.
- **Códigos de fonte:** W5 virou W5a (AlcastHQ), W5b (Dexerto) e W5c (games.gg). "Geral" virou G1 a G6. Ao migrar, trocar cada "Geral" da v1 pelo código certo.
- **Status:** `confirmado` (duas fontes ou mais), `uma-fonte`, `confirmar` e `nao-revisado`. Tudo que vem da v1 entra como `nao-revisado` até a etapa 5.
- **Checklists:** manter a chave `gta6wiki-ck` e os ids `a1`–`a7`, `b1`–`b7`, `c1`–`c6`, `d1`–`d6` e `e1`–`e14`. O localStorage é separado por endereço, então as marcações da v1 só passam com exportar/importar (etapa 4).
- **Git:** nome e e-mail "noreply" do GitHub configurados só neste projeto, para não expor o e-mail pessoal. Commits só quando o usuário pedir.
- **Tema salvo:** chave `gta6wiki-tema`.
- **Deploy em subpasta:** definir `BASE_PATH` (ex.: `/wiki-gta6`) no build.
- **TypeScript 6**, porque o `@astrojs/check` ainda não aceita o 7.

## Pendências
- O npm aponta 5 avisos moderados, todos do `css-what` (usado pelo Astro via `svgo`). A correção sugerida volta para o Astro 5: **não** usar `npm audit fix --force`. Rever quando sair versão nova do Astro.
- Nos furacões, a v1 citava "W5" sem dizer qual dos três guias. Os itens citam W5a, W5b e W5c; separar na etapa 5.
- Conferir na etapa 5: o link da F1 usa a porta 2087, o que é incomum.

## Próxima etapa
**Etapa 3:** migrar os guias que faltam de `legado/index.html`: capítulos e mapa, rotina, Jason e Lucia, dinheiro, crimes, polícia, combate, veículos e mundo. Trocar cada "Geral" pelo código G certo, ligar as dúvidas de `duvidas.json` (premium, entregas, posto, item de cura, dois carros) e pôr o capítulo 3 em diante atrás de `<Spoiler nivel="historia">`.
