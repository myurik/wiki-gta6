# Wiki GTA 6

Site de fã, em português do Brasil, para consulta rápida enquanto joga. Sem ligação com a Rockstar Games.

**No ar:** https://myurik.github.io/wiki-gta6/

> **Cuidado com spoilers:** no site, eles ficam atrás de um aviso. Nos arquivos deste repositório (`src/data/` e `legado/`), aparecem abertos.

## Rodar no computador
Precisa do Node.js 22.23.4 ou mais novo.

| Comando | O que faz |
|---|---|
| `npm install` | Instala os pacotes (só na primeira vez) |
| `npm run dev` | Abre o site local, em http://localhost:4321 |
| `npm run build` | Valida os dados e gera o site em `dist/` |
| `npm run testar` | Depois do build, confere todas as páginas no navegador |

## Publicar
Todo push na `main` valida, gera e publica o site sozinho (`.github/workflows/publicar.yml`). Se a validação falhar, o site antigo continua no ar.

Para testar como no endereço publicado, defina `BASE_PATH=/wiki-gta6` no build e no teste.

O site pede aos buscadores que não o listem. Para mudar, apague a linha `robots` em `src/layouts/Base.astro`.

## Continuar o projeto
O andamento está em `PROGRESSO.md`, as regras em `CLAUDE.md` e as primeiras fontes em `FONTES.md`.
