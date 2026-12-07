import { motion, useScroll, useTransform } from "framer-motion";
import { PlanetLogo } from "./PlanetLogo";

export function Brand({ onClick }: { onClick: () => void }) {
  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [250, 550], [0, 1]);

  return (
    <motion.button
      onClick={onClick}
      aria-label="Voltar ao início"
      style={{ opacity }}
      className="fixed left-4 top-4 z-40 flex items-center gap-2 md:left-7 md:top-6"
    >
      <PlanetLogo size={38} className="transition-transform duration-500 hover:rotate-12" />
      <span className="font-display text-sm font-bold tracking-tight text-white md:text-base">Atlas Cultural</span>
    </motion.button>
  );
}
