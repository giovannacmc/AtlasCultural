import { AnimatePresence, motion } from "framer-motion";
import { Check, Plus } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useDiscoveries } from "../../hooks/useDiscoveries";
import type { NewDiscovery } from "../../types/discovery";

export function KnownButton({ discovery }: { discovery: NewDiscovery }) {
  const { user, openAuth } = useAuth();
  const { isKnown, toggle } = useDiscoveries();
  const known = Boolean(user) && isKnown(discovery.kind, discovery.itemId);
  const itemName = discovery.kind === "song" ? "essa música" : "esse filme";

  function handleClick() {
    if (!user) {
      openAuth("register", `Crie sua conta para marcar ${itemName} e ganhar o carimbo do país no seu passaporte.`);
      return;
    }

    toggle(discovery);
  }

  return (
    <motion.button
      onClick={handleClick}
      whileTap={{ scale: 0.92 }}
      aria-pressed={known}
      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold ring-1 transition-colors ${
        known
          ? "bg-amber-300/20 text-amber-200 ring-amber-300/50"
          : "bg-white/10 text-white/85 ring-white/15 hover:bg-white/15"
      }`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={known ? "known" : "unknown"}
          initial={{ scale: 0, rotate: -90 }}
          animate={{ scale: 1, rotate: 0 }}
          exit={{ scale: 0, rotate: 90 }}
          transition={{ type: "spring", stiffness: 400, damping: 18 }}
        >
          {known ? <Check size={14} strokeWidth={3} /> : <Plus size={14} strokeWidth={3} />}
        </motion.span>
      </AnimatePresence>
      {known ? "Já conheço" : "Marcar como conhecido"}
    </motion.button>
  );
}
