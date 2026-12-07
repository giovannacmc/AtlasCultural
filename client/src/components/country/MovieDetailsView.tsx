import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { PlayCircle, Star } from "lucide-react";
import { fetchMovie } from "../../api/movies";
import type { Movie } from "../../types/movie";
import { formatDate, formatRuntime } from "../../utils/format";
import { BackButton, DetailsSection, DetailsSkeleton, InfoChips, InfoRow, PlatformButton } from "./DetailsParts";

type Props = {
  movie: Movie;
  onBack: () => void;
};

export function MovieDetailsView({ movie, onBack }: Props) {
  const image = movie.backdropUrl ?? movie.posterUrl;
  const { data: details, isLoading } = useQuery({
    queryKey: ["movie", movie.id],
    queryFn: () => fetchMovie(movie.id),
  });

  return (
    <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}>
      <BackButton label="Voltar para os filmes" onClick={onBack} />

      {image && (
        <div className="relative overflow-hidden rounded-2xl">
          <img src={image} alt="" className="aspect-video w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-space-950 via-transparent" />
          {details?.trailerUrl && (
            <a
              href={details.trailerUrl}
              target="_blank"
              rel="noreferrer"
              className="absolute inset-0 flex items-center justify-center text-white/90 transition-colors hover:text-cyan-200"
              aria-label="Ver trailer no YouTube"
            >
              <PlayCircle size={56} strokeWidth={1.3} className="drop-shadow-lg transition-transform hover:scale-110" />
            </a>
          )}
        </div>
      )}

      <h3 className="mt-4 font-display text-xl font-bold leading-tight">{movie.title}</h3>

      {movie.originalTitle !== movie.title && <p className="mt-1 text-sm text-white/50">{movie.originalTitle}</p>}

      {details?.tagline && <p className="mt-2 text-sm italic text-cyan-100/70">{details.tagline}</p>}

      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        <span className="inline-flex items-center gap-1 rounded-full bg-cyan-300/15 px-3 py-1 text-cyan-200">
          <Star size={12} fill="currentColor" />
          {movie.rating}
        </span>
        {details ? (
          <InfoChips className="" items={[formatDate(details.releaseDate), formatRuntime(details.runtimeInMinutes), ...details.genres]} />
        ) : (
          movie.year && <span className="rounded-full bg-white/10 px-3 py-1">{movie.year}</span>
        )}
      </div>

      <p className="mt-4 text-sm leading-relaxed text-white/75">
        {movie.overview || "Esse filme ainda não tem sinopse em português."}
      </p>

      {isLoading && <DetailsSkeleton />}

      {details && (
        <>
          <DetailsSection title="Assistir">
            <div className="flex flex-wrap gap-2">
              {details.trailerUrl && <PlatformButton platform="youtube" url={details.trailerUrl} label="Trailer" />}
              {details.links.imdb && <PlatformButton platform="imdb" url={details.links.imdb} />}
              <PlatformButton platform="tmdb" url={details.links.tmdb} />
            </div>
          </DetailsSection>

          {details.streaming.length > 0 && (
            <DetailsSection title="Disponível no Brasil em">
              <a href={details.streamingUrl ?? details.links.tmdb} target="_blank" rel="noreferrer" className="flex flex-wrap gap-2">
                {details.streaming.map((service) => (
                  <img
                    key={service.name}
                    src={service.logoUrl}
                    alt={service.name}
                    title={service.name}
                    className="h-10 w-10 rounded-xl ring-1 ring-white/10 transition-transform hover:scale-110"
                  />
                ))}
              </a>
              <p className="mt-2 text-[11px] text-white/35">Dados de streaming: JustWatch</p>
            </DetailsSection>
          )}

          <DetailsSection title="Ficha">
            <dl>
              {details.directors.length > 0 && <InfoRow label="Direção">{details.directors.join(", ")}</InfoRow>}
              {details.cast.length > 0 && (
                <InfoRow label="Elenco">
                  {details.cast.map((member) => (
                    <span key={member.name} className="block">
                      {member.name}
                      {member.character && <span className="text-white/45"> · {member.character}</span>}
                    </span>
                  ))}
                </InfoRow>
              )}
              {details.releaseDate && <InfoRow label="Lançamento">{formatDate(details.releaseDate)}</InfoRow>}
            </dl>
          </DetailsSection>
        </>
      )}
    </motion.div>
  );
}
