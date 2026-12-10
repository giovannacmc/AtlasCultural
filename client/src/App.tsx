import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { lazy, useState } from "react";
import { fetchCountries } from "./api/countries";
import { AuthModal } from "./components/auth/AuthModal";
import { UserMenu } from "./components/auth/UserMenu";
import { Brand } from "./components/Brand";
import { CountryPanel } from "./components/country/CountryPanel";
import { GlobeSection } from "./components/globe/GlobeSection";
import { Hero } from "./components/hero/Hero";
import { LazyMount } from "./components/LazyMount";
import { MiniPlayer } from "./components/player/MiniPlayer";
import { Nebula } from "./components/space/Nebula";
import { Starfield } from "./components/space/Starfield";
import { useAuth } from "./contexts/AuthContext";
import { useProfile } from "./contexts/ProfileContext";
import { useDiscoveries } from "./hooks/useDiscoveries";
import { useSectionNavigation } from "./hooks/useSectionNavigation";
import type { Country } from "./types/country";
import type { Movie } from "./types/movie";
import type { PanelTab, Selection } from "./types/selection";

const AdminModal = lazy(() => import("./components/admin/AdminModal").then((module) => ({ default: module.AdminModal })));
const AvatarCreator = lazy(() =>
  import("./components/avatar/AvatarCreator").then((module) => ({ default: module.AvatarCreator })),
);
const PassportModal = lazy(() =>
  import("./components/passport/PassportModal").then((module) => ({ default: module.PassportModal })),
);
const NotificationsModal = lazy(() =>
  import("./components/notifications/NotificationsModal").then((module) => ({ default: module.NotificationsModal })),
);
const FeedModal = lazy(() => import("./components/feed/FeedModal").then((module) => ({ default: module.FeedModal })));
const ProfileModal = lazy(() =>
  import("./components/profile/ProfileModal").then((module) => ({ default: module.ProfileModal })),
);
const PrivacyModal = lazy(() =>
  import("./components/legal/PrivacyModal").then((module) => ({ default: module.PrivacyModal })),
);

export default function App() {
  const { progress, activeSection, goToSection } = useSectionNavigation();
  const [selection, setSelection] = useState<Selection | null>(null);
  const [isPassportOpen, setIsPassportOpen] = useState(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isFeedOpen, setIsFeedOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const { visitedCountryCodes } = useDiscoveries();
  const { isAvatarEditorOpen } = useAuth();
  const { username: profileUsername } = useProfile();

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
    const randomCountry = countries[Math.floor(Math.random() * countries.length)];

    if (!randomCountry) {
      return;
    }

    await goToSection(1);
    setSelection({ id: Date.now(), country: randomCountry, lat: randomCountry.lat, lng: randomCountry.lng, tab: "music" });
  }

  return (
    <>
      <Nebula />
      <Starfield progress={progress} />
      <Brand progress={progress} onClick={() => goToSection(0)} />
      <UserMenu
        isHidden={Boolean(selection)}
        onOpenPassport={() => setIsPassportOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onOpenFeed={() => setIsFeedOpen(true)}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
      />

      <main className="fixed inset-0 overflow-hidden">
        <Hero progress={progress} isActive={activeSection === 0} onStart={scrollToGlobe} onSurprise={handleSurprise} />
        <GlobeSection
          progress={progress}
          isActive={activeSection === 1}
          countries={countries}
          selection={selection}
          visitedCountryCodes={visitedCountryCodes}
          onCountryClick={handleGlobeClick}
          onSearchSelect={handleSearchSelect}
        />
      </main>

      <AnimatePresence>
        {selection && <CountryPanel key={selection.id} selection={selection} onClose={() => setSelection(null)} />}
      </AnimatePresence>

      <MiniPlayer />

      <footer className="fixed bottom-2 right-4 z-0 hidden text-[10px] text-white/30 md:block">
        Filmes: TMDB · Músicas: Deezer · Dados: Wikidata, Wikipédia e LRCLIB ·{" "}
        <button onClick={() => setIsPrivacyOpen(true)} className="hover:text-white/70">
          Privacidade
        </button>
      </footer>

      <AuthModal onOpenPrivacy={() => setIsPrivacyOpen(true)} />
      <LazyMount when={isPassportOpen}>
        <PassportModal isOpen={isPassportOpen} onClose={() => setIsPassportOpen(false)} />
      </LazyMount>
      <LazyMount when={isAdminOpen}>
        <AdminModal isOpen={isAdminOpen} onClose={() => setIsAdminOpen(false)} />
      </LazyMount>
      <LazyMount when={isFeedOpen}>
        <FeedModal isOpen={isFeedOpen} onClose={() => setIsFeedOpen(false)} />
      </LazyMount>
      <LazyMount when={isNotificationsOpen}>
        <NotificationsModal isOpen={isNotificationsOpen} onClose={() => setIsNotificationsOpen(false)} />
      </LazyMount>
      <LazyMount when={Boolean(profileUsername)}>
        <ProfileModal />
      </LazyMount>
      <LazyMount when={isPrivacyOpen}>
        <PrivacyModal isOpen={isPrivacyOpen} onClose={() => setIsPrivacyOpen(false)} />
      </LazyMount>
      <LazyMount when={isAvatarEditorOpen}>
        <AvatarCreator />
      </LazyMount>
    </>
  );
}
