import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { Clapperboard, SatelliteDish } from "lucide-react";
import { useState } from "react";
import { fetchMoviesByCountry } from "../../api/movies";
import type { Country } from "../../types/country";
import type { Movie } from "../../types/movie";
import { MovieDetailsView } from "./MovieDetailsView";
import { SectionTitle } from "./SectionTitle";
import { StatusMessage } from "./StatusMessage";

type Props = {
  country: Country;
  initialMovie?: Movie;
};

function MovieGridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="skeleton aspect-[2/3] animate-shimmer rounded-xl" />
      ))}
    </div>
  );
}

function MovieCard({ movie, position, onClick }: { movie: Movie; position: number; onClick: () => void }) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: position * 0.04 }}
      whileHover={{ y: -6 }}
      onClick={onClick}
      className="group relative aspect-[2/3] overflow-hidden rounded-xl bg-white/5 text-left ring-1 ring-white/10"
    >
      {movie.posterUrl ? (
        <img
          src={movie.posterUrl}
          alt={movie.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
      ) : (
        <span className="flex h-full items-center justify-center p-3 text-center text-sm text-white/60">{movie.title}</span>
      )}
      <span className="absolute inset-0 bg-gradient-to-t from-space-950/90 via-transparent to-transparent" />
      <span className="absolute bottom-1 left-2 font-display text-3xl font-black leading-none text-white/90">{position}</span>
      {movie.origin && ORIGIN_LABELS[movie.origin] && (
        <span className="absolute left-2 top-2 rounded-full bg-violet-500/80 px-2 py-0.5 text-[10px] font-semibold text-white">
          {ORIGIN_LABELS[movie.origin]}
        </span>
      )}
      {movie.ratings?.imdb && (
        <span
          className="absolute right-2 top-2 inline-flex items-baseline gap-1 rounded-full bg-space-950/80 px-2 py-0.5 text-[11px] font-semibold text-amber-200"
          title="Nota do público no IMDb"
        >
          <span className="text-[9px] font-bold text-white/60">IMDb</span>
          {movie.ratings.imdb.score.toFixed(1)}
        </span>
      )}
    </motion.button>
  );
}

const ORIGIN_LABELS: Record<string, string> = {
  about: "Sobre o país",
  region: "Da região",
};

function movieSubtitle(movies: Movie[], countryName: string) {
  const usedFallback = movies.some((movie) => movie.origin && movie.origin !== "local");

  if (!usedFallback) {
    return "Produzidos no país e falados no idioma local, ordenados pelo número de avaliações no TMDB";
  }

  return `${countryName} tem poucos filmes próprios no TMDB, então completamos a lista com coproduções, filmes sobre o país e, se ainda faltar, filmes famosos da região`;
}

export function MovieGrid({ country, initialMovie }: Props) {
  const [openMovie, setOpenMovie] = useState<Movie | null>(initialMovie ?? null);
  const { data: movies, isLoading, error } = useQuery({
    queryKey: ["movies", country.code],
    queryFn: () => fetchMoviesByCountry(country.code),
  });

  if (openMovie) {
    return <MovieDetailsView movie={openMovie} country={country} onBack={() => setOpenMovie(null)} />;
  }

  if (isLoading) {
    return <MovieGridSkeleton />;
  }

  if (error) {
    return <StatusMessage icon={SatelliteDish} text={error.message} />;
  }

  if (!movies?.length) {
    return <StatusMessage icon={Clapperboard} text={`Ainda não encontramos filmes de ${country.name}.`} />;
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div key="grid" exit={{ opacity: 0 }}>
        <SectionTitle
          title={`Os ${movies.length} filmes mais famosos`}
          subtitle={movieSubtitle(movies, country.name)}
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {movies.map((movie, index) => (
            <MovieCard key={movie.id} movie={movie} position={index + 1} onClick={() => setOpenMovie(movie)} />
          ))}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
