# Atlas Cultural — Roadmap

Viaje pelo mundo através de filmes e músicas. Um globo 3D interativo, um passaporte
cultural que se preenche conforme você explora e recomendações para "visitar" novos países.

## Visão de design: um universo

1. **Abertura no hiperespaço:** a página começa com as estrelas passando em alta
   velocidade, que desaceleram até a velocidade de cruzeiro enquanto o título
   aparece com órbitas, aurora, estrelas cadentes, um texto circular girando e um
   mascote de planetinha que segue o mouse com os olhos. Fontes Unbounded e Outfit.
2. **Mergulho no planeta:** ao rolar, as estrelas aceleram, o texto se desfaz, o
   planetinha vai para o centro e cresce, e a Terra aparece por um portal brilhante
   aberto dentro dele. A passagem é guiada (2,4 s) para a animação aparecer inteira.
3. **Globo interativo:** dá para girar com o mouse ou o dedo. Ao clicar em um
   ponto, a câmera dá zoom até ali, um marcador pulsante mostra o local clicado
   e um painel abre com os filmes e músicas daquela região.
4. **Busca:** uma barra estilo "painel de nave", logo abaixo do globo, para
   pesquisar país, filme ou música. Ao escolher qualquer resultado, o globo voa
   até o país de origem.

### Princípios
- **Animações sempre ligadas**: tudo se mexe suavemente o tempo todo.
- **Leve no celular**: menos estrelas e menos detalhes no globo em telas
  pequenas, imagens otimizadas, partes pesadas carregadas só quando necessárias,
  animações feitas com `transform`/`opacity` (as que a placa de vídeo acelera).
- **Responsivo**: no celular, o painel do país vira uma "gaveta" que sobe de baixo.

## Stack

| Camada | Tecnologias |
|---|---|
| Front | React + TypeScript + Vite, react-globe.gl (Three.js), Framer Motion, TanStack Query, Tailwind |
| Back | Node + Express + TypeScript, Zod (validação) |
| Dados | world-countries (países), world-atlas (formato dos países no globo), flag-icons (bandeiras) |
| APIs | TMDB (filmes), Wikidata + Wikipédia (artistas, clássicos e fichas), LRCLIB (letras para checar o idioma), Last.fm (opcional), Deezer (faixas + prévia de 30s) |
| Banco e conta | Prisma + PostgreSQL, bcrypt, JWT, Nodemailer |
| Próximas etapas | Redis, Vitest + Supertest |
| Deploy (grátis) | Vercel (front), Render (back), Neon (Postgres) |

## Arquitetura do back

| Pasta | Responsabilidade |
|---|---|
| `config/` | Variáveis de ambiente validadas com Zod |
| `lib/` | Ferramentas compartilhadas: cache em memória, `fetchJson`, `mapInBatches`, normalização de texto |
| `integrations/` | Um arquivo por API externa (TMDB, Deezer, Wikidata, Wikipédia, LRCLIB, Last.fm) |
| `scripts/` | `npm run rankings`: calcula e salva os rankings de músicas em `data/` |
| `modules/<módulo>/` | `routes → controller → service` de cada assunto (countries, movies, music, search) |
| `middlewares/` | Tratamento de erros e rota não encontrada |
| `errors/` | `AppError`, o erro "esperado" com status HTTP |

Regra de ouro: **controllers não falam com APIs externas**. Tudo passa pelo `service`,
que consulta primeiro o cache e só depois a integração externa.

---

## Etapa 1 — Fundação (concluída)
- [x] Projeto `client/` + `server/` rodando
- [x] `GET /api/health`
- [x] Lista de países local (pacote world-countries), sem depender de API externa
- [x] Front: abertura com efeito de hiperespaço e título animado
- [x] Front: rolagem que leva até o globo 3D
- [x] Front: globo com os países, clique dá zoom e marca o local

## Etapa 2 — Explorar (concluída)
- [x] Integração TMDB: os 15 filmes mais famosos produzidos no país (`with_origin_country`, ordenados por votos)
- [x] Integração Wikidata: artistas nascidos no país e bandas formadas lá
- [x] Filtro de idioma: letra do LRCLIB + detecção com franc; filmes pelo idioma original do TMDB
- [x] Integração Last.fm (opcional): ouvintes e músicas mais ouvidas de cada artista
- [x] Integração Deezer: faixa, capa e prévia de 30s; ranking atual como alternativa sem Last.fm
- [x] Cache em memória com tempo de expiração + tratamento de erro das APIs
- [x] Front: painel animado ao clicar no país (gaveta no celular), player de prévia de 30s
- [x] Busca unificada: `GET /api/search?q=` procura países, filmes e músicas
- [x] Front: barra de busca com resultados agrupados; filme ou música leva o globo até o país de origem
- [x] `GET /api/music/artists/:artistId/country`: descobre o país de um artista
- [x] Fichas de música (`GET /api/music/tracks/:id`) e de filme com links, créditos e texto da Wikipédia
- [x] Rankings de músicas pré-calculados (`npm run rankings`) para as listas abrirem na hora
- [ ] Trocar o cache em memória por Redis (opcional, quando fizer deploy)

## Etapa 3 — Login e passaporte (concluída)
- [x] Prisma + PostgreSQL (local com `prisma dev`, Neon no deploy)
- [x] Autenticação (JWT em cookie httpOnly, senha com bcrypt, sessões encerradas ao trocar a senha)
- [x] Confirmação de e-mail e "esqueci minha senha" com código por e-mail
- [x] Criador de boneco, que vira a foto do passaporte
- [x] Botão "Já conheço" na ficha da música e do filme (salva o id do Deezer / TMDB + código do país)
- [x] Histórico do usuário: músicas e filmes marcados, em ordem de data
- [x] País vira "visitado" quando o usuário marca algo dele: carimbo no passaporte
- [x] Globo pinta de dourado os países visitados
- [x] Passaporte com foto, nome, idade, países visitados e carimbos animados
- [x] Painel do admin com números de uso
- [x] Política de Privacidade e exclusão de conta

## Etapa 4 — Inteligência
- [ ] Estatísticas: países, continentes, % do mundo explorado, gêneros favoritos
- [ ] Algoritmo de recomendação: pontua países não visitados por
      afinidade de gênero, vizinhança regional e bônus de diversidade
- [ ] Página "Wrapped": seu ano cultural em números, com animações

## Etapa 5 — Polimento
- [ ] Testes de services e rotas (Vitest + Supertest)
- [x] Rate limiting, Helmet e checagem de origem
- [ ] Logs estruturados (pino)
- [ ] Responsivo + acessibilidade básica
- [ ] Deploy + README com GIF, diagrama de arquitetura e decisões técnicas

---

## Ideias extras (se sobrar fôlego)
- Compartilhar passaporte por link público com imagem gerada (OG image)
- "Modo viagem": sorteia um país e monta uma noite com 1 filme + playlist
- Comparar passaporte com o de um amigo

## Créditos obrigatórios
O TMDB exige atribuição: "This product uses the TMDB API but is not endorsed or certified by TMDB."
