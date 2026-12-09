<div align="center">

<img src="docs/screenshots/inicio.png" alt="Tela inicial do Atlas Cultural" width="100%" />

# Atlas Cultural

**Gire o globo, pouse em qualquer país e descubra os filmes e as músicas mais famosos feitos lá.**

[**Acessar o site**](https://atlascultural.vercel.app) &nbsp;·&nbsp; [Funcionalidades](#funcionalidades) &nbsp;·&nbsp; [Como funciona](#como-os-filmes-e-as-músicas-são-escolhidos) &nbsp;·&nbsp; [Rodar localmente](#rodando-localmente)

![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-0F172A?style=flat-square&logo=tailwindcss&logoColor=38BDF8)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=flat-square&logo=threedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?style=flat-square&logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=flat-square&logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

</div>

---

## Sobre o projeto

O Atlas Cultural é uma viagem pela cultura de 250 países e territórios. Em vez de listas e menus, a navegação acontece num globo 3D: você gira o planeta, escolhe um país e abre um painel com os **15 filmes** e as **15 músicas** mais famosos produzidos ali.

Cada filme traz trailer, sinopse, notas do público e da crítica e onde assistir no Brasil. Cada música toca uma prévia de 30 segundos, com letra, informações do artista e links para as plataformas. Quem cria uma conta ganha um **passaporte cultural**, com carimbos dos países visitados, e pode avaliar, seguir amigos e montar listas, num estilo parecido com o do Letterboxd.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/globo-filmes.png" alt="Globo com o Brasil selecionado e a lista de filmes" /></td>
    <td width="50%"><img src="docs/screenshots/globo-musicas.png" alt="Globo com o Brasil selecionado e a lista de músicas" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Os filmes mais famosos de cada país</sub></td>
    <td align="center"><sub>As músicas mais famosas, com prévia para ouvir</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/screenshots/filme.png" alt="Página de um filme com trailer e notas" /></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><sub>Página do filme com trailer, notas do IMDb, Rotten Tomatoes e Metacritic</sub></td>
  </tr>
</table>

## Funcionalidades

### Explorar
- **Globo 3D interativo** com os 250 países e territórios, animações contínuas e destaque dos países já visitados.
- **Busca** por país, filme ou música, com resultados agrupados.
- **Me surpreenda**: sorteia um país e já abre as músicas dele.
- **Mini player** que continua tocando enquanto você navega.

### Filmes
- Os 15 filmes mais avaliados de cada país, com limite de animações para a lista não virar só desenho.
- Trailer embutido, com preferência pelo áudio em português e legenda no idioma do navegador, e um botão para ampliar.
- Notas do **IMDb** (público), do **Rotten Tomatoes** e do **Metacritic** (crítica).
- Sinopse, elenco, direção, classificação indicativa, idioma original e onde assistir no Brasil.

### Músicas
- As 15 músicas mais famosas de artistas do país, priorizando as cantadas no idioma local.
- Prévia de 30 segundos, letra, ficha da música, textos da Wikipédia sobre a canção e o artista.
- Links diretos para Spotify, YouTube e Deezer.

### Comunidade
- **Passaporte cultural** com monstrinho personalizável, carimbos por país, histórico e estatísticas.
- **Avaliações** de meia em meia estrela, com texto opcional e aviso de spoiler.
- **Listas** "Quero ver" e "Quero ouvir".
- **Perfil público** com @ próprio, carimbos e últimas avaliações, com link para compartilhar.
- **Seguir pessoas**, **curtir avaliações** e um **feed** com o que os amigos andam avaliando.
- **Denúncias** de avaliações, revisadas pela administração.

### Administração
- Painel restrito com usuários, atividade, cadastros por dia, países mais carimbados e fila de denúncias.

## Como os filmes e as músicas são escolhidos

Montar uma lista justa para cada país é a parte mais delicada do projeto. As regras abaixo tentam mostrar o que é realmente **de** cada lugar, sem deixar nenhum país vazio.

**Filmes** (dados do TMDB)
1. Filmes cujo país de origem é aquele país, falados no idioma local, ordenados pelo número de avaliações. Coproduções com Hollywood ficam de fora nessa etapa.
2. Se faltarem filmes, entram produções do país em outros idiomas e coproduções.
3. Se ainda faltarem, entram filmes **sobre** o país, marcados com a etiqueta "Sobre o país".
4. Para territórios quase sem cinema próprio, a lista é completada com os filmes mais famosos dos vizinhos da mesma região, marcados como "Da região".

**Músicas** (dados do Wikidata e do Deezer)
1. Artistas com cidadania no país são buscados no Wikidata e ordenados por popularidade (fãs no Deezer e presença na Wikipédia).
2. De cada artista, entra a música mais conhecida que seja cantada no idioma local, identificado pela letra.
3. Para territórios e países com pouca informação, entram também artistas **nascidos** ali e artistas encontrados pelo nome no Deezer.
4. Se ainda faltarem, a lista é completada com músicas de playlists do país no Deezer, marcadas como "Ouvida no país".
5. Para territórios quase sem música registrada, entram as músicas mais famosas dos vizinhos da mesma região, marcadas como "Da região".

Como esse cálculo consulta vários serviços e leva alguns minutos, os rankings de música ficam salvos em `server/data/music-rankings.json` e são atualizados pelo script `npm run rankings`.

## Tecnologias

| Camada | Ferramentas |
| --- | --- |
| **Interface** | React 19, TypeScript, Vite, Tailwind CSS 4, Framer Motion, TanStack Query |
| **Globo** | react-globe.gl, Three.js, TopoJSON |
| **Servidor** | Node.js, Express 5, Zod, Helmet, express-rate-limit |
| **Banco de dados** | PostgreSQL com Prisma 7 |
| **Autenticação** | JWT em cookie `httpOnly`, senhas com bcrypt, códigos de verificação por e-mail (Nodemailer) |
| **Hospedagem** | Vercel (site e funções), Neon (PostgreSQL) |
| **Qualidade** | TypeScript estrito e Oxlint |

## Arquitetura

```mermaid
flowchart LR
    U[Navegador] --> S[Site React<br/>client/]
    S -->|/api| A[API Express<br/>server/]
    A --> DB[(PostgreSQL)]
    A --> TMDB[TMDB]
    A --> OMDB[OMDb]
    A --> DZ[Deezer]
    A --> WD[Wikidata e Wikipédia]
    A --> LR[LRCLIB]
```

Na Vercel, o site e a API ficam no mesmo endereço: a pasta `client` vira o site estático e a API roda como uma função em `/api`. Assim o login funciona com um cookie do próprio site, sem configuração entre domínios.

```
Atlas_cultural/
├── api/                 # entrada da API na Vercel
├── client/              # site em React
│   └── src/
│       ├── api/         # chamadas para o servidor
│       ├── components/  # globo, painéis, passaporte, perfil, avaliações...
│       ├── contexts/    # login, player e perfil
│       └── hooks/
├── server/              # API em Express
│   ├── data/            # rankings de música já calculados
│   ├── prisma/          # modelo do banco e migrações
│   └── src/
│       ├── integrations/  # TMDB, OMDb, Deezer, Wikidata, Wikipédia, LRCLIB
│       ├── modules/       # auth, filmes, músicas, avaliações, perfis, admin...
│       └── scripts/       # geração dos rankings de música
└── vercel.json
```

## Rodando localmente

### Pré-requisitos
- [Node.js](https://nodejs.org) 22 ou mais recente
- Uma chave de leitura do [TMDB](https://www.themoviedb.org/settings/api) (gratuita)
- Opcional: uma chave do [OMDb](https://www.omdbapi.com/apikey.aspx) para as notas do IMDb, Rotten Tomatoes e Metacritic

### Passo a passo

```bash
git clone https://github.com/giovannacmc/AtlasCultural.git
cd AtlasCultural

cd server
cp .env.example .env      # preencha as chaves (veja a tabela abaixo)
npm install
npm run db:start          # sobe um PostgreSQL local com o Prisma
npm run db:deploy         # cria as tabelas
npm run dev               # API em http://localhost:3333
```

Em outro terminal:

```bash
cd client
npm install
npm run dev               # site em http://localhost:5173
```

Sem configuração de e-mail, os códigos de verificação aparecem no terminal do servidor.

### Variáveis de ambiente (`server/.env`)

| Variável | Obrigatória | Para que serve |
| --- | :---: | --- |
| `DATABASE_URL` | sim | Endereço do PostgreSQL |
| `DATABASE_URL_UNPOOLED` | não | Endereço direto do banco, usado nas migrações em produção |
| `JWT_SECRET` | sim | Texto aleatório com 32 caracteres ou mais, usado para assinar o login |
| `TMDB_TOKEN` | sim | Token de leitura do TMDB |
| `OMDB_API_KEY` | não | Notas do IMDb, Rotten Tomatoes e Metacritic |
| `ADMIN_EMAIL` | não | E-mail da conta que acessa o painel de administração, depois de confirmado |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` | não | Envio dos códigos por e-mail |
| `LASTFM_API_KEY` | não | Fonte extra de popularidade para os rankings de música |
| `CLIENT_URL` | não | Endereço do site em desenvolvimento (padrão `http://localhost:5173`) |

### Scripts úteis

| Pasta | Comando | O que faz |
| --- | --- | --- |
| `server` | `npm run dev` | Inicia a API com recarga automática |
| `server` | `npm run db:start` | Sobe o PostgreSQL local |
| `server` | `npm run db:migrate` | Cria uma nova migração a partir do `schema.prisma` |
| `server` | `npm run rankings` | Recalcula os rankings de música que estão vazios ou incompletos |
| `server` | `npm run typecheck` | Confere os tipos |
| `client` | `npm run dev` | Inicia o site |
| `client` | `npm run build` | Gera a versão de produção |
| `client` | `npm run lint` | Roda o Oxlint |

## Publicação

O projeto está pronto para a Vercel com o `vercel.json` da raiz:

1. Importe o repositório na Vercel com a predefinição **Other** e a pasta raiz `./`.
2. Em **Storage**, crie um banco **Neon** e conecte ao projeto. Ele cria `DATABASE_URL` e `DATABASE_URL_UNPOOLED`.
3. Cadastre as demais variáveis de ambiente.
4. A cada deploy, a Vercel instala as dependências, aplica as migrações do banco e publica o site.

## Segurança e privacidade

- Senhas guardadas apenas com hash bcrypt; sessão em cookie `httpOnly` e `secure`.
- Limite de tentativas no login, no envio de códigos e na API.
- Requisições que alteram dados só são aceitas vindas do próprio site.
- Validação de todas as entradas com Zod.
- Política de privacidade dentro do site, seguindo a LGPD, e exclusão de conta a qualquer momento.

## Créditos dos dados

- Filmes, pôsteres e trailers: [TMDB](https://www.themoviedb.org). Este produto usa a API do TMDB, mas não é endossado nem certificado pelo TMDB.
- Onde assistir: [JustWatch](https://www.justwatch.com), por meio do TMDB.
- Notas do IMDb, Rotten Tomatoes e Metacritic: [OMDb API](https://www.omdbapi.com).
- Músicas e prévias: [Deezer](https://developers.deezer.com).
- Artistas, países e informações das músicas: [Wikidata](https://www.wikidata.org) e [Wikipédia](https://www.wikipedia.org).
- Letras: [LRCLIB](https://lrclib.net).
- Contornos dos países: [world-atlas](https://github.com/topojson/world-atlas).

---

<div align="center">

Feito por **Giovanna Carolina Camargo** &nbsp;·&nbsp; [GitHub](https://github.com/giovannacmc)

</div>
