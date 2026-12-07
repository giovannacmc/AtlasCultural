import { motion } from "framer-motion";
import { createElement } from "react";
import {
  Anchor,
  Bird,
  Building2,
  Castle,
  Cherry,
  Church,
  Citrus,
  Coffee,
  Compass,
  Fish,
  Flower2,
  Guitar,
  Landmark,
  Leaf,
  Mountain,
  MountainSnow,
  Plane,
  Sailboat,
  Shell,
  Ship,
  Snowflake,
  Sprout,
  Sun,
  Sunset,
  Tent,
  TentTree,
  TreePalm,
  Trees,
  Waves,
  type LucideIcon,
} from "lucide-react";
import type { Country } from "../../types/country";
import type { VisitedCountry } from "../../types/discovery";
import { Flag } from "../Flag";

const SIZE = 120;
const CENTER = SIZE / 2;
const MAX_DELAY = 1.2;

const INKS = ["#67e8f9", "#f9a8d4", "#fcd34d", "#c4b5fd", "#86efac", "#7dd3fc", "#fda4af", "#5eead4"];
const SHAPES = ["circle", "rectangle", "octagon", "scallop", "ticket"] as const;

const REGION_ICONS: Record<string, LucideIcon[]> = {
  "África": [Sun, Sunset, Bird, Tent, Coffee, Mountain],
  "Américas": [TreePalm, Guitar, Mountain, Citrus, Sailboat, Bird],
  "Ásia": [Landmark, Cherry, Mountain, Flower2, Sprout, Fish],
  "Europa": [Castle, Church, Building2, Ship, Trees, MountainSnow],
  "Oceania": [Shell, Waves, TreePalm, Fish, Anchor, Sailboat],
  "Antártida": [Snowflake, MountainSnow, Fish, TentTree],
};
const DEFAULT_ICONS = [Compass, Plane, Leaf, Anchor];

const MONTHS = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];

type Shape = (typeof SHAPES)[number];

type Props = {
  visit: VisitedCountry;
  country: Country | undefined;
  index: number;
};

function hashCode(text: string) {
  let hash = 7;

  for (const character of text) {
    hash = (hash * 31 + character.charCodeAt(0)) % 100003;
  }

  return hash;
}

function createRandom(seed: number) {
  let state = seed + 1;

  return function next() {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

function pick<T>(items: readonly T[], random: () => number) {
  return items[Math.floor(random() * items.length)];
}

function formatStampDate(isoDate: string) {
  const date = new Date(isoDate);
  return `${String(date.getDate()).padStart(2, "0")} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

function polygon(sides: number, radius: number, rotation: number) {
  const points = Array.from({ length: sides }, (_, index) => {
    const angle = rotation + (index * 2 * Math.PI) / sides;
    return `${CENTER + Math.cos(angle) * radius},${CENTER + Math.sin(angle) * radius}`;
  });

  return points.join(" ");
}

function scallopPath(radius: number, bumps: number) {
  const step = (2 * Math.PI) / bumps;
  const bump = radius * Math.sin(step / 2);
  let path = `M${CENTER + radius} ${CENTER}`;

  for (let index = 1; index <= bumps; index++) {
    const angle = index * step;
    path += ` A${bump} ${bump} 0 0 1 ${CENTER + Math.cos(angle) * radius} ${CENTER + Math.sin(angle) * radius}`;
  }

  return `${path} Z`;
}

function Border({ shape, ink }: { shape: Shape; ink: string }) {
  const outer = { fill: "none", stroke: ink, strokeWidth: 3.5 };
  const inner = { fill: "none", stroke: ink, strokeWidth: 1.5, opacity: 0.7 };

  switch (shape) {
    case "rectangle":
      return (
        <>
          <rect x={4} y={16} width={112} height={88} rx={10} {...outer} />
          <rect x={10} y={22} width={100} height={76} rx={6} {...inner} strokeDasharray="4 3" />
        </>
      );
    case "octagon":
      return (
        <>
          <polygon points={polygon(8, 57, Math.PI / 8)} {...outer} />
          <polygon points={polygon(8, 50, Math.PI / 8)} {...inner} />
        </>
      );
    case "scallop":
      return (
        <>
          <path d={scallopPath(54, 24)} {...outer} strokeWidth={3} />
          <circle cx={CENTER} cy={CENTER} r={46} {...inner} />
        </>
      );
    case "ticket":
      return (
        <>
          <path
            d="M14 18 H106 A8 8 0 0 0 114 26 V48 A12 12 0 0 0 114 72 V94 A8 8 0 0 0 106 102 H14 A8 8 0 0 0 6 94 V72 A12 12 0 0 0 6 48 V26 A8 8 0 0 0 14 18 Z"
            {...outer}
          />
          <path d="M18 26 H102" {...inner} strokeDasharray="3 3" />
          <path d="M18 94 H102" {...inner} strokeDasharray="3 3" />
        </>
      );
    default:
      return (
        <>
          <circle cx={CENTER} cy={CENTER} r={57} {...outer} />
          <circle cx={CENTER} cy={CENTER} r={50} {...inner} />
        </>
      );
  }
}

function nameSize(name: string) {
  if (name.length <= 7) {
    return "text-[13px] sm:text-sm";
  }

  if (name.length <= 11) {
    return "text-[11px] sm:text-xs";
  }

  return "text-[10px] sm:text-[11px]";
}

export function CountryStamp({ visit, country, index }: Props) {
  const random = createRandom(hashCode(visit.code));
  const ink = pick(INKS, random);
  const shape = pick(SHAPES, random);
  const icon = pick(REGION_ICONS[country?.region ?? ""] ?? DEFAULT_ICONS, random);
  const rotation = Math.round(random() * 16) - 8;

  return (
    <motion.li
      initial={{ opacity: 0, scale: 1.8, rotate: rotation - 20 }}
      animate={{ opacity: 1, scale: 1, rotate: rotation }}
      transition={{ delay: Math.min(index * 0.08, MAX_DELAY), type: "spring", stiffness: 260, damping: 16 }}
      className="relative h-32 w-32 sm:h-36 sm:w-36"
      style={{ color: ink, filter: `drop-shadow(0 0 6px ${ink}44)` }}
      title={`${visit.name}: ${visit.songs} músicas e ${visit.movies} filmes`}
    >
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
        <Border shape={shape} ink={ink} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
        <div className="flex items-center gap-1.5">
          {createElement(icon, { size: 18, strokeWidth: 2.4 })}
          <Flag code={visit.code} className="text-[12px]" />
        </div>
        <p className={`mt-1.5 line-clamp-2 font-display font-extrabold uppercase leading-tight tracking-wide ${nameSize(visit.name)}`}>
          {visit.name}
        </p>
        <p className="mt-1 text-[10px] font-bold tracking-wider text-white/85">{formatStampDate(visit.firstVisitAt)}</p>
      </div>
    </motion.li>
  );
}
