import { AppError } from "../errors/AppError.js";
import { fetchJson } from "../lib/fetchJson.js";
import { wait } from "../lib/wait.js";

const WIKIDATA_SPARQL_URL = "https://query.wikidata.org/sparql";
const TIMEOUT_IN_MS = 45000;
const PEOPLE_LIMIT = 80;
const GROUPS_LIMIT = 30;
const PEOPLE_WITHOUT_DEEZER_LIMIT = 40;
const MIN_LINKS_WITHOUT_DEEZER = 3;
const MAX_ATTEMPTS = 3;
const RETRY_DELAY_IN_MS = 1500;

const MUSIC_OCCUPATIONS = [
  "wd:Q177220",
  "wd:Q639669",
  "wd:Q488205",
  "wd:Q2252262",
  "wd:Q753110",
  "wd:Q183945",
  "wd:Q130857",
];

const MUSIC_GROUP_TYPES = ["wd:Q215380", "wd:Q5741069", "wd:Q2088357", "wd:Q9212979", "wd:Q216337"];

type SparqlResponse<Row> = {
  results: {
    bindings: Row[];
  };
};

type SparqlValue = {
  value: string;
};

async function runQuery<Row>(query: string) {
  const url = `${WIKIDATA_SPARQL_URL}?${new URLSearchParams({ query, format: "json" })}`;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      return await fetchJson<SparqlResponse<Row>>(url, {
        headers: {
          Accept: "application/sparql-results+json",
          "User-Agent": "AtlasCultural/1.0 (portfolio project)",
        },
        timeoutInMs: TIMEOUT_IN_MS,
      });
    } catch {
      await wait(RETRY_DELAY_IN_MS * attempt);
    }
  }

  throw new AppError("Não conseguimos descobrir os artistas desse país agora", 502);
}

export async function findCountryId(countryCode: string) {
  const query = `
    SELECT ?country WHERE {
      ?country wdt:P297 "${countryCode}" ;
               wikibase:sitelinks ?links .
    }
    ORDER BY DESC(?links)
    LIMIT 1
  `;

  const response = await runQuery<{ country: SparqlValue }>(query);
  const countryUrl = response.results.bindings[0]?.country.value;

  return countryUrl?.split("/").pop();
}

export type WikidataArtistName = {
  name: string;
  links: number;
};

export type WikidataArtist = {
  deezerId: number;
  name: string;
  links: number;
};

function buildPeopleQuery(countryId: string) {
  return `
    SELECT DISTINCT ?deezerId ?artistLabel ?links WHERE {
      VALUES ?occupation { ${MUSIC_OCCUPATIONS.join(" ")} }
      ?artist wdt:P106 ?occupation ;
              wdt:P27 wd:${countryId} ;
              wdt:P2722 ?deezerId ;
              wikibase:sitelinks ?links .
      FILTER(
        EXISTS { ?artist wdt:P19/wdt:P17 wd:${countryId} } ||
        NOT EXISTS { ?artist wdt:P27 ?otherCountry . FILTER(?otherCountry != wd:${countryId}) }
      )
      SERVICE wikibase:label { bd:serviceParam wikibase:language "en,mul". }
    }
    ORDER BY DESC(?links)
    LIMIT ${PEOPLE_LIMIT}
  `;
}

function buildGroupsQuery(countryId: string) {
  return `
    SELECT DISTINCT ?deezerId ?artistLabel ?links WHERE {
      VALUES ?groupType { ${MUSIC_GROUP_TYPES.join(" ")} }
      ?artist wdt:P31 ?groupType ;
              wdt:P495 wd:${countryId} ;
              wdt:P2722 ?deezerId ;
              wikibase:sitelinks ?links .
      SERVICE wikibase:label { bd:serviceParam wikibase:language "en,mul". }
    }
    ORDER BY DESC(?links)
    LIMIT ${GROUPS_LIMIT}
  `;
}

function buildPeopleWithoutDeezerQuery(countryId: string) {
  return `
    SELECT DISTINCT ?artistLabel ?links WHERE {
      VALUES ?occupation { ${MUSIC_OCCUPATIONS.join(" ")} }
      ?artist wdt:P106 ?occupation ;
              wdt:P27 wd:${countryId} ;
              wikibase:sitelinks ?links .
      FILTER NOT EXISTS { ?artist wdt:P2722 ?deezerId }
      FILTER(?links >= ${MIN_LINKS_WITHOUT_DEEZER})
      SERVICE wikibase:label { bd:serviceParam wikibase:language "en,mul". }
    }
    ORDER BY DESC(?links)
    LIMIT ${PEOPLE_WITHOUT_DEEZER_LIMIT}
  `;
}

