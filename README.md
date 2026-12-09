<div align="center">

<img src="docs/screenshots/inicio.png" alt="Tela inicial do Atlas Cultural" width="100%" />

# Atlas Cultural

**Gire o globo, pouse em qualquer país e descubra os filmes e as músicas mais famosos feitos lá.**

[**atlascultural.vercel.app**](https://atlascultural.vercel.app)

![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=flat-square&logo=threedotjs&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-0F172A?style=flat-square&logo=tailwindcss&logoColor=38BDF8)
![Express](https://img.shields.io/badge/Express_5-000000?style=flat-square&logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=flat-square&logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

</div>

## Sobre

O Atlas Cultural é uma viagem pela cultura de 250 países e territórios. A navegação acontece num globo 3D: ao escolher um país, abre-se um painel com os **15 filmes** e as **15 músicas** mais famosos produzidos ali, com trailers, prévias, letras, notas da crítica e onde assistir.

Com uma conta, o visitante ganha um **passaporte cultural** com carimbos dos países explorados, avalia o que viu e ouviu, monta listas e acompanha o que os amigos estão descobrindo.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/globo-filmes.png" alt="Globo com o Brasil selecionado e a lista de filmes" /></td>
    <td width="50%"><img src="docs/screenshots/globo-musicas.png" alt="Globo com o Brasil selecionado e a lista de músicas" /></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/screenshots/filme.png" alt="Página de um filme com trailer e notas" /></td>
  </tr>
</table>

## Destaques

- **Globo 3D interativo** com busca por país, filme ou música e um modo "Me surpreenda".
- **Filmes** com trailer, notas do IMDb, Rotten Tomatoes e Metacritic, elenco e plataformas de streaming no Brasil.
- **Músicas** com prévia de 30 segundos, letra, ficha técnica e links para Spotify, YouTube e Deezer.
- **Rede social** com perfis públicos, avaliações em estrelas, curtidas, seguidores e feed de amigos.
- **Passaporte cultural** com avatar personalizável, carimbos, histórico e listas "Quero ver" e "Quero ouvir".
- **Moderação** com denúncias e painel administrativo com métricas de uso.
- **Responsivo e acessível**, com navegação por teclado, foco visível, áreas de toque adequadas e uma versão mais leve das animações para celulares e computadores modestos.

## Decisões técnicas

**Curadoria por país.** Cada lista prioriza obras realmente produzidas no país e no idioma local. Os artistas vêm do Wikidata, são ordenados por popularidade no Deezer e cada música passa por detecção de idioma a partir da letra. Quando um território tem pouca produção própria, a lista é completada em etapas (coproduções, obras sobre o país e, por fim, obras da região), sempre sinalizadas na interface.

**Desempenho.** O globo deixa de renderizar quando sai da tela e só é carregado depois da animação de abertura. Os rankings de música, caros de calcular, são gerados por script e versionados no repositório. As respostas das APIs externas ficam em cache e as consultas do site são gerenciadas pelo TanStack Query.

**Arquitetura.** Site em React e API em Express publicados juntos na Vercel, no mesmo domínio, com o banco PostgreSQL no Neon. A sessão usa cookie `httpOnly` próprio, sem configuração entre domínios.

**Segurança e privacidade.** Senhas com bcrypt, validação de todas as entradas com Zod, limite de tentativas, verificação de origem nas requisições, confirmação de e-mail e política de privacidade de acordo com a LGPD.

## Tecnologias

| Camada | Ferramentas |
| --- | --- |
| Interface | React 19, TypeScript, Vite, Tailwind CSS 4, Framer Motion, TanStack Query |
| Globo | react-globe.gl, Three.js, TopoJSON |
| Servidor | Node.js, Express 5, Zod, Helmet, Nodemailer |
| Dados | PostgreSQL, Prisma 7 |
| Infraestrutura | Vercel, Neon |

## Créditos

Filmes, pôsteres e trailers: [TMDB](https://www.themoviedb.org). Este produto usa a API do TMDB, mas não é endossado nem certificado pelo TMDB. Onde assistir: [JustWatch](https://www.justwatch.com), via TMDB. Notas: [OMDb API](https://www.omdbapi.com). Músicas: [Deezer](https://developers.deezer.com). Artistas e informações: [Wikidata](https://www.wikidata.org) e [Wikipédia](https://www.wikipedia.org). Letras: [LRCLIB](https://lrclib.net). Mapa: [world-atlas](https://github.com/topojson/world-atlas).

---

<div align="center">

Desenvolvido por **Giovanna Carolina Camargo** &nbsp;·&nbsp; [GitHub](https://github.com/giovannacmc)

</div>
