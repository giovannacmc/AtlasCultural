import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, Pause, Play, X } from "lucide-react";
import { usePlayer } from "../../contexts/PlayerContext";
import { Equalizer } from "./Equalizer";

export function MiniPlayer() {
  const { currentTrack, isPlaying, progress, togglePlay, stop } = usePlayer();

  return (
    <AnimatePresence>
      {currentTrack && (
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.9 }}
          className="glass fixed left-3 right-3 top-16 z-50 overflow-hidden rounded-2xl bg-space-900/80 md:left-8 md:right-auto md:top-20 md:w-80"
        >
          <div className="flex items-center gap-3 p-2 pr-3">
            <img
              src={currentTrack.coverUrl}
              alt=""
              className={`h-12 w-12 rounded-full object-cover ring-2 ring-cyan-200/40 ${isPlaying ? "animate-spin-slow" : ""}`}
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{currentTrack.title}</p>
              <a
                href={currentTrack.deezerUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex max-w-full items-center gap-1 truncate text-xs text-white/55 hover:text-cyan-200"
              >
                {currentTrack.artist}
                <ExternalLink size={11} className="shrink-0" />
              </a>
            </div>
            <Equalizer isPlaying={isPlaying} />
            <button
              onClick={() => togglePlay(currentTrack)}
              aria-label={isPlaying ? "Pausar" : "Tocar"}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-cyan-300 text-space-950 transition-transform hover:scale-110 active:scale-95"
            >
              {isPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
            </button>
            <button onClick={stop} aria-label="Fechar player" className="text-white/40 transition-colors hover:text-white">
              <X size={16} />
            </button>
          </div>
          <div className="h-0.5 bg-white/10">
            <div className="h-full bg-cyan-300 transition-[width] duration-300" style={{ width: `${progress * 100}%` }} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
