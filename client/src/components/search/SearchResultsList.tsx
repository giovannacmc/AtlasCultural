import { ChevronRight, Film, Loader2, MapPin, Music2, Users } from "lucide-react";
import type { ReactNode } from "react";
import type { Country } from "../../types/country";
import type { Movie } from "../../types/movie";
import type { Person } from "../../types/profile";
import type { SearchResults } from "../../types/search";
import type { Track } from "../../types/track";
import { AvatarBubble } from "../avatar/AvatarBubble";
import { Flag } from "../Flag";

type Props = {
  results: SearchResults;
  pendingKey: string | null;
  onCountryClick: (country: Country) => void;
  onMovieClick: (movie: Movie) => void;
  onTrackClick: (track: Track) => void;
  onPersonClick: (person: Person) => void;
};

function ResultGroup({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return (
    <div className="py-2">
      <p className="flex items-center gap-2 px-4 pb-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-cyan-200/70">
        {icon}
        {title}
      </p>
      {children}
    </div>
  );
}

function ResultButton({ isPending, onClick, children }: { isPending: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      disabled={isPending}
      className="group flex w-full items-center gap-3 px-4 py-2 text-left transition-colors hover:bg-white/10"
    >
      {children}
      <span className="flex items-center gap-1 text-xs text-white/40 transition-colors group-hover:text-cyan-200">
        {isPending ? <Loader2 size={14} className="animate-spin" /> : <MapPin size={14} />}
        <span className="hidden sm:inline">{isPending ? "Localizando…" : "Ir até lá"}</span>
      </span>
    </button>
  );
}

function ResultText({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <span className="min-w-0 flex-1">
      <span className="block truncate text-sm">{title}</span>
      <span className="block truncate text-xs text-white/50">{subtitle}</span>
    </span>
  );
}

export function SearchResultsList({
  results,
  pendingKey,
  onCountryClick,
  onMovieClick,
  onTrackClick,
  onPersonClick,
}: Props) {
  const hasNoResults =
    !results.countries.length && !results.movies.length && !results.tracks.length && !results.people.length;

  if (hasNoResults) {
    return <p className="px-4 py-6 text-center text-sm text-white/50">Nada encontrado nessa galáxia.</p>;
  }

  return (
    <div className="divide-y divide-white/5">
      {results.countries.length > 0 && (
        <ResultGroup title="Países" icon={<MapPin size={12} />}>
          {results.countries.map((country) => (
            <ResultButton key={country.code} isPending={false} onClick={() => onCountryClick(country)}>
              <Flag code={country.code} className="text-2xl" />
              <ResultText title={country.name} subtitle={country.region} />
            </ResultButton>
          ))}
        </ResultGroup>
      )}

      {results.movies.length > 0 && (
        <ResultGroup title="Filmes" icon={<Film size={12} />}>
          {results.movies.map((movie) => (
            <ResultButton key={movie.id} isPending={pendingKey === `movie-${movie.id}`} onClick={() => onMovieClick(movie)}>
              {movie.posterUrl ? (
                <img src={movie.posterUrl} alt="" className="h-12 w-8 rounded object-cover" loading="lazy" />
              ) : (
                <span className="flex h-12 w-8 items-center justify-center rounded bg-white/10">
                  <Film size={14} />
                </span>
              )}
              <ResultText title={movie.title} subtitle={movie.year} />
            </ResultButton>
          ))}
        </ResultGroup>
      )}

      {results.tracks.length > 0 && (
        <ResultGroup title="Músicas" icon={<Music2 size={12} />}>
          {results.tracks.map((track) => (
            <ResultButton key={track.id} isPending={pendingKey === `track-${track.id}`} onClick={() => onTrackClick(track)}>
              <img src={track.coverUrl} alt="" className="h-10 w-10 rounded-md object-cover" loading="lazy" />
              <ResultText title={track.title} subtitle={track.artist} />
            </ResultButton>
          ))}
        </ResultGroup>
      )}

      {results.people.length > 0 && (
        <ResultGroup title="Pessoas" icon={<Users size={12} />}>
          {results.people.map((person) => (
            <button
              key={person.id}
              onClick={() => onPersonClick(person)}
              className="group flex w-full items-center gap-3 px-4 py-2 text-left transition-colors hover:bg-white/10"
            >
              <AvatarBubble avatar={person.avatar} name={person.name} />
              <ResultText title={person.name} subtitle={`@${person.username}`} />
              <span className="flex items-center gap-1 text-xs text-white/40 transition-colors group-hover:text-cyan-200">
                <span className="hidden sm:inline">Ver perfil</span>
                <ChevronRight size={14} />
              </span>
            </button>
          ))}
        </ResultGroup>
      )}
    </div>
  );
}