function buildBornInQuery(countryId: string) {
  return `
    SELECT DISTINCT ?deezerId ?artistLabel ?links WHERE {
      VALUES ?occupation { ${MUSIC_OCCUPATIONS.join(" ")} }
      ?artist wdt:P106 ?occupation ;
              wdt:P19/wdt:P131* wd:${countryId} ;
              wdt:P2722 ?deezerId ;
              wikibase:sitelinks ?links .
      SERVICE wikibase:label { bd:serviceParam wikibase:language "en,mul". }
    }
    ORDER BY DESC(?links)
    LIMIT ${PEOPLE_LIMIT}
  `;
}

export async function findMusicArtistsBornIn(countryId: string): Promise<WikidataArtist[]> {
  const response = await runQuery<{ deezerId: SparqlValue; artistLabel: SparqlValue; links: SparqlValue }>(
    buildBornInQuery(countryId),
  );

  return response.results.bindings
    .map((row) => ({ deezerId: Number(row.deezerId.value), name: row.artistLabel.value, links: Number(row.links.value) }))
    .filter((artist) => Number.isInteger(artist.deezerId));
}

export async function findMusicArtistsWithoutDeezer(countryId: string): Promise<WikidataArtistName[]> {
  const response = await runQuery<{ artistLabel: SparqlValue; links: SparqlValue }>(
    buildPeopleWithoutDeezerQuery(countryId),
  );

  return response.results.bindings
    .map((row) => ({ name: row.artistLabel.value, links: Number(row.links.value) }))
    .filter((artist) => !/^Qd+$/.test(artist.name));
}

export async function findMusicArtists(countryId: string): Promise<WikidataArtist[]> {
  type Row = { deezerId: SparqlValue; artistLabel: SparqlValue; links: SparqlValue };

  const [people, groups] = await Promise.all([
    runQuery<Row>(buildPeopleQuery(countryId)),
    runQuery<Row>(buildGroupsQuery(countryId)),
  ]);

  const artistsById = new Map<number, WikidataArtist>();

  for (const row of [...people.results.bindings, ...groups.results.bindings]) {
    const deezerId = Number(row.deezerId.value);

    if (Number.isInteger(deezerId) && !artistsById.has(deezerId)) {
      artistsById.set(deezerId, { deezerId, name: row.artistLabel.value, links: Number(row.links.value) });
    }
  }

  return [...artistsById.values()];
}

export async function findArtistCountryCode(deezerArtistId: number) {
  const query = `
    SELECT ?code WHERE {
      ?artist wdt:P2722 "${deezerArtistId}" .
      OPTIONAL { ?artist wdt:P495 ?origin . ?origin wdt:P297 ?originCode . }
      OPTIONAL { ?artist wdt:P19 ?birthPlace . ?birthPlace wdt:P17 ?birthCountry . ?birthCountry wdt:P297 ?birthCode . }
      OPTIONAL { ?artist wdt:P27 ?citizenship . ?citizenship wdt:P297 ?citizenshipCode . }
      BIND(COALESCE(?originCode, ?birthCode, ?citizenshipCode) AS ?code)
      FILTER(BOUND(?code))
    }
    LIMIT 1
  `;

  const response = await runQuery<{ code: SparqlValue }>(query);
  return response.results.bindings[0]?.code.value ?? null;
}

export type WikidataSong = {
  deezerArtistId: number;
  title: string;
  links: number;
  language: string | null;
};

export async function findFamousSongs(deezerArtistIds: number[]): Promise<WikidataSong[]> {
  const ids = deezerArtistIds.map((id) => `"${id}"`).join(" ");
  const query = `
    SELECT ?deezerId ?songLabel ?links ?language WHERE {
      VALUES ?deezerId { ${ids} }
      VALUES ?songType { wd:Q7366 wd:Q134556 wd:Q105543609 wd:Q2188189 }
      ?performer wdt:P2722 ?deezerId .
      ?song wdt:P175 ?performer ;
            wdt:P31 ?songType ;
            wikibase:sitelinks ?links .
      OPTIONAL { ?song wdt:P407 ?languageItem . ?languageItem wdt:P220 ?language . }
      SERVICE wikibase:label { bd:serviceParam wikibase:language "en,mul". }
    }
    ORDER BY DESC(?links)
  `;

  type Row = { deezerId: SparqlValue; songLabel: SparqlValue; links: SparqlValue; language?: SparqlValue };
  const response = await runQuery<Row>(query);
  const songsByKey = new Map<string, WikidataSong>();

  for (const row of response.results.bindings) {
    const song = {
      deezerArtistId: Number(row.deezerId.value),
      title: row.songLabel.value,
      links: Number(row.links.value),
      language: row.language?.value ?? null,
    };
    const key = `${song.deezerArtistId}:${song.title}`;

    const savedSong = songsByKey.get(key);

    if (!savedSong) {
      songsByKey.set(key, song);
    } else if (savedSong.language !== song.language) {
      savedSong.language = null;
    }
  }

  return [...songsByKey.values()];
}

