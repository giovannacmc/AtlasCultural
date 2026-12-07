import type { MovieRatings as Ratings } from "../../types/movie";

type RatingTile = {
  group: string;
  source: string;
  value: string;
  scale: string;
  detail?: string;
  accent: string;
};

const votesFormatter = new Intl.NumberFormat("pt-BR", { notation: "compact", maximumFractionDigits: 1 });

function formatVotes(votes: number) {
  return `${votesFormatter.format(votes)} ${votes === 1 ? "voto" : "votos"}`;
}

function buildTiles(ratings: Ratings): RatingTile[] {
  const tiles: RatingTile[] = [];

  if (ratings.imdb) {
    tiles.push({
      group: "Público",
      source: "IMDb",
      value: ratings.imdb.score.toFixed(1),
      scale: "/10",
      detail: formatVotes(ratings.imdb.votes),
      accent: "text-amber-200",
    });
  }

  if (ratings.rottenTomatoes !== null) {
    tiles.push({
      group: "Crítica",
      source: "Rotten Tomatoes",
      value: String(ratings.rottenTomatoes),
      scale: "%",
      detail: "aprovação dos críticos",
      accent: "text-rose-300",
    });
  }

  if (ratings.metacritic !== null) {
    tiles.push({
      group: "Crítica",
      source: "Metacritic",
      value: String(ratings.metacritic),
      scale: "/100",
      detail: "média dos críticos",
      accent: "text-emerald-300",
    });
  }

  return tiles;
}

export function MovieRatings({ ratings }: { ratings: Ratings | null }) {
  const tiles = ratings ? buildTiles(ratings) : [];

  if (tiles.length === 0) {
    return <p className="mt-3 text-xs text-white/45">Esse filme ainda não tem nota do público nem da crítica.</p>;
  }

  return (
    <dl className="mt-3 grid grid-cols-3 gap-2">
      {tiles.map((tile) => (
        <div key={tile.source} className="flex flex-col rounded-2xl bg-white/5 px-3 py-2.5 ring-1 ring-white/10">
          <dt className="text-[10px] font-semibold uppercase tracking-wider text-white/45">{tile.group}</dt>
          <dd className="mt-1 flex items-baseline gap-0.5">
            <span className={`font-display text-xl font-bold ${tile.accent}`}>{tile.value}</span>
            <span className="text-[11px] text-white/50">{tile.scale}</span>
          </dd>
          <dd className="mt-0.5 text-[11px] font-medium leading-tight text-white/80">{tile.source}</dd>
          {tile.detail && <dd className="text-[10px] leading-tight text-white/40">{tile.detail}</dd>}
        </div>
      ))}
    </dl>
  );
}
