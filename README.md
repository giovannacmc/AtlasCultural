# 🌍 Atlas Cultural

Uma viagem pelo mundo através de filmes e músicas. A página abre com um salto no hiperespaço, desce até a Terra
e deixa você girar o globo 3D e pousar em qualquer país para descobrir os 15 filmes mais famosos produzidos lá
e as 15 músicas mais famosas de artistas de lá, sempre no idioma do país.

## Funcionalidades

- Abertura com efeito de hiperespaço, estrelas cadentes, aurora, órbitas animadas e um mascote de planetinha que segue o mouse com os olhos, cercado por um texto circular girando
- Transição "mergulho no planeta": ao rolar, o texto se desfaz, o planetinha cresce e a Terra aparece por um portal dentro dele. A passagem entre as telas é guiada e dura 2,4 s, com mouse, toque ou teclado
- Botão "Me surpreenda", que sorteia um país que já tem o ranking de músicas pronto, para a lista aparecer na hora
- Globo 3D interativo: girar, passar o mouse, clicar para dar zoom e marcar o local, botões de zoom
- Painel do país com os 15 filmes mais famosos e as 15 músicas mais famosas (prévia de 30 segundos)
- Ficha da música: lançamento, duração, gênero, álbum, composição, texto da Wikipédia sobre a música e o artista,
  links para Spotify, YouTube e Deezer
- Ficha do filme: trailer, direção, elenco, duração, gêneros, onde assistir no Brasil, links para IMDb e TMDB
- Player flutuante com barra de progresso e equalizador. Se a prévia do Deezer expirar, o player pede um link novo sozinho
- Busca unificada de países, filmes e músicas; escolher qualquer resultado leva o globo até o país de origem
- Layout pensado para celular: gaveta arrastável, menos estrelas e globo mais leve em telas pequenas

## Como as listas são montadas

**Filmes:** o TMDB é consultado com `with_origin_country` (apenas filmes produzidos no país),
ordenados pela quantidade de votos, que representa a fama do filme ao longo do tempo. Só entram filmes cujo
idioma original é um dos idiomas oficiais do país.

**Músicas:**

1. **Artistas do país (Wikidata):** pessoas com cidadania no país que nasceram lá ou não têm outra cidadania,
   e bandas formadas lá.
2. **Fama do artista:** soma de três fontes: fãs no Deezer, quantidade de Wikipédias com artigo sobre o artista
   e ouvintes no Last.fm (quando há chave).
3. **Música mais marcante de cada artista:** primeiro as músicas com artigo na Wikipédia em mais idiomas
   (os clássicos), depois as mais ouvidas no Last.fm ou no Deezer. Versões ao vivo e remixes ficam por último.
4. **Idioma:** a letra é buscada no LRCLIB e o idioma é detectado com `franc`. A música só entra se estiver
   em um idioma oficial do país. É isso que tira, por exemplo, músicas em inglês da lista do Japão.
5. **Ordem final:** fama do artista + fama da música, da mais famosa para a menos famosa, uma por artista.

## Tecnologias

**Front:** React, TypeScript, Vite, Tailwind CSS, Framer Motion, TanStack Query, react-globe.gl (Three.js)

**Back:** Node.js, Express 5, TypeScript, Zod

## Arquitetura

```
Atlas_cultural/
├── client/          front-end React
│   └── src/
│       ├── api/         chamadas para o back
│       ├── components/  space, hero, globe, country, search, player
│       ├── contexts/    player de música
│       ├── hooks/
│       └── types/
└── server/          API Express
    ├── data/          rankings de músicas já calculados (music-rankings.json)
    └── src/
        ├── config/
        ├── errors/
        ├── integrations/  TMDB, Deezer, Wikidata, Wikipédia, LRCLIB e Last.fm
        ├── lib/           cache, fetchJson, idiomas, mapInBatches, normalizeText
        ├── middlewares/
        ├── modules/       countries, movies, music, search
        └── scripts/       geração dos rankings de músicas
```

Cada módulo do back segue o fluxo **routes → controller → service**. O service consulta primeiro o cache em memória e só
depois chama a API externa, o que deixa as respostas rápidas e evita estourar o limite das APIs.

## Rotas da API

| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/health` | Verifica se a API está no ar |
| GET | `/api/countries` | Lista os 250 países |
| GET | `/api/countries/:code` | Detalhes de um país (ex.: `BR`) |
| GET | `/api/movies?country=BR` | Os 15 filmes mais famosos produzidos no país |
| GET | `/api/movies/:id` | Ficha completa de um filme |
| GET | `/api/music?country=BR` | As 15 músicas mais famosas de artistas do país |
| GET | `/api/music/ready-countries` | Países que já têm o ranking de músicas calculado |
| GET | `/api/music/tracks/:trackId` | Ficha completa de uma música |
| GET | `/api/music/tracks/:trackId/preview` | Link novo da prévia de 30 s (os do Deezer expiram) |
| GET | `/api/music/artists/:artistId/country` | País de origem de um artista do Deezer |
| GET | `/api/search?q=texto` | Busca países, filmes e músicas |

## Como rodar

Pré-requisito: Node.js 20 ou superior.

### 1. Back-end

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

Variáveis do `.env`:

| Variável | Para que serve |
|---|---|
| `TMDB_TOKEN` | **API Read Access Token** do TMDB (conta grátis em themoviedb.org → Configurações → API). Sem ele, a aba de filmes mostra um aviso. |
| `LASTFM_API_KEY` | Chave grátis do Last.fm (last.fm/api/account/create). Deixa o ranking de fama mais preciso. |

### Rankings de músicas

Montar o ranking de um país leva cerca de um minuto, porque cada letra é conferida. Por isso os rankings
são calculados antes e salvos em `server/data/music-rankings.json`. Assim, quem abre um país recebe as músicas
na hora. Para gerar os que faltam (ou atualizar todos com `-- --all`):

```bash
cd server
npm run rankings
```

O script começa pelos países mais populares, respeita o limite de pedidos do Deezer, tenta de novo os países que
falharem e pode ser interrompido e retomado. Se alguém abrir um país que ainda
não está no arquivo, o servidor calcula na hora e salva o resultado.

### 2. Front-end

Em outro terminal:

```bash
cd client
npm install
npm run dev
```

Abra http://localhost:5173.

## Créditos

- Filmes: [TMDB](https://www.themoviedb.org). This product uses the TMDB API but is not endorsed or certified by TMDB.
- Músicas: [Deezer API](https://developers.deezer.com)
- Ranking de músicas: [Last.fm API](https://www.last.fm/api)
- Artistas e fichas: [Wikidata](https://www.wikidata.org) (CC0) e [Wikipédia](https://www.wikipedia.org) (CC BY-SA)
- Letras para detectar o idioma: [LRCLIB](https://lrclib.net)
- Onde assistir: JustWatch, via TMDB
- Países: [world-countries](https://github.com/mledoze/countries) (ODbL)
- Formato dos países: [world-atlas](https://github.com/topojson/world-atlas)
- Bandeiras: [flag-icons](https://github.com/lipis/flag-icons)
- Fontes: Unbounded e Outfit (Google Fonts, via Fontsource)
