import { useQueryClient } from "@tanstack/react-query";
import { motion, useDragControls, type PanInfo } from "framer-motion";
import { Film, Globe2, MapPin, Music2, X, type LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { fetchMoviesByCountry } from "../../api/movies";
import { fetchMusicByCountry } from "../../api/music";
import { useIsMobile } from "../../hooks/useIsMobile";
import type { PanelTab, Selection } from "../../types/selection";
import { Flag } from "../Flag";
import { MovieGrid } from "./MovieGrid";
import { TrackList } from "./TrackList";

const TABS: { id: PanelTab; label: string; icon: LucideIcon }[] = [
  { id: "movies", label: "Filmes", icon: Film },
  { id: "music", label: "Músicas", icon: Music2 },
];

const CLOSE_DRAG_DISTANCE = 120;

type Props = {
  selection: Selection;
  onClose: () => void;
};

export function CountryPanel({ selection, onClose }: Props) {
  const { country } = selection;
  const [activeTab, setActiveTab] = useState<PanelTab>(selection.tab);
  const isMobile = useIsMobile();
  const dragControls = useDragControls();
  const queryClient = useQueryClient();

  useEffect(() => {
    queryClient.prefetchQuery({ queryKey: ["movies", country.code], queryFn: () => fetchMoviesByCountry(country.code) });
    queryClient.prefetchQuery({ queryKey: ["music", country.code], queryFn: () => fetchMusicByCountry(country.code) });
  }, [queryClient, country.code]);

  const hiddenPosition = isMobile ? { y: "100%" } : { x: "110%" };

  function handleDragEnd(_event: PointerEvent, info: PanInfo) {
    if (info.offset.y > CLOSE_DRAG_DISTANCE) {
      onClose();
    }
  }

  return (
    <motion.aside
      data-own-scroll
      aria-label={`Filmes e músicas de ${country.name}`}
      initial={hiddenPosition}
      animate={{ x: 0, y: 0 }}
      exit={hiddenPosition}
      transition={{ type: "spring", stiffness: 110, damping: 20 }}
      drag={isMobile ? "y" : false}
      dragControls={dragControls}
      dragListener={false}
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={{ top: 0, bottom: 0.7 }}
      onDragEnd={handleDragEnd}
      className="glass fixed inset-x-0 bottom-0 z-30 flex h-[70svh] flex-col overflow-clip rounded-t-3xl bg-space-900/90 md:bottom-5 md:left-auto md:right-5 md:top-5 md:h-auto md:w-[460px] md:rounded-3xl md:bg-space-900/80"
    >
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 opacity-25 blur-2xl">
        <Flag code={country.code} className="text-[200px]" />
      </div>

      <div
        onPointerDown={(event) => dragControls.start(event)}
        aria-hidden="true"
        className="relative flex touch-none justify-center pb-2 pt-3 md:hidden"
      >
        <span className="h-1.5 w-12 rounded-full bg-white/30" />
      </div>

      <header className="relative px-6 pb-4 pt-3 md:pt-7">
        <button
          onClick={onClose}
          aria-label="Fechar"
          className="absolute right-4 top-1 flex h-11 w-11 items-center md:right-5 md:h-9 md:w-9 justify-center rounded-full bg-white/10 text-white/70 transition-all hover:rotate-90 hover:bg-white/20 hover:text-white md:top-6"
        >
          <X size={18} />
        </button>

        <div className="flex items-center gap-4 pr-10">
          <motion.div
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          >
            <Flag code={country.code} className="text-5xl shadow-lg" />
          </motion.div>
          <div className="min-w-0">
            <h2 className="font-display text-xl font-bold leading-tight sm:text-2xl">{country.name}</h2>
            <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-white/55">
              {country.capital && (
                <span className="inline-flex items-center gap-1">
                  <MapPin size={12} />
                  {country.capital}
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <Globe2 size={12} />
                {country.subregion || country.region}
              </span>
            </p>
          </div>
        </div>

        <nav aria-label="Conteúdo do país" className="mt-6 flex gap-1 rounded-full bg-white/5 p-1">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              aria-pressed={activeTab === tab.id}
              className={`relative flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full py-2 text-sm font-medium transition-colors ${activeTab === tab.id ? "text-space-950" : "text-white/70 hover:text-white"}`}
            >
              {activeTab === tab.id && (
                <motion.span layoutId="active-tab" className="absolute inset-0 rounded-full bg-cyan-300" />
              )}
              <tab.icon size={16} className="relative" />
              <span className="relative">{tab.label}</span>
            </button>
          ))}
        </nav>
      </header>

      <div className="thin-scrollbar relative flex-1 overflow-y-auto px-6 pb-8">
        {activeTab === "movies" ? (
          <MovieGrid country={country} initialMovie={selection.movie} />
        ) : (
          <TrackList country={country} />
        )}
      </div>
    </motion.aside>
  );
}
