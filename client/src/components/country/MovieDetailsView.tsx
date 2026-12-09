import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { fetchMovie } from "../../api/movies";
import type { Country } from "../../types/country";
import type { Movie } from "../../types/movie";
import { formatAgeRating, formatCountryName, formatDate, formatLanguage, formatRuntime } from "../../utils/format";
import type { NewDiscovery } from "../../types/discovery";
import { KnownButton } from "../auth/KnownButton";
import { ReviewSection } from "../reviews/ReviewSection";
import { SaveButton } from "../reviews/SaveButton";
import { BackButton, DetailsSection, DetailsSkeleton, InfoChips, InfoRow, PlatformButton } from "./DetailsParts";
import { MovieRatings } from "./MovieRatings";
import { TrailerPlayer } from "./TrailerPlayer";

type Props = {
  movie: Movie;
  country: Country;
  onBack: () => void;
};

export function MovieDetailsView({ movie, country, onBack }: Props) {
  const item: NewDiscovery = {
    kind: "movie",
    itemId: String(movie.id),
    countryCode: country.code,
    title: movie.title,
    subtitle: movie.year || null,
    imageUrl: movie.posterUrl,
  };
  const image = movie.backdropUrl ?? movie.posterUrl;
  const { data: details, isLoading } = useQuery({
    queryKey: ["movie", movie.id],
    queryFn: () => fetchMovie(movie.id),
  });
  const overview = details?.overview || movie.overview;

  return (
    <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}>
      <BackButton label="Voltar para os filmes" onClick={onBack} />

      <TrailerPlayer
        key={movie.id}
        youtubeId={details?.trailerYoutubeId ?? null}
        language={details?.trailerLanguage ?? null}
        imageUrl={image}
        title={movie.title}
      />

      <h3 className="mt-4 font-display text-xl font-bold leading-tight">{movie.title}</h3>

      {movie.originalTitle !== movie.title && <p className="mt-1 text-sm text-white/50">{movie.originalTitle}</p>}

      {details?.tagline && <p className="mt-2 text-sm italic text-cyan-100/70">{details.tagline}</p>}

      {details ? <MovieRatings ratings={details.ratings} /> : <div className="skeleton mt-3 h-20 animate-shimmer rounded-2xl" />}

      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        {details ? (
          <InfoChips
            className=""
            items={[formatAgeRating(details.ageRating), formatDate(details.releaseDate), formatRuntime(details.runtimeInMinutes), ...details.genres]}
          />
        ) : (
          movie.year && <span className="rounded-full bg-white/10 px-3 py-1">{movie.year}</span>
        )}
      </div>

      <section className="mt-5 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
        <h4 className="font-display text-xs font-semibold text-cyan-200/80">Sinopse</h4>
        <p className="mt-2 text-sm leading-relaxed text-white/80">{overview || "Esse filme ainda não tem sinopse."}</p>
        {details?.overviewLanguage === "en" && (
          <p className="mt-2 text-[11px] text-white/40">Ainda não existe sinopse em português, então mostramos a original em inglês.</p>
        )}
      </section>

      <div className="mt-5 flex flex-wrap gap-2">
        <KnownButton discovery={item} />
        <SaveButton item={item} />
      </div>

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
              {details.countryCodes.length > 0 && (
                <InfoRow label="País de origem">{details.countryCodes.map(formatCountryName).join(", ")}</InfoRow>
              )}
              <InfoRow label="Idioma original">{formatLanguage(details.originalLanguage)}</InfoRow>
              {details.releaseDate && <InfoRow label="Lançamento">{formatDate(details.releaseDate)}</InfoRow>}
              {details.ageRating && <InfoRow label="Classificação">{formatAgeRating(details.ageRating)}</InfoRow>}
            </dl>
          </DetailsSection>
        </>
      )}

      <ReviewSection item={item} />
    </motion.div>
  );
}
