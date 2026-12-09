import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Film, Music2 } from "lucide-react";
import { useState } from "react";
import { fetchMyReviews } from "../../api/reviews";
import { useDiscoveries } from "../../hooks/useDiscoveries";
import { useSavedItems } from "../../hooks/useSavedItems";
import type { Discovery } from "../../types/discovery";
import type { Review } from "../../types/review";
import { formatShortDate } from "../../utils/format";
import { Flag } from "../Flag";
import { StarRating } from "../reviews/StarRating";

type Tab = "history" | "reviews" | "saved";

const TABS: { id: Tab; label: string }[] = [
  { id: "history", label: "Histórico" },
  { id: "reviews", label: "Avaliações" },
  { id: "saved", label: "Quero ver e ouvir" },
];

function ItemRow({ item, children }: { item: Discovery | Review; children?: React.ReactNode }) {
  const Icon = item.kind === "song" ? Music2 : Film;

  return (
    <li className="flex gap-3 rounded-xl p-2 transition-colors hover:bg-white/5">
      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-white/5">
        {item.imageUrl && <img src={item.imageUrl} alt="" loading="lazy" className="h-full w-full object-cover" />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 truncate text-sm font-medium">
          <Icon size={13} className="shrink-0 text-white/40" />
          <span className="truncate">{item.title}</span>
        </p>
        <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-white/50">
          <Flag code={item.countryCode} className="shrink-0 text-[11px]" />
          <span className="truncate">{item.subtitle ?? formatShortDate(item.createdAt)}</span>
        </p>
        {children}
      </div>
    </li>
  );
}

function EmptyText({ children }: { children: React.ReactNode }) {
  return <p className="rounded-2xl border border-dashed border-white/15 px-5 py-8 text-center text-sm text-white/50">{children}</p>;
}

export function PassportLists({ isOpen }: { isOpen: boolean }) {
  const [tab, setTab] = useState<Tab>("history");
  const { discoveries } = useDiscoveries();
  const { savedItems } = useSavedItems();
  const { data: reviews = [] } = useQuery({
    queryKey: ["myReviews"],
    queryFn: fetchMyReviews,
    enabled: isOpen,
  });

  return (
    <section className="mt-8">
      <nav className="mb-3 flex flex-wrap gap-1.5">
        {TABS.map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            aria-pressed={tab === item.id}
            className={`relative rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              tab === item.id ? "text-space-950" : "bg-white/5 text-white/70 hover:bg-white/10 hover:text-white"
            }`}
          >
            {tab === item.id && <motion.span layoutId="passport-tab" className="absolute inset-0 rounded-full bg-cyan-300" />}
            <span className="relative">{item.label}</span>
          </button>
        ))}
      </nav>

      {tab === "history" &&
        (discoveries.length > 0 ? (
          <ul className="space-y-1">
            {discoveries.map((discovery) => (
              <ItemRow key={`${discovery.kind}-${discovery.itemId}`} item={discovery} />
            ))}
          </ul>
        ) : (
          <EmptyText>As músicas e os filmes que você marcar aparecem aqui.</EmptyText>
        ))}

      {tab === "reviews" &&
        (reviews.length > 0 ? (
          <ul className="space-y-1">
            {reviews.map((review) => (
              <ItemRow key={review.id} item={review}>
                {review.rating !== null && (
                  <div className="mt-1">
                    <StarRating value={review.rating} size={12} />
                  </div>
                )}
                {review.text && <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-white/65">{review.text}</p>}
              </ItemRow>
            ))}
          </ul>
        ) : (
          <EmptyText>Você ainda não avaliou nada. Abra um filme ou uma música e toque em Avaliar.</EmptyText>
        ))}

      {tab === "saved" &&
        (savedItems.length > 0 ? (
          <ul className="space-y-1">
            {savedItems.map((item) => (
              <ItemRow key={`${item.kind}-${item.itemId}`} item={item} />
            ))}
          </ul>
        ) : (
          <EmptyText>Guarde filmes e músicas para depois com os botões Quero ver e Quero ouvir.</EmptyText>
        ))}
    </section>
  );
}
