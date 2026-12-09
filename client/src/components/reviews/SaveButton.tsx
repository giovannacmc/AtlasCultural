import { motion } from "framer-motion";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useSavedItems } from "../../hooks/useSavedItems";
import type { NewDiscovery } from "../../types/discovery";

export function SaveButton({ item }: { item: NewDiscovery }) {
  const { user, openAuth } = useAuth();
  const { isSaved, toggle } = useSavedItems();
  const saved = Boolean(user) && isSaved(item.kind, item.itemId);
  const label = item.kind === "song" ? "Quero ouvir" : "Quero ver";

  function handleClick() {
    if (!user) {
      openAuth("register", `Crie sua conta para guardar ${item.kind === "song" ? "músicas" : "filmes"} na sua lista.`);
      return;
    }

    toggle(item);
  }

  return (
    <motion.button
      onClick={handleClick}
      whileTap={{ scale: 0.92 }}
      aria-pressed={saved}
      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold ring-1 transition-colors ${
        saved ? "bg-cyan-300/20 text-cyan-100 ring-cyan-300/50" : "bg-white/10 text-white/85 ring-white/15 hover:bg-white/15"
      }`}
    >
      {saved ? <BookmarkCheck size={14} strokeWidth={2.5} /> : <Bookmark size={14} strokeWidth={2.5} />}
      {saved ? `Na lista "${label}"` : label}
    </motion.button>
  );
}
