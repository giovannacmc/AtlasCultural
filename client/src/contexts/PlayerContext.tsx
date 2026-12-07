import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { fetchFreshPreviewUrl } from "../api/music";
import type { Track } from "../types/track";

const VOLUME = 0.6;

type PlayerContextValue = {
  currentTrack: Track | null;
  isPlaying: boolean;
  progress: number;
  play: (track: Track) => void;
  togglePlay: (track: Track) => void;
  stop: () => void;
};

const PlayerContext = createContext<PlayerContextValue | null>(null);

export function PlayerProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const trackIdRef = useRef<number | null>(null);
  const hasRetriedRef = useRef(false);
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const audio = new Audio();
    audio.volume = VOLUME;
    audio.addEventListener("play", () => setIsPlaying(true));
    audio.addEventListener("pause", () => setIsPlaying(false));
    audio.addEventListener("ended", () => setIsPlaying(false));
    audio.addEventListener("timeupdate", () => {
      setProgress(audio.duration ? audio.currentTime / audio.duration : 0);
    });
    audio.addEventListener("error", async () => {
      const trackId = trackIdRef.current;

      if (trackId === null || hasRetriedRef.current) {
        setIsPlaying(false);
        return;
      }

      hasRetriedRef.current = true;
      audio.src = await fetchFreshPreviewUrl(trackId);
      audio.play().catch(() => setIsPlaying(false));
    });
    audioRef.current = audio;

    return () => audio.pause();
  }, []);

  function play(track: Track) {
    const audio = audioRef.current;

    if (!audio) {
      return;
    }

    if (currentTrack?.id !== track.id) {
      trackIdRef.current = track.id;
      hasRetriedRef.current = false;
      audio.src = track.previewUrl;
      setCurrentTrack(track);
      setProgress(0);
    }

    audio.play().catch(() => setIsPlaying(false));
  }

  function togglePlay(track: Track) {
    const isSameTrack = currentTrack?.id === track.id;

    if (isSameTrack && isPlaying) {
      audioRef.current?.pause();
      return;
    }

    play(track);
  }

  function stop() {
    audioRef.current?.pause();
    setCurrentTrack(null);
  }

  return (
    <PlayerContext.Provider value={{ currentTrack, isPlaying, progress, play, togglePlay, stop }}>
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const context = useContext(PlayerContext);

  if (!context) {
    throw new Error("usePlayer precisa estar dentro de PlayerProvider");
  }

  return context;
}
