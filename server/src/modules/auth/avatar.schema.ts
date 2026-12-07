import { z } from "zod";

const PALETTE = ["pink", "purple", "blue", "sky", "red", "orange", "yellow", "green", "mint", "lilac", "white", "navy"] as const;
const BODY_COLORS = ["pink", "purple", "blue", "sky", "red", "orange", "yellow", "green", "mint", "lilac"] as const;

function option<const Values extends readonly [string, ...string[]]>(values: Values) {
  return z.enum(values, "Opção de boneco inválida");
}

export const avatarSchema = z.object({
  shape: option(["bean", "drop", "tall", "round", "box", "pear", "cone"]),
  body: option(["slim", "round", "tall", "tiny", "triangle", "box"]),
  color: option(BODY_COLORS),
  eyes: option(["two", "lashes", "one", "three", "crazy", "sleepy", "happy"]),
  mouth: option(["grin", "bigteeth", "fangs", "gap", "shout", "tongue", "smirk", "wavy", "kiss"]),
  hair: option(["none", "swoop", "afro", "chanel", "quiff", "ponytail", "braids", "spacebuns", "mohawk"]),
  hairColor: option(["match", ...PALETTE]),
  horns: option(["none", "devil", "bull", "ram", "antlers", "antennae", "cat", "bear", "unicorn"]),
  pattern: option(["none", "spots", "stripes", "freckles"]),
  detailColor: option(["match", ...PALETTE]),
  outfit: option(["tshirt", "stripes", "hoodie", "jacket", "overalls", "dress", "suit"]),
  outfitColor: option(PALETTE),
  shoeColor: option(PALETTE),
  accessory: option(["none", "glasses", "sunglasses", "headphones", "cap", "beanie", "crown", "bow", "flower", "scarf"]),
  accessoryColor: option(PALETTE),
});

export type Avatar = z.infer<typeof avatarSchema>;
