import { motion, useInView, useScroll, useTransform } from "framer-motion";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useElementSize } from "../../hooks/useElementSize";
import { useIsMobile } from "../../hooks/useIsMobile";
import { isLowPower } from "../../lib/devicePower";
import type { Country } from "../../types/country";
import type { Movie } from "../../types/movie";
import type { PanelTab, Selection } from "../../types/selection";
import { SearchBar } from "../search/SearchBar";

const AtlasGlobe = lazy(() => import("./AtlasGlobe"));

const PANEL_WIDTH = 480;
const GLOBE_LOAD_DELAY = 3500;

type Props = {
  countries: Country[];
  selection: Selection | null;
  visitedCountryCodes: Set<string>;
  onCountryClick: (country: Country, point: { lat: number; lng: number }) => void;
  onSearchSelect: (country: Country, tab: PanelTab, movie?: Movie) => void;
};

function revealCircle(progress: number) {
  if (progress >= 0.995) {
    return "none";
  }

  const radius = Math.max(0, (progress - 0.35) / 0.65) * 75;
  return `circle(${radius}% at 50% 50%)`;
}

function GlobeLoading() {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="relative h-56 w-56">
        <div className="absolute inset-0 animate-pulse rounded-full bg-[radial-gradient(circle_at_35%_30%,#312e81,#0b1033_70%)] shadow-[0_0_90px_rgb(129_140_248/0.45)]" />
        <p className="absolute inset-0 flex items-center justify-center text-sm text-white/60">Preparando a Terra…</p>
      </div>
    </div>
  );
}

export function GlobeSection({ countries, selection, visitedCountryCodes, onCountryClick, onSearchSelect }: Props) {
  const isMobile = useIsMobile();
  const sectionRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const isGlobeNear = useInView(triggerRef, { once: true, margin: "0px 0px -20px 0px" });
  const [isIntroOver, setIsIntroOver] = useState(false);
  const shouldLoadGlobe = isGlobeNear || isIntroOver;

  useEffect(() => {
    const timer = window.setTimeout(() => setIsIntroOver(true), GLOBE_LOAD_DELAY);
    return () => window.clearTimeout(timer);
  }, []);
  const isGlobeOnScreen = useInView(sectionRef, { amount: 0.05 });
  const { ref: globeAreaRef, width, height } = useElementSize<HTMLDivElement>();

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "start start"] });
  const pinY = useTransform(scrollYProgress, [0, 1], ["-100%", "0%"]);
  const reveal = useTransform(scrollYProgress, revealCircle);
  const portalScale = useTransform(scrollYProgress, [0.35, 1], [0, 4.1]);
  const portalOpacity = useTransform(scrollYProgress, [0.3, 0.45, 0.85, 1], [0, 1, 0.6, 0]);
  const globeScale = useTransform(scrollYProgress, [0.35, 1], [0.7, 1]);
  const titleY = useTransform(scrollYProgress, [0.6, 1], [30, 0]);
  const titleOpacity = useTransform(scrollYProgress, [0.7, 1], [0, 1]);
  const simpleFade = useTransform(scrollYProgress, [0.45, 1], [0, 1]);

  const contentStyle = isLowPower ? { y: pinY, opacity: simpleFade } : { y: pinY, clipPath: reveal };
  const globeStyle = isLowPower ? undefined : { scale: globeScale };

  const searchOffset = selection && !isMobile ? -PANEL_WIDTH / 2 : 0;
  const hideSearch = Boolean(selection) && isMobile;

  return (
    <section ref={sectionRef} className="relative h-dvh">
      <div ref={triggerRef} className="absolute -top-px h-px w-full" />

      <motion.div style={contentStyle} className="absolute inset-0 overflow-hidden">
        <motion.div
          style={{ y: titleY, opacity: titleOpacity }}
          className="pointer-events-none absolute inset-x-0 top-20 z-10 px-6 text-center md:top-8"
        >
          <motion.div animate={{ opacity: selection ? 0 : 1, y: selection ? -20 : 0 }}>
            <p className="glass inline-block rounded-full px-3 py-1 text-xs text-cyan-100/90">Escolha um destino</p>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight sm:text-4xl">Para onde vamos?</h2>
          </motion.div>
        </motion.div>

        <motion.div
          ref={globeAreaRef}
          data-no-swipe
          style={globeStyle}
          className="absolute inset-0 cursor-grab active:cursor-grabbing"
        >
          {shouldLoadGlobe && width > 0 && (
            <Suspense fallback={<GlobeLoading />}>
              <AtlasGlobe
                isActive={isGlobeOnScreen}
                width={width}
                height={height}
                countries={countries}
                selection={selection}
                visitedCountryCodes={visitedCountryCodes}
                onCountryClick={onCountryClick}
              />
            </Suspense>
          )}
        </motion.div>

        <motion.div
          animate={{ x: searchOffset, y: hideSearch ? 120 : 0, opacity: hideSearch ? 0 : 1 }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
          className={`absolute bottom-6 left-1/2 z-20 w-[min(92vw,560px)] -translate-x-1/2 ${hideSearch ? "pointer-events-none" : ""}`}
        >
          <SearchBar countries={countries} onSelectCountry={onSearchSelect} />
        </motion.div>
      </motion.div>

      {!isLowPower && (
        <motion.div
          style={{ y: pinY, opacity: portalOpacity }}
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
        >
          <motion.div
            style={{ scale: portalScale }}
            className="h-[30vmax] w-[30vmax] rounded-full border-2 border-cyan-200/70 shadow-[0_0_60px_rgb(103_232_249/0.6),inset_0_0_80px_rgb(167_139_250/0.55)]"
          />
        </motion.div>
      )}
    </section>
  );
}
