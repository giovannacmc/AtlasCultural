import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ChevronRight, Headphones, Pause, Play, SatelliteDish } from "lucide-react";
import { useState } from "react";
import { fetchMusicByCountry } from "../../api/music";
import { usePlayer } from "../../contexts/PlayerContext";
import type { Country } from "../../types/country";
import type { Track } from "../../types/track";
import { Equalizer } from "../player/Equalizer";
import { SectionTitle } from "./SectionTitle";
import { StatusMessage } from "./StatusMessage";
import { TrackDetailsView } from "./TrackDetailsView";

function TrackListSkeleton() {
  return (
    <div>
      <p className="mb-4 text-xs text-white/50">
        Carregando as músicas mais famosas do país…
      </p>
      <div className="space-y-2">
        {Array.from({ length: 7 }, (_, index) => (
          <div key={index} className="skeleton h-14 animate-shimmer rounded-xl" />
        ))}
      </div>
    </div>
  );
}

type TrackRowProps = {
  track: Track;
  position: number;
  onOpen: () => void;
};

const TRACK_LABELS: Record<string, string> = {
  about: "Ouvida no país",
  region: "Da região",
};

function TrackRow({ track, position, onOpen }: TrackRowProps) {
  const { currentTrack, isPlaying, togglePlay } = usePlayer();
  const isCurrent = currentTrack?.id === track.id;
  const isThisTrackPlaying = isCurrent && isPlaying;

  return (
    <motion.li
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: position * 0.03 }}
      className={`group flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-white/10 ${isCurrent ? "bg-white/10" : ""}`}
    >
      <span className="flex w-6 justify-center font-display text-xs font-bold text-white/40">
        {isCurrent ? <Equalizer isPlaying={isPlaying} /> : position}
      </span>
      <button
        onClick={() => togglePlay(track)}
        aria-label={isThisTrackPlaying ? "Pausar" : "Tocar prévia"}
        className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg"
      >
        <img src={track.coverUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
        <span className="absolute inset-0 flex items-center justify-center bg-space-950/60 opacity-0 transition-opacity group-hover:opacity-100">
          {isThisTrackPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
        </span>
      </button>
      <button onClick={onOpen} className="flex min-w-0 flex-1 items-center gap-2 text-left">
        <span className="min-w-0 flex-1">
          <span className={`block truncate text-sm font-medium ${isCurrent ? "text-cyan-200" : ""}`}>{track.title}</span>
          <span className="flex items-center gap-1.5 text-xs text-white/50">
            <span className="truncate">{track.artist}</span>
            {track.origin && TRACK_LABELS[track.origin] && (
              <span className="shrink-0 rounded-full bg-violet-500/25 px-1.5 py-px text-[10px] font-semibold text-violet-100">
                {TRACK_LABELS[track.origin]}
              </span>
            )}
          </span>
        </span>
        <ChevronRight size={16} className="shrink-0 text-white/30 transition-transform group-hover:translate-x-1 group-hover:text-white/70" />
      </button>
    </motion.li>
  );
}

export function TrackList({ country }: { country: Country }) {
  const [openTrack, setOpenTrack] = useState<Track | null>(null);
  const { data: tracks, isLoading, error } = useQuery({
    queryKey: ["music", country.code],
    queryFn: () => fetchMusicByCountry(country.code),
  });

  if (openTrack) {
    return <TrackDetailsView track={openTrack} country={country} onBack={() => setOpenTrack(null)} />;
  }

  if (isLoading) {
    return <TrackListSkeleton />;
  }

  if (error) {
    return <StatusMessage icon={SatelliteDish} text={error.message} />;
  }

  if (!tracks?.length) {
    return <StatusMessage icon={Headphones} text={`Ainda não encontramos músicas de artistas de ${country.name}.`} />;
  }

  return (
    <div>
      <SectionTitle
        title={`As ${tracks.length} músicas mais famosas`}
        subtitle={
          tracks.some((track) => track.origin && track.origin !== "local")
            ? `Primeiro, artistas de ${country.name}. Como achamos poucos, completamos com músicas ouvidas no país e, se ainda faltar, da região`
            : "De artistas do país, cantadas no idioma local. Toque em uma para ver os detalhes"
        }
      />
      <ol className="space-y-1">
        {tracks.map((track, index) => (
          <TrackRow key={track.id} track={track} position={index + 1} onOpen={() => setOpenTrack(track)} />
        ))}
      </ol>
    </div>
  );
}
