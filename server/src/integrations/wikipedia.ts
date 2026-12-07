import { fetchJson } from "../lib/fetchJson.js";

const PREFERRED_LANGUAGES = ["pt", "en"];

type WikipediaSummaryResponse = {
  extract?: string;
  content_urls?: { desktop: { page: string } };
};

export type WikipediaSummary = {
  text: string;
  url: string;
  language: string;
};

export async function getWikipediaSummary(articles: Record<string, string>): Promise<WikipediaSummary | null> {
  for (const language of PREFERRED_LANGUAGES) {
    const title = articles[language];

    if (!title) {
      continue;
    }

    try {
      const url = `https://${language}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
      const summary = await fetchJson<WikipediaSummaryResponse>(url, {
        headers: { "User-Agent": "AtlasCultural/1.0 (portfolio project)" },
      });

      if (summary.extract && summary.content_urls) {
        return { text: summary.extract, url: summary.content_urls.desktop.page, language };
      }
    } catch {
      continue;
    }
  }

  return null;
}
