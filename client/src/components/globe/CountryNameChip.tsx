import { AnimatePresence, motion } from "framer-motion";
import type { Country } from "../../types/country";
import { Flag } from "../Flag";

type Props = {
  country: Country | null;
  isRaised: boolean;
};

export function CountryNameChip({ country, isRaised }: Props) {
  return (
    <div
      className={`pointer-events-none absolute inset-x-0 z-10 flex justify-center px-6 transition-[top] duration-500 ${isRaised ? "top-16" : "top-40"}`}
    >
      <AnimatePresence mode="wait">
        {country && (
          <motion.div
            key={country.code}
            initial={{ opacity: 0, y: 8, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.95 }}
            transition={{ duration: 0.18 }}
            className="flex items-center gap-2.5 rounded-full border border-white/15 bg-space-950/85 py-2 pl-2.5 pr-4 shadow-[0_8px_30px_rgb(0_0_0/0.45)]"
          >
            <Flag code={country.code} className="text-lg" />
            <span className="text-sm font-semibold text-white">{country.name}</span>
            <span className="text-xs text-white/60">{country.region}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
