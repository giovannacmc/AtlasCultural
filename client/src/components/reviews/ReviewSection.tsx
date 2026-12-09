import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LoaderCircle, PenLine, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { deleteReview, fetchItemReviews, saveReview } from "../../api/reviews";
import { useAuth } from "../../contexts/AuthContext";
import type { NewDiscovery } from "../../types/discovery";
import type { Review } from "../../types/review";
import { ReviewCard } from "./ReviewCard";
import { formatStars } from "../../utils/format";
import { StarInput, StarRating } from "./StarRating";

const MAX_TEXT_LENGTH = 2000;

type Props = {
  item: NewDiscovery;
};

function ReviewForm({ item, mine, onDone }: { item: NewDiscovery; mine: Review | null; onDone: () => void }) {
  const queryClient = useQueryClient();
  const [rating, setRating] = useState<number | null>(mine?.rating ?? null);
  const [text, setText] = useState(mine?.text ?? "");
  const [hasSpoilers, setHasSpoilers] = useState(mine?.hasSpoilers ?? false);
  const itemName = item.kind === "song" ? "dessa música" : "desse filme";

  function refresh() {
    queryClient.invalidateQueries({ queryKey: ["reviews", item.kind, item.itemId] });
    queryClient.invalidateQueries({ queryKey: ["myReviews"] });
    queryClient.invalidateQueries({ queryKey: ["discoveries"] });
    queryClient.invalidateQueries({ queryKey: ["passport"] });
  }

  const save = useMutation({
    mutationFn: () =>
      saveReview(item.kind, item.itemId, {
        countryCode: item.countryCode,
        title: item.title,
        subtitle: item.subtitle,
        imageUrl: item.imageUrl,
        rating,
        text: text.trim() || null,
        hasSpoilers,
      }),
    onSuccess: () => {
      refresh();
      onDone();
    },
  });

  const remove = useMutation({
    mutationFn: () => deleteReview(item.kind, item.itemId),
    onSuccess: () => {
      refresh();
      onDone();
    },
  });

  const canSave = rating !== null || text.trim().length > 0;
  const error = save.error ?? remove.error;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (canSave) {
      save.mutate();
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl bg-white/5 p-4 ring-1 ring-cyan-300/25">
      <p className="text-xs font-medium text-white/55">Sua nota {itemName}</p>
      <div className="mt-2">
        <StarInput value={rating} onChange={setRating} />
      </div>

      <label className="mt-4 block">
        <span className="sr-only">Sua avaliação</span>
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value.slice(0, MAX_TEXT_LENGTH))}
          rows={4}
          placeholder="Conte o que achou (opcional)"
          className="w-full resize-y rounded-xl bg-space-950/60 px-3.5 py-3 text-sm text-white ring-1 ring-white/10 placeholder:text-white/35 focus:outline-none focus:ring-cyan-300/60"
        />
      </label>

      <div className="mt-2 flex items-center justify-between gap-3">
        <label className="flex cursor-pointer items-center gap-2 text-xs text-white/70">
          <input
            type="checkbox"
            checked={hasSpoilers}
            onChange={(event) => setHasSpoilers(event.target.checked)}
            className="h-4 w-4 accent-cyan-300"
          />
          Tem spoiler
        </label>
        <span className="text-[11px] text-white/35">
          {text.length}/{MAX_TEXT_LENGTH}
        </span>
      </div>

      {error && <p className="mt-3 rounded-xl bg-rose-500/15 px-3 py-2 text-xs text-rose-200">{error.message}</p>}

      <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
        {mine && (
          <button
            type="button"
            onClick={() => remove.mutate()}
            disabled={remove.isPending}
            className="mr-auto inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs text-white/55 transition-colors hover:bg-rose-400/15 hover:text-rose-200"
          >
            <Trash2 size={13} />
            Apagar
          </button>
        )}
        <button type="button" onClick={onDone} className="px-3 py-2 text-xs text-white/60 hover:text-white">
          Cancelar
        </button>
        <button
          type="submit"
          disabled={!canSave || save.isPending}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-300 to-violet-400 px-5 py-2 text-xs font-semibold text-space-950 disabled:opacity-50"
        >
          {save.isPending && <LoaderCircle size={14} className="animate-spin" />}
          Salvar avaliação
        </button>
      </div>
    </form>
  );
}

export function ReviewSection({ item }: Props) {
  const { user, openAuth } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const { data, isLoading } = useQuery({
    queryKey: ["reviews", item.kind, item.itemId, user?.id ?? "guest"],
    queryFn: () => fetchItemReviews(item.kind, item.itemId),
  });
  const itemName = item.kind === "song" ? "essa música" : "esse filme";

  function startReview() {
    if (!user) {
      openAuth("register", `Crie sua conta para avaliar ${itemName} e ver o que as outras pessoas acharam.`);
      return;
    }

    setIsEditing(true);
  }

  return (
    <section className="mt-6">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <h4 className="font-display text-xs font-semibold text-white/60">Avaliações no Atlas</h4>
          {data && data.average !== null ? (
            <div className="mt-1.5 flex items-center gap-2">
              <StarRating value={data.average} size={16} />
              <span className="text-sm font-semibold text-amber-200">{formatStars(data.average)}</span>
              <span className="text-xs text-white/45">
                {data.ratingsCount} {data.ratingsCount === 1 ? "nota" : "notas"}
              </span>
            </div>
          ) : (
            !isLoading && <p className="mt-1 text-xs text-white/45">Ninguém avaliou ainda. Seja a primeira pessoa!</p>
          )}
        </div>
        {!isEditing && !data?.mine && (
          <button
            onClick={startReview}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-cyan-300/15 px-3.5 py-2 text-xs font-semibold text-cyan-100 ring-1 ring-cyan-300/40 transition-colors hover:bg-cyan-300/25"
          >
            <PenLine size={13} />
            Avaliar
          </button>
        )}
      </div>

      {isLoading && <div className="skeleton h-24 animate-shimmer rounded-2xl" />}

      <div className="space-y-2.5">
        {isEditing && user && <ReviewForm item={item} mine={data?.mine ?? null} onDone={() => setIsEditing(false)} />}

        {!isEditing && data?.mine && (
          <div>
            <ReviewCard review={data.mine} isMine />
            <button
              onClick={() => setIsEditing(true)}
              className="mt-1.5 inline-flex items-center gap-1.5 px-1 text-xs font-medium text-cyan-200/80 hover:text-cyan-100"
            >
              <PenLine size={12} />
              Editar minha avaliação
            </button>
          </div>
        )}

        {data?.reviews.map((review) => (
          <ReviewCard key={review.id} review={review} />
        ))}
      </div>
    </section>
  );
}
