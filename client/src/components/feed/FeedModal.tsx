import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Users } from "lucide-react";
import { fetchFeed } from "../../api/reviews";
import { useAuth } from "../../contexts/AuthContext";
import { useProfile } from "../../contexts/ProfileContext";
import { Modal } from "../Modal";
import { ReviewCard } from "../reviews/ReviewCard";
import { PeopleSearch } from "./PeopleSearch";

type Props = {
  isOpen: boolean;
  onClose: () => void;
};

export function FeedModal({ isOpen, onClose }: Props) {
  const { user } = useAuth();
  const { openProfile } = useProfile();
  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ["feed"],
    queryFn: fetchFeed,
    enabled: isOpen && Boolean(user),
    staleTime: 0,
  });

  return (
    <Modal isOpen={isOpen && Boolean(user)} onClose={onClose} label="Amigos" size="large">
      <header className="mb-6 pr-10">
        <p className="text-xs font-medium text-cyan-200/80">Quem você segue</p>
        <h2 className="mt-1 font-display text-2xl font-bold">O que seus amigos andam avaliando</h2>
      </header>

      <PeopleSearch />

      {isLoading && (
        <div className="space-y-3">
          <div className="skeleton h-36 animate-shimmer rounded-2xl" />
          <div className="skeleton h-36 animate-shimmer rounded-2xl" />
        </div>
      )}

      {!isLoading && reviews.length === 0 && (
        <div className="flex flex-col items-center rounded-3xl border border-dashed border-white/15 px-6 py-12 text-center">
          <Users size={34} className="mb-3 text-white/30" />
          <p className="font-display text-base font-semibold">Nada por aqui ainda</p>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/55">
            Digite o @usuário de alguém no campo acima e toque em Seguir para ver as avaliações delas aqui.
          </p>
          {user && (
            <button
              onClick={() => openProfile(user.username)}
              className="mt-5 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-white/85 ring-1 ring-white/15 hover:bg-white/15"
            >
              Ver meu perfil público
            </button>
          )}
        </div>
      )}

      <ul className="space-y-3">
        {reviews.map((review, index) => (
          <motion.li
            key={review.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(index, 8) * 0.05 }}
          >
            <ReviewCard review={review} showItem />
          </motion.li>
        ))}
      </ul>
    </Modal>
  );
}