export type WikidataSongDetails = {
  releaseDate: string | null;
  composers: string[];
  genres: string[];
  spotifyId: string | null;
  youtubeId: string | null;
  articles: Record<string, string>;
};

function splitList(value?: SparqlValue) {
  return value?.value ? value.value.split("|") : [];
}

function buildArticles(row: { ptArticle?: SparqlValue; enArticle?: SparqlValue }) {
  const articles: Record<string, string> = {};

  if (row.ptArticle) {
    articles.pt = row.ptArticle.value;
  }

  if (row.enArticle) {
    articles.en = row.enArticle.value;
  }

  return articles;
}

const ARTICLE_PATTERNS = `
  OPTIONAL { ?ptPage schema:about ?item ; schema:isPartOf <https://pt.wikipedia.org/> ; schema:name ?ptTitle . }
  OPTIONAL { ?enPage schema:about ?item ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ?enTitle . }
`;

export async function findSongDetails(deezerArtistId: number, title: string): Promise<WikidataSongDetails | null> {
  const query = `
    SELECT ?item (MIN(?date) AS ?releaseDate) (SAMPLE(?ptTitle) AS ?ptArticle) (SAMPLE(?enTitle) AS ?enArticle)
           (SAMPLE(?spotify) AS ?spotifyId) (SAMPLE(?youtube) AS ?youtubeId)
           (GROUP_CONCAT(DISTINCT ?composerName; separator="|") AS ?composers)
           (GROUP_CONCAT(DISTINCT ?genreName; separator="|") AS ?genres)
    WHERE {
      ?performer wdt:P2722 "${deezerArtistId}" .
      ?item wdt:P175 ?performer ;
            rdfs:label ?label .
      FILTER(LCASE(STR(?label)) = ${JSON.stringify(title.toLowerCase())})
      OPTIONAL { ?item wdt:P577 ?date . }
      OPTIONAL { ?item wdt:P2207 ?spotify . }
      OPTIONAL { ?item wdt:P1651 ?youtube . }
      OPTIONAL { ?item wdt:P86|wdt:P676 ?composer . ?composer rdfs:label ?composerName . FILTER(LANG(?composerName) = "en") }
      OPTIONAL { ?item wdt:P136 ?genre . ?genre rdfs:label ?genreName . FILTER(LANG(?genreName) = "pt") }
      ${ARTICLE_PATTERNS}
    }
    GROUP BY ?item
    LIMIT 1
  `;

  type Row = {
    releaseDate?: SparqlValue;
    spotifyId?: SparqlValue;
    youtubeId?: SparqlValue;
    composers?: SparqlValue;
    genres?: SparqlValue;
    ptArticle?: SparqlValue;
    enArticle?: SparqlValue;
  };

  const response = await runQuery<Row>(query);
  const row = response.results.bindings[0];

  if (!row) {
    return null;
  }

  return {
    releaseDate: row.releaseDate?.value.slice(0, 10) ?? null,
    composers: splitList(row.composers),
    genres: splitList(row.genres),
    spotifyId: row.spotifyId?.value ?? null,
    youtubeId: row.youtubeId?.value ?? null,
    articles: buildArticles(row),
  };
}

export async function findArtistArticles(deezerArtistId: number) {
  const query = `
    SELECT (SAMPLE(?ptTitle) AS ?ptArticle) (SAMPLE(?enTitle) AS ?enArticle) WHERE {
      ?item wdt:P2722 "${deezerArtistId}" .
      ${ARTICLE_PATTERNS}
    }
  `;

  const response = await runQuery<{ ptArticle?: SparqlValue; enArticle?: SparqlValue }>(query);
  const row = response.results.bindings[0];
  return row ? buildArticles(row) : {};
}
