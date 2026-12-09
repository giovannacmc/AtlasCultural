import { motion, useTransform, type MotionValue } from "framer-motion";
import { PlanetLogo } from "./PlanetLogo";

type Props = {
  progress: MotionValue<number>;
  onClick: () => void;
};

export function Brand({ progress, onClick }: Props) {
  const opacity = useTransform(progress, [0.3, 0.7], [0, 1]);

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
