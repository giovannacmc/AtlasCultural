export const PALETTE = {
  pink: "#f472b6",
  purple: "#a78bfa",
  blue: "#60a5fa",
  sky: "#38bdf8",
  red: "#f87171",
  orange: "#fb923c",
  yellow: "#facc15",
  green: "#4ade80",
  mint: "#2dd4bf",
  lilac: "#d8b4fe",
  white: "#f8fafc",
  navy: "#3b3f7a",
} as const;

export type PaletteColor = keyof typeof PALETTE;
export type DetailColor = PaletteColor | "match";

export const COLOR_NAMES: Record<PaletteColor, string> = {
  pink: "Rosa",
  purple: "Roxo",
  blue: "Azul",
  sky: "Azul-céu",
  red: "Vermelho",
  orange: "Laranja",
  yellow: "Amarelo",
  green: "Verde",
  mint: "Verde-água",
  lilac: "Lilás",
  white: "Branco",
  navy: "Azul-marinho",
};

export const BODY_COLORS: PaletteColor[] = ["pink", "purple", "blue", "sky", "red", "orange", "yellow", "green", "mint", "lilac"];
export const ALL_COLORS = Object.keys(PALETTE) as PaletteColor[];

export const SHAPES = {
  bean: "Feijão",
  drop: "Gota",
  tall: "Palito",
  round: "Bolinha",
  box: "Caixinha",
  pear: "Pera",
  cone: "Cone",
};
export const BODIES = {
  slim: "Magrinho",
  round: "Barrigudo",
  tall: "Comprido",
  tiny: "Baixinho",
  triangle: "Triângulo",
  box: "Quadradão",
};
export const EYES = {
  two: "Dois",
  lashes: "Cílios",
  one: "Ciclope",
  three: "Três",
  crazy: "Doidinhos",
  sleepy: "Preguiça",
  happy: "Rindo",
};
export const MOUTHS = {
  grin: "Sorrisão",
  bigteeth: "Dentuço",
  fangs: "Presinhas",
  gap: "Banguela",
  shout: "Bocão",
  tongue: "Linguinha",
  smirk: "De lado",
  wavy: "Nervoso",
  kiss: "Biquinho",
};
export const HAIRS = {
  none: "Careca",
  swoop: "Franjinha",
  afro: "Black power",
  chanel: "Chanel",
  quiff: "Topete",
  ponytail: "Rabo de cavalo",
  braids: "Tranças",
  spacebuns: "Dois coques",
  mohawk: "Moicano",
};
export const HORNS = {
  none: "Nenhum",
  devil: "Diabinho",
  bull: "Chifrões",
  ram: "Carneiro",
  antlers: "Galhos",
  antennae: "Antenas",
  cat: "Orelhas de gato",
  bear: "Orelhas de urso",
  unicorn: "Unicórnio",
};
export const PATTERNS = { none: "Lisinho", spots: "Bolinhas", stripes: "Listras", freckles: "Sardas" };
export const OUTFITS = {
  tshirt: "Camiseta",
  stripes: "Listrada",
  hoodie: "Moletom",
  jacket: "Jaqueta",
  overalls: "Jardineira",
  dress: "Vestido",
  suit: "Terno",
};
export const ACCESSORIES = {
  none: "Nenhum",
  glasses: "Óculos",
  sunglasses: "Óculos escuros",
  headphones: "Fones",
  cap: "Boné",
  beanie: "Gorro",
  crown: "Coroa",
  bow: "Lacinho",
  flower: "Florzinha",
  scarf: "Cachecol",
};

export type Avatar = {
  shape: keyof typeof SHAPES;
  body: keyof typeof BODIES;
  color: PaletteColor;
  eyes: keyof typeof EYES;
  mouth: keyof typeof MOUTHS;
  hair: keyof typeof HAIRS;
  hairColor: DetailColor;
  horns: keyof typeof HORNS;
  pattern: keyof typeof PATTERNS;
  detailColor: DetailColor;
  outfit: keyof typeof OUTFITS;
  outfitColor: PaletteColor;
  shoeColor: PaletteColor;
  accessory: keyof typeof ACCESSORIES;
  accessoryColor: PaletteColor;
};

