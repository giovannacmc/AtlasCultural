import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { fetchMovie } from "../../api/movies";
import { fetchArtistCountryCode } from "../../api/music";
import { searchEverything } from "../../api/search";
import { usePlayer } from "../../contexts/PlayerContext";
import { useProfile } from "../../contexts/ProfileContext";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import type { Country } from "../../types/country";
import type { Movie } from "../../types/movie";
import type { Person } from "../../types/profile";
import type { PanelTab } from "../../types/selection";
import type { Track } from "../../types/track";
import { SearchResultsList } from "./SearchResultsList";

const MIN_SEARCH_LENGTH = 2;

type Props = {
  countries: Country[];
  onSelectCountry: (country: Country, tab: PanelTab, movie?: Movie) => void;
};

export function SearchBar({ countries, onSelectCountry }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { play } = usePlayer();
  const { openProfile } = useProfile();
  const [text, setText] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const searchText = useDebouncedValue(text.trim(), 350);

  const { data: results, isFetching } = useQuery({
    queryKey: ["search", searchText],
    queryFn: () => searchEverything(searchText),
    enabled: searchText.length >= MIN_SEARCH_LENGTH,
  });

  useEffect(() => {
    function closeWhenClickingOutside(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", closeWhenClickingOutside);
    return () => document.removeEventListener("pointerdown", closeWhenClickingOutside);
  }, []);

  function findCountry(codes: string[]) {
    return countries.find((country) => codes.includes(country.code));
  }

  function finishSearch() {
    setIsOpen(false);
    setText("");
    setPendingKey(null);
  }

  function handleCountryClick(country: Country) {
    onSelectCountry(country, "movies");
    finishSearch();
  }

  async function handleMovieClick(movie: Movie) {
    setPendingKey(`movie-${movie.id}`);

    try {
      const details = await fetchMovie(movie.id);
      const country = findCountry(details.countryCodes);

      if (!country) {
        throw new Error("Não descobrimos de onde é esse filme");
      }

      onSelectCountry(country, "movies", movie);
      finishSearch();
    } catch (error) {
      setNotice((error as Error).message);
      setPendingKey(null);
    }
  }

  async function handleTrackClick(track: Track) {
    setPendingKey(`track-${track.id}`);

    try {
      const countryCode = await fetchArtistCountryCode(track.artistId);
      const country = findCountry([countryCode]);

      if (!country) {
        throw new Error("Não descobrimos de onde é esse artista");
      }

      onSelectCountry(country, "music");
      play(track);
      finishSearch();
    } catch (error) {
      setNotice((error as Error).message);
      setPendingKey(null);
    }
  }

  function handlePersonClick(person: Person) {
    openProfile(person.username);
    finishSearch();
  }

  const showResults = isOpen && searchText.length >= MIN_SEARCH_LENGTH && results;

  return (
    <div ref={containerRef} className="relative">
      <AnimatePresence>
        {notice && (
          <motion.p
            key="notice"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="glass absolute bottom-full mb-3 w-full rounded-2xl bg-space-900/90 px-4 py-2 text-center text-sm text-cyan-100"
          >
            {notice}
          </motion.p>
        )}

        {showResults && !notice && (
          <motion.div
            key="results"
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            data-own-scroll
            className="glass thin-scrollbar absolute bottom-full mb-3 max-h-[55svh] w-full overflow-y-auto rounded-3xl bg-space-900/95"
          >
            <SearchResultsList
              results={results}
              pendingKey={pendingKey}
              onCountryClick={handleCountryClick}
              onMovieClick={handleMovieClick}
              onTrackClick={handleTrackClick}
              onPersonClick={handlePersonClick}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="glass flex items-center gap-3 rounded-full bg-space-900/60 px-5 py-3.5 shadow-[0_0_40px_rgb(99_102_241/0.25)] transition-shadow focus-within:shadow-[0_0_50px_rgb(34_211_238/0.3)]">
        <Search size={18} className="shrink-0 text-cyan-200/80" />
        <input
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={60}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setIsOpen(true);
            setNotice("");
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={(event) => event.key === "Escape" && setIsOpen(false)}
          placeholder="Busque país, filme, música ou @usuário"
          className="min-w-0 flex-1 bg-transparent text-base text-white placeholder:text-white/40 focus:outline-none"
        />
        {isFetching && <Loader2 size={16} className="shrink-0 animate-spin text-cyan-200" />}
      </div>
    </div>
  );
}
