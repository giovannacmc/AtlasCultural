import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { useState } from "react";
import { fetchCountries } from "./api/countries";
import { fetchReadyCountryCodes } from "./api/music";
import { Brand } from "./components/Brand";
import { CountryPanel } from "./components/country/CountryPanel";
import { GlobeSection } from "./components/globe/GlobeSection";
import { Hero } from "./components/hero/Hero";
import { MiniPlayer } from "./components/player/MiniPlayer";
import { Nebula } from "./components/space/Nebula";
import { Starfield } from "./components/space/Starfield";
import { useSectionNavigation } from "./hooks/useSectionNavigation";
import type { Country } from "./types/country";
import type { Movie } from "./types/movie";
import type { PanelTab, Selection } from "./types/selection";

export default function App() {
  const goToSection = useSectionNavigation();
  const [selection, setSelection] = useState<Selection | null>(null);

  const { data: countries = [] } = useQuery({
    queryKey: ["countries"],
    queryFn: fetchCountries,
    staleTime: Infinity,
  });

  function scrollToGlobe() {
    goToSection(1);
  }

  function handleGlobeClick(country: Country, point: { lat: number; lng: number }) {
    setSelection({ id: Date.now(), country, lat: point.lat, lng: point.lng, tab: "movies" });
  }

  function handleSearchSelect(country: Country, tab: PanelTab, movie?: Movie) {
    setSelection({ id: Date.now(), country, lat: country.lat, lng: country.lng, tab, movie });
    scrollToGlobe();
  }

  async function handleSurprise() {
    const readyCodes = await fetchReadyCountryCodes().catch((): string[] => []);
    const readyCountries = countries.filter((country) => readyCodes.includes(country.code));
    const options = readyCountries.length > 0 ? readyCountries : countries;
    const randomCountry = options[Math.floor(Math.random() * options.length)];

    if (randomCountry) {
      handleSearchSelect(randomCountry, "music");
    }
  }

  return (
    <>
      <Nebula />
      <Starfield />
      <Brand onClick={() => goToSection(0)} />

      <main>
        <Hero onStart={scrollToGlobe} onSurprise={handleSurprise} />
        <GlobeSection
          countries={countries}
          selection={selection}
          onCountryClick={handleGlobeClick}
          onSearchSelect={handleSearchSelect}
        />
      </main>

      <AnimatePresence>
        {selection && <CountryPanel key={selection.id} selection={selection} onClose={() => setSelection(null)} />}
      </AnimatePresence>

      <MiniPlayer />

      <footer className="pointer-events-none fixed bottom-2 right-4 z-0 hidden text-[10px] text-white/30 md:block">
        Filmes: TMDB · Músicas: Deezer · Dados: Wikidata, Wikipédia e LRCLIB
      </footer>
    </>
  );
}