export const DEFAULT_AVATAR: Avatar = {
  shape: "bean",
  body: "slim",
  color: "pink",
  eyes: "two",
  mouth: "grin",
  hair: "afro",
  hairColor: "match",
  horns: "none",
  pattern: "none",
  detailColor: "yellow",
  outfit: "tshirt",
  outfitColor: "sky",
  shoeColor: "yellow",
  accessory: "none",
  accessoryColor: "pink",
};

function pickRandom<T>(items: T[]) {
  return items[Math.floor(Math.random() * items.length)];
}

function keysOf<T extends object>(options: T) {
  return Object.keys(options) as (keyof T)[];
}

export function createRandomAvatar(): Avatar {
  return {
    shape: pickRandom(keysOf(SHAPES)),
    body: pickRandom(keysOf(BODIES)),
    color: pickRandom(BODY_COLORS),
    eyes: pickRandom(keysOf(EYES)),
    mouth: pickRandom(keysOf(MOUTHS)),
    hair: pickRandom(keysOf(HAIRS)),
    hairColor: Math.random() < 0.4 ? "match" : pickRandom(ALL_COLORS),
    horns: Math.random() < 0.5 ? pickRandom(keysOf(HORNS)) : "none",
    pattern: Math.random() < 0.5 ? pickRandom(keysOf(PATTERNS)) : "none",
    detailColor: pickRandom(ALL_COLORS),
    outfit: pickRandom(keysOf(OUTFITS)),
    outfitColor: pickRandom(ALL_COLORS),
    shoeColor: pickRandom(ALL_COLORS),
    accessory: Math.random() < 0.5 ? pickRandom(keysOf(ACCESSORIES)) : "none",
    accessoryColor: pickRandom(ALL_COLORS),
  };
}

function isColorOption(value: unknown) {
  return value === "match" || (typeof value === "string" && value in PALETTE);
}

function isValidAvatar(avatar: Partial<Avatar>): avatar is Avatar {
  return (
    avatar.shape! in SHAPES &&
    avatar.body! in BODIES &&
    avatar.color! in PALETTE &&
    avatar.eyes! in EYES &&
    avatar.mouth! in MOUTHS &&
    avatar.hair! in HAIRS &&
    isColorOption(avatar.hairColor) &&
    avatar.horns! in HORNS &&
    avatar.pattern! in PATTERNS &&
    isColorOption(avatar.detailColor) &&
    avatar.outfit! in OUTFITS &&
    avatar.outfitColor! in PALETTE &&
    avatar.shoeColor! in PALETTE &&
    avatar.accessory! in ACCESSORIES &&
    avatar.accessoryColor! in PALETTE
  );
}

export function toValidAvatar(avatar: Partial<Avatar> | null | undefined): Avatar {
  return avatar && isValidAvatar(avatar) ? avatar : DEFAULT_AVATAR;
}

function resolveColor(avatar: Avatar, color: DetailColor) {
  return color === "match" ? shade(PALETTE[avatar.color], -0.25) : PALETTE[color];
}

export function hairColorOf(avatar: Avatar) {
  return resolveColor(avatar, avatar.hairColor);
}

export function detailColorOf(avatar: Avatar) {
  return resolveColor(avatar, avatar.detailColor);
}

export function shade(hex: string, amount: number) {
  const value = Number.parseInt(hex.slice(1), 16);
  const channels = [value >> 16, (value >> 8) & 255, value & 255];
  const target = amount < 0 ? 0 : 255;
  const mixed = channels.map((channel) => Math.round(channel + (target - channel) * Math.abs(amount)));
  return `#${mixed.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}
