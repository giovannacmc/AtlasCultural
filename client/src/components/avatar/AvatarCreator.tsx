import { motion } from "framer-motion";
import { Dices, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { Modal } from "../Modal";
import {
  ACCESSORIES,
  ALL_COLORS,
  BODIES,
  BODY_COLORS,
  COLOR_NAMES,
  createRandomAvatar,
  EYES,
  HAIRS,
  HORNS,
  MOUTHS,
  OUTFITS,
  PATTERNS,
  PALETTE,
  shade,
  SHAPES,
  toValidAvatar,
  type Avatar,
  type DetailColor,
} from "./avatarOptions";
import { AvatarFigure } from "./AvatarFigure";

type OptionField = "shape" | "body" | "eyes" | "mouth" | "hair" | "horns" | "pattern" | "outfit" | "accessory";
type ColorField = "color" | "hairColor" | "detailColor" | "outfitColor" | "shoeColor" | "accessoryColor";

type ColorPicker = { field: ColorField; options: DetailColor[]; label: string };

type Section = {
  label: string;
  field: OptionField;
  options: Record<string, string>;
  zoom: { scale: number; origin: string };
  colors?: ColorPicker[];
};

const MATCH_COLORS: DetailColor[] = ["match", ...ALL_COLORS];

const SECTIONS: Section[] = [
  {
    label: "Cabeça",
    field: "shape",
    options: SHAPES,
    zoom: { scale: 1.3, origin: "50% 28%" },
    colors: [{ field: "color", options: BODY_COLORS, label: "Cor do monstrinho" }],
  },
  {
    label: "Corpo",
    field: "body",
    options: BODIES,
    zoom: { scale: 1, origin: "50% 50%" },
    colors: [{ field: "color", options: BODY_COLORS, label: "Cor do monstrinho" }],
  },
  { label: "Olhos", field: "eyes", options: EYES, zoom: { scale: 2.2, origin: "50% 38%" } },
  { label: "Boca", field: "mouth", options: MOUTHS, zoom: { scale: 2.2, origin: "50% 48%" } },
  {
    label: "Cabelo",
    field: "hair",
    options: HAIRS,
    zoom: { scale: 1.5, origin: "50% 20%" },
    colors: [{ field: "hairColor", options: MATCH_COLORS, label: "Cor do cabelo" }],
  },
  {
    label: "Chifres",
    field: "horns",
    options: HORNS,
    zoom: { scale: 1.5, origin: "50% 14%" },
    colors: [{ field: "detailColor", options: MATCH_COLORS, label: "Cor dos chifres e manchas" }],
  },
  {
    label: "Manchas",
    field: "pattern",
    options: PATTERNS,
    zoom: { scale: 1.7, origin: "50% 34%" },
    colors: [{ field: "detailColor", options: MATCH_COLORS, label: "Cor dos chifres e manchas" }],
  },
  {
    label: "Roupa",
    field: "outfit",
    options: OUTFITS,
    zoom: { scale: 1.6, origin: "50% 66%" },
    colors: [
      { field: "outfitColor", options: ALL_COLORS, label: "Cor da roupa" },
      { field: "shoeColor", options: ALL_COLORS, label: "Cor do tênis" },
    ],
  },
  {
    label: "Acessório",
    field: "accessory",
    options: ACCESSORIES,
    zoom: { scale: 1.3, origin: "50% 30%" },
    colors: [{ field: "accessoryColor", options: ALL_COLORS, label: "Cor do acessório" }],
  },
];

function colorName(color: DetailColor) {
  return color === "match" ? "Tom do corpo" : COLOR_NAMES[color];
}

function swatchColor(color: DetailColor, avatar: Avatar) {
  return color === "match" ? shade(PALETTE[avatar.color], -0.25) : PALETTE[color];
}

export function AvatarCreator() {
  const { user, isAvatarEditorOpen, closeAvatarEditor, saveAvatar } = useAuth();
  const [draft, setDraft] = useState<Avatar | null>(null);
  const [sectionIndex, setSectionIndex] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const avatar = draft ?? toValidAvatar(user?.avatar);
  const section = SECTIONS[sectionIndex];

  function change(field: keyof Avatar, value: string) {
    setDraft({ ...avatar, [field]: value });
  }

  function close() {
    setDraft(null);
    setError(null);
    closeAvatarEditor();
  }

  async function handleSave() {
    setIsSaving(true);
    setError(null);

    try {
      await saveAvatar(avatar);
      setDraft(null);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Não foi possível salvar. Tente de novo.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Modal isOpen={isAvatarEditorOpen && Boolean(user)} onClose={close} label="Crie seu monstrinho" size="large">
      <header className="pr-10">
        <p className="text-xs font-medium text-amber-200/80">Foto do passaporte</p>
        <h2 className="mt-1 font-display text-2xl font-bold">Crie seu monstrinho</h2>
      </header>

      <div className="mt-6 grid gap-6 md:grid-cols-[230px_1fr]">
        <div className="flex flex-col items-center md:sticky md:top-0 md:self-start">
          <div className="relative flex aspect-[4/5] w-44 items-end justify-center overflow-hidden rounded-3xl bg-gradient-to-b from-violet-400/25 to-cyan-300/10 ring-1 ring-white/10 md:w-full">
            <motion.div key={avatar.color} initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="animate-float">
              <AvatarFigure avatar={avatar} size={170} />
            </motion.div>
          </div>
          <button
            onClick={() => setDraft(createRandomAvatar())}
            className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold transition-colors hover:bg-white/15"
          >
            <Dices size={15} />
            Sortear
          </button>
        </div>

        <div className="min-w-0">
          <nav className="flex flex-wrap gap-1.5">
            {SECTIONS.map((item, index) => (
              <button
                key={item.label}
                onClick={() => setSectionIndex(index)}
                aria-pressed={index === sectionIndex}
                className={`relative rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${index === sectionIndex ? "text-space-950" : "bg-white/5 text-white/70 hover:bg-white/10 hover:text-white"}`}
              >
                {index === sectionIndex && (
                  <motion.span layoutId="avatar-section" className="absolute inset-0 rounded-full bg-cyan-300" />
                )}
                <span className="relative">{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {Object.entries(section.options).map(([value, label]) => {
              const isSelected = avatar[section.field] === value;

              return (
                <button
                  key={value}
                  onClick={() => change(section.field, value)}
                  aria-pressed={isSelected}
                  className={`flex flex-col items-center rounded-2xl p-1.5 pb-2 text-[11px] leading-tight transition-colors ${isSelected ? "bg-cyan-300/15 text-cyan-100 ring-2 ring-cyan-300" : "bg-white/5 text-white/70 hover:bg-white/10"}`}
                >
                  <span className="flex h-24 w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-b from-violet-400/10 to-transparent">
                    <span style={{ transform: `scale(${section.zoom.scale})`, transformOrigin: section.zoom.origin }}>
                      <AvatarFigure avatar={{ ...avatar, [section.field]: value }} size={64} isAnimated={false} />
                    </span>
                  </span>
                  <span className="mt-1.5 text-center">{label}</span>
                </button>
              );
            })}
          </div>

          {section.colors?.map((picker) => (
            <div key={picker.field} className="mt-5">
              <p className="mb-2 text-xs font-medium text-white/55">{picker.label}</p>
              <div className="flex flex-wrap gap-2">
                {picker.options.map((color) => {
                  const isSelected = avatar[picker.field] === color;

                  return (
                    <button
                      key={color}
                      onClick={() => change(picker.field, color)}
                      aria-label={colorName(color)}
                      title={colorName(color)}
                      aria-pressed={isSelected}
                      style={{ backgroundColor: swatchColor(color, avatar) }}
                      className={`h-9 w-9 rounded-full ring-offset-2 ring-offset-space-900 transition-transform hover:scale-110 ${isSelected ? "scale-110 ring-2 ring-white" : ""}`}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {error && <p className="mt-4 rounded-xl bg-rose-500/15 px-4 py-3 text-sm text-rose-200">{error}</p>}

      <footer className="mt-8 flex flex-wrap items-center justify-end gap-3">
        <button onClick={close} className="px-4 py-3 text-sm text-white/60 hover:text-white">
          Agora não
        </button>
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-300 to-violet-400 px-6 py-3 text-sm font-semibold text-space-950 disabled:opacity-60"
        >
          {isSaving && <LoaderCircle size={16} className="animate-spin" />}
          Salvar monstrinho
        </button>
      </footer>
    </Modal>
  );
}
