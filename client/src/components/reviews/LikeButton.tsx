import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { useState } from "react";
import { likeReview, unlikeReview } from "../../api/reviews";
import { useAuth } from "../../contexts/AuthContext";
import type { Review } from "../../types/review";

type Props = {
  review: Review;
  isMine: boolean;
};

export function LikeButton({ review, isMine }: Props) {
  const { user, openAuth } = useAuth();
  const [isLiked, setIsLiked] = useState(review.likedByMe);
  const [count, setCount] = useState(review.likesCount);
  const [isSending, setIsSending] = useState(false);

  async function toggle() {
    if (!user) {
      openAuth("register", "Crie uma conta para curtir avaliações.");
      return;
    }

    const willLike = !isLiked;
    setIsLiked(willLike);
    setCount((current) => current + (willLike ? 1 : -1));
    setIsSending(true);

    try {
      await (willLike ? likeReview(review.id) : unlikeReview(review.id));
    } catch {
      setIsLiked(!willLike);
      setCount((current) => current + (willLike ? -1 : 1));
    } finally {
      setIsSending(false);
    }
  }

  const label = count === 1 ? "1 curtida" : `${count} curtidas`;

  if (isMine) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-white/45">
        <Heart size={14} />
        {label}
      </span>
    );
  }

  return (
    <button
      onClick={toggle}
      disabled={isSending}
      aria-pressed={isLiked}
      aria-label={isLiked ? "Descurtir avaliação" : "Curtir avaliação"}
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs transition-colors ${
        isLiked ? "text-rose-300" : "text-white/50 hover:bg-white/10 hover:text-white"
      }`}
    >
      <motion.span key={String(isLiked)} initial={{ scale: isLiked ? 0.4 : 1 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 15 }}>
        <Heart size={14} className={isLiked ? "fill-rose-400 text-rose-400" : ""} />
      </motion.span>
      {label}
    </button>
  );
}
