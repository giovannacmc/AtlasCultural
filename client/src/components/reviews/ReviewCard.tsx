import { AnimatePresence, motion } from "framer-motion";
import { Film, Flag, Music2 } from "lucide-react";
import { useState } from "react";
import { reportReview } from "../../api/reviews";
import { useAuth } from "../../contexts/AuthContext";
import { useProfile } from "../../contexts/ProfileContext";
import type { ReportReason, Review } from "../../types/review";
import { formatShortDate } from "../../utils/format";
import { AvatarBubble } from "../avatar/AvatarBubble";
import { Flag as CountryFlag } from "../Flag";
import { LikeButton } from "./LikeButton";
import { StarRating } from "./StarRating";

const REPORT_REASONS: { value: ReportReason; label: string }[] = [
  { value: "spoiler", label: "Spoiler sem aviso" },
  { value: "offensive", label: "Ofensiva ou com ódio" },
  { value: "spam", label: "Propaganda ou spam" },
  { value: "other", label: "Outro motivo" },
];

type Props = {
  review: Review;
  isMine?: boolean;
  showItem?: boolean;
  showLikes?: boolean;
};

function ItemHeader({ review }: { review: Review }) {
  const Icon = review.kind === "song" ? Music2 : Film;

  return (
    <div className="mb-3 flex items-center gap-3 border-b border-white/10 pb-3">
      <div className="h-14 w-10 shrink-0 overflow-hidden rounded-md bg-white/5">
        {review.imageUrl && <img src={review.imageUrl} alt="" loading="lazy" className="h-full w-full object-cover" />}
      </div>
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 text-sm font-semibold">
          <Icon size={13} className="shrink-0 text-white/40" />
          <span className="truncate">{review.title}</span>
        </p>
        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-white/45">
          <CountryFlag code={review.countryCode} className="shrink-0 text-[11px]" />
          <span className="truncate">{review.subtitle}</span>
        </p>
      </div>
    </div>
  );
}

function ReportMenu({ reviewId }: { reviewId: string }) {
  const { user, openAuth } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  function open() {
    if (!user) {
      openAuth("login", "Entre na sua conta para denunciar uma avaliação.");
      return;
    }

    setIsOpen((current) => !current);
  }

  async function send(reason: ReportReason) {
    setStatus("sending");

    try {
      await reportReview(reviewId, reason);
      setStatus("sent");
      setIsOpen(false);
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return <span className="text-[11px] text-white/40">Denúncia enviada</span>;
  }

  return (
    <div className="relative">
      <button
        onClick={open}
        aria-expanded={isOpen}
        aria-label="Denunciar avaliação"
        title="Denunciar avaliação"
        className="flex h-7 w-7 items-center justify-center rounded-full text-white/35 transition-colors hover:bg-white/10 hover:text-rose-300"
      >
        <Flag size={13} />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="absolute right-0 top-8 z-10 w-52 rounded-2xl bg-space-900 p-1.5 shadow-xl ring-1 ring-white/10"
          >
            <p className="px-2.5 py-1.5 text-[11px] text-white/45">Por que denunciar?</p>
            {REPORT_REASONS.map((reason) => (
              <button
                key={reason.value}
                onClick={() => send(reason.value)}
                disabled={status === "sending"}
                className="block w-full rounded-xl px-2.5 py-2 text-left text-xs text-white/85 transition-colors hover:bg-white/10 disabled:opacity-50"
              >
                {reason.label}
              </button>
            ))}
            {status === "error" && <p className="px-2.5 py-1.5 text-[11px] text-rose-300">Não deu certo. Tente de novo.</p>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function ReviewCard({ review, isMine = false, showItem = false, showLikes = true }: Props) {
  const { openProfile } = useProfile();
  const [isSpoilerVisible, setIsSpoilerVisible] = useState(false);
  const isHidden = review.hasSpoilers && !isSpoilerVisible && !isMine;

  return (
    <article className="rounded-2xl bg-white/5 p-3.5 ring-1 ring-white/10">
      {showItem && <ItemHeader review={review} />}
      <header className="flex items-center gap-2.5">
        <button
          onClick={() => openProfile(review.author.username)}
          aria-label={`Ver o perfil de ${review.author.name}`}
          className="rounded-full transition-transform hover:scale-105"
        >
          <AvatarBubble avatar={review.author.avatar} name={review.author.name} />
        </button>
        <div className="min-w-0 flex-1">
          <button
            onClick={() => openProfile(review.author.username)}
            className="block max-w-full truncate text-left text-sm font-semibold text-white hover:text-cyan-200"
          >
            {isMine ? "Você" : review.author.name}
            <span className="ml-1.5 text-xs font-normal text-white/40">@{review.author.username}</span>
          </button>
          <div className="flex items-center gap-2">
            {review.rating !== null && <StarRating value={review.rating} size={12} />}
            <span className="text-[11px] text-white/40">{formatShortDate(review.updatedAt)}</span>
          </div>
        </div>
        {!isMine && <ReportMenu reviewId={review.id} />}
      </header>

      {review.text && (
        <div className="mt-2.5">
          {isHidden ? (
            <button
              onClick={() => setIsSpoilerVisible(true)}
              className="w-full rounded-xl bg-amber-300/10 px-3 py-2.5 text-left text-xs text-amber-100 ring-1 ring-amber-300/25 transition-colors hover:bg-amber-300/15"
            >
              Essa avaliação tem spoiler. Toque para ler.
            </button>
          ) : (
            <p className="whitespace-pre-line text-sm leading-relaxed text-white/80">{review.text}</p>
          )}
        </div>
      )}

      {showLikes && (
        <footer className="mt-2 flex justify-end">
          <LikeButton review={review} isMine={isMine} />
        </footer>
      )}
    </article>
  );
}
