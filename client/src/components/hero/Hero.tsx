import { motion, useScroll, useTransform } from "framer-motion";
import { ChevronDown, Dices, Rocket } from "lucide-react";
import { useRef } from "react";
import { useCenterOffset } from "../../hooks/useCenterOffset";
import { useFontsReady } from "../../hooks/useFontsReady";
import { isLowPower } from "../../lib/devicePower";
import { usePointerParallax } from "../../hooks/usePointerParallax";
import { PlanetLogo } from "../PlanetLogo";
import { Aurora } from "./Aurora";
import { OrbitRings } from "./OrbitRings";
import { OrbitText } from "./OrbitText";

const SMOOTH_EASE = [0.16, 1, 0.3, 1] as const;
const INTRO_DELAY = 1.1;

const STATS = [
  { value: "250", label: "países" },
  { value: "15", label: "filmes por país" },
  { value: "15", label: "músicas por país" },
];

type Props = {
  onStart: () => void;
  onSurprise: () => void;
};

const HIDDEN_TEXT = isLowPower ? { opacity: 0, y: 24 } : { opacity: 0, y: 24, filter: "blur(10px)" };
const SHOWN_TEXT = isLowPower ? { opacity: 1, y: 0 } : { opacity: 1, y: 0, filter: "blur(0px)" };

function appear(delay: number) {
  return {
    initial: HIDDEN_TEXT,
    transition: { delay: INTRO_DELAY + delay, duration: 1.1, ease: SMOOTH_EASE },
    variants: { visible: SHOWN_TEXT },
  };
}

export function Hero({ onStart, onSurprise }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const planetRef = useRef<HTMLDivElement>(null);
  const fontsReady = useFontsReady();
  const planetOffset = useCenterOffset(planetRef, sectionRef, fontsReady);
  const pointer = usePointerParallax();
  const backgroundX = useTransform(pointer.x, (value) => value * -18);
  const backgroundY = useTransform(pointer.y, (value) => value * -12);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const pinY = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  const textScale = useTransform(scrollYProgress, [0, 0.5], [1, 1.6]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.4], [1, 0]);
  const textBlur = useTransform(scrollYProgress, [0, 0.4], ["blur(0px)", "blur(14px)"]);
  const decorOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0]);

  const planetY = useTransform(scrollYProgress, (progress) => Math.min(progress / 0.4, 1) * planetOffset.current);
  const planetScale = useTransform(scrollYProgress, [0, 0.4, 0.65], [1, 4, 10]);
  const planetOpacity = useTransform(scrollYProgress, [0.45, 0.62], [1, 0]);
  const simpleLift = useTransform(scrollYProgress, [0, 0.4], [0, -40]);

  const planetStyle = isLowPower
    ? { y: simpleLift, opacity: textOpacity }
    : { y: planetY, scale: planetScale, opacity: planetOpacity };
  const textStyle = isLowPower
    ? { y: simpleLift, opacity: textOpacity }
    : { scale: textScale, opacity: textOpacity, filter: textBlur };

  const visible = fontsReady ? "visible" : undefined;

  return (
    <section ref={sectionRef} className="relative h-dvh">
      <motion.div style={{ y: pinY }} className="absolute inset-0 flex items-center justify-center overflow-hidden px-6">
        <motion.div style={{ opacity: decorOpacity, x: backgroundX, y: backgroundY }} className="absolute inset-0">
          <Aurora />
          <OrbitRings />
        </motion.div>

        <div className="relative flex flex-col items-center text-center">
          <motion.div ref={planetRef} style={planetStyle} className="relative z-10">
            <motion.div
              initial={{ opacity: 0, scale: 0.3, rotate: -30 }}
              animate={fontsReady ? { opacity: 1, scale: 1, rotate: 0 } : undefined}
              transition={{ delay: INTRO_DELAY - 0.3, type: "spring", stiffness: 120, damping: 12 }}
            >
              <div className="relative mb-12 mt-8">
                <motion.div style={{ opacity: decorOpacity }} className="absolute -inset-10">
                  <OrbitText />
                </motion.div>
                <PlanetLogo size={92} look={pointer} className="animate-float drop-shadow-[0_0_30px_rgb(129_140_248/0.55)]" />
              </div>
            </motion.div>
          </motion.div>

          <motion.div
            style={textStyle}
            className="flex flex-col items-center"
          >
            <motion.p
              {...appear(0.1)}
              animate={visible}
              className="glass mt-5 rounded-full px-4 py-1.5 text-xs font-medium tracking-wide text-cyan-100/90 sm:text-sm"
            >
              Uma viagem pela cultura de 250 países
            </motion.p>

            <h1 className="mt-5 font-display text-[2.6rem] font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              <motion.span {...appear(0.25)} animate={visible} className="inline-block">
                Atlas
              </motion.span>{" "}
              <motion.span
                {...appear(0.4)}
                animate={visible}
                className="inline-block animate-gradient bg-gradient-to-r from-cyan-300 via-violet-300 to-pink-300 bg-[length:200%_auto] bg-clip-text text-transparent"
              >
                Cultural
              </motion.span>
            </h1>

            <motion.p {...appear(0.55)} animate={visible} className="mt-5 max-w-md text-base text-white/65 sm:text-lg">
              Gire o globo, pouse em qualquer país e descubra os filmes e as músicas mais famosos feitos lá.
            </motion.p>

            <motion.div {...appear(0.7)} animate={visible} className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={onStart}
                className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-300 to-violet-400 px-7 py-3.5 text-sm font-semibold text-space-950 shadow-[0_0_35px_rgb(129_140_248/0.45)] transition-all hover:shadow-[0_0_55px_rgb(129_140_248/0.7)] active:scale-95"
              >
                <Rocket size={17} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                Iniciar viagem
              </button>
              <button
                onClick={onSurprise}
                className="glass group inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-white/90 transition-colors hover:bg-white/15 active:scale-95"
              >
                <Dices size={17} className="transition-transform duration-500 group-hover:rotate-180" />
                Me surpreenda
              </button>
            </motion.div>

            <motion.dl {...appear(0.85)} animate={visible} className="mt-10 flex gap-8 sm:gap-12">
              {STATS.map((stat) => (
                <div key={stat.label} className="flex flex-col items-center">
                  <dt className="order-2 mt-1 text-[11px] text-white/45 sm:text-xs">{stat.label}</dt>
                  <dd className="order-1 font-display text-xl font-semibold text-white sm:text-2xl">{stat.value}</dd>
                </div>
              ))}
            </motion.dl>
          </motion.div>
        </div>

        <motion.div style={{ opacity: decorOpacity }} className="absolute bottom-4 left-1/2 -translate-x-1/2">
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: fontsReady ? 1 : 0 }}
            transition={{ delay: INTRO_DELAY + 1.4 }}
            onClick={onStart}
            aria-label="Descer até o globo"
            className="text-white/50 transition-colors hover:text-white"
          >
            <ChevronDown size={28} className="animate-bounce" />
          </motion.button>
        </motion.div>
      </motion.div>
    </section>
  );
}
