import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { fetchTrackDetails } from "../../api/music";
import { usePlayer } from "../../contexts/PlayerContext";
import type { Country } from "../../types/country";
import type { Track } from "../../types/track";
import { formatDate, formatDuration } from "../../utils/format";
import type { NewDiscovery } from "../../types/discovery";
import { KnownButton } from "../auth/KnownButton";
import { ReviewSection } from "../reviews/ReviewSection";
import { SaveButton } from "../reviews/SaveButton";
import { Equalizer } from "../player/Equalizer";
import {
  AboutText,
  BackButton,
  DetailsSection,
  DetailsSkeleton,
  InfoChips,
  InfoRow,
  PlatformButton,
} from "./DetailsParts";

type Props = {
  track: Track;
  country: Country;
  onBack: () => void;
};

export function TrackDetailsView({ track, country, onBack }: Props) {
  const item: NewDiscovery = {
    kind: "song",
    itemId: String(track.id),
    countryCode: country.code,
    title: track.title,
    subtitle: track.artist,
    imageUrl: track.coverUrl,
  };
  const { currentTrack, isPlaying, togglePlay } = usePlayer();
  const { data: details, isLoading } = useQuery({
    queryKey: ["track", track.id],
    queryFn: () => fetchTrackDetails(track.id),
  });

  const isThisTrackPlaying = currentTrack?.id === track.id && isPlaying;

  return (
    <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}>
      <BackButton label="Voltar para as músicas" onClick={onBack} />

      <div className="flex items-end gap-4">
        <div className="relative h-32 w-32 shrink-0 overflow-hidden rounded-2xl shadow-[0_10px_40px_rgb(34_211_238/0.25)] ring-1 ring-white/10">
          <img src={track.coverUrl} alt="" className="h-full w-full object-cover" />
        </div>
        <div className="min-w-0 pb-1">
          <h3 className="font-display text-lg font-bold leading-tight">{track.title}</h3>
          <p className="mt-1 text-sm text-white/60">{track.artist}</p>
          <button
            onClick={() => togglePlay(track)}
            className="mt-3 inline-flex items-center gap-2 rounded-full bg-cyan-300 px-4 py-2 text-xs font-semibold text-space-950 transition-transform active:scale-95"
          >
            {isThisTrackPlaying ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
            {isThisTrackPlaying ? "Pausar prévia" : "Ouvir prévia"}
            {isThisTrackPlaying && <Equalizer isPlaying />}
          </button>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <KnownButton discovery={item} />
        <SaveButton item={item} />
      </div>

      {isLoading && <DetailsSkeleton />}

      {details && (
        <>
          <InfoChips
            items={[formatDate(details.releaseDate), formatDuration(details.durationInSeconds), ...details.genres]}
          />

          <DetailsSection title="Ouvir completa">
            <div className="flex flex-wrap gap-2">
              {details.links.map((link) => (
                <PlatformButton key={link.platform} platform={link.platform} url={link.url} isDirect={link.isDirect} />
              ))}
            </div>
          </DetailsSection>

          <DetailsSection title="Ficha">
            <dl>
              <InfoRow label="Artista">{details.artist}</InfoRow>
              <InfoRow label="Álbum">{details.album}</InfoRow>
              {details.composers.length > 0 && <InfoRow label="Composição">{details.composers.join(", ")}</InfoRow>}
              {details.releaseDate && <InfoRow label="Lançamento">{formatDate(details.releaseDate)}</InfoRow>}
            </dl>
          </DetailsSection>

          {details.aboutSong && (
            <DetailsSection title="Sobre a música">
              <AboutText article={details.aboutSong} />
            </DetailsSection>
          )}

          {details.aboutArtist && (
            <DetailsSection title={`Sobre ${details.artist}`}>
              <AboutText article={details.aboutArtist} />
            </DetailsSection>
          )}
        </>
      )}

      <ReviewSection item={item} />
    </motion.div>
  );
}
