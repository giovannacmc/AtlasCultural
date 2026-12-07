import { ArrowLeft, ExternalLink as ExternalLinkIcon, Search } from "lucide-react";
import type { ReactNode } from "react";
import type { ArticleSummary } from "../../types/track";

export function BackButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="mb-4 inline-flex items-center gap-2 text-sm text-cyan-200/80 transition-colors hover:text-cyan-100"
    >
      <ArrowLeft size={16} />
      {label}
    </button>
  );
}

export function InfoChips({ items, className = "mt-3" }: { items: (string | null)[]; className?: string }) {
  const visibleItems = items.filter((item): item is string => Boolean(item));

  return (
    <div className={`flex flex-wrap gap-2 text-xs ${className}`}>
      {visibleItems.map((item) => (
        <span key={item} className="rounded-full bg-white/10 px-3 py-1 text-white/80">
          {item}
        </span>
      ))}
    </div>
  );
}

export function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex gap-3 border-b border-white/5 py-2.5 text-sm last:border-none">
      <dt className="w-28 shrink-0 text-white/45">{label}</dt>
      <dd className="min-w-0 flex-1 text-white/85">{children}</dd>
    </div>
  );
}

const PLATFORM_STYLES = {
  spotify: { name: "Spotify", className: "bg-[#1DB954]/15 text-[#5fe08f] ring-[#1DB954]/40 hover:bg-[#1DB954]/25" },
  youtube: { name: "YouTube", className: "bg-[#FF0033]/15 text-[#ff7a8f] ring-[#FF0033]/40 hover:bg-[#FF0033]/25" },
  deezer: { name: "Deezer", className: "bg-[#A238FF]/15 text-[#c98bff] ring-[#A238FF]/40 hover:bg-[#A238FF]/25" },
  imdb: { name: "IMDb", className: "bg-[#F5C518]/15 text-[#f5d55c] ring-[#F5C518]/40 hover:bg-[#F5C518]/25" },
  tmdb: { name: "TMDB", className: "bg-[#01B4E4]/15 text-[#67d6f5] ring-[#01B4E4]/40 hover:bg-[#01B4E4]/25" },
};

export type Platform = keyof typeof PLATFORM_STYLES;

type PlatformButtonProps = {
  platform: Platform;
  url: string;
  isDirect?: boolean;
  label?: string;
};

export function PlatformButton({ platform, url, isDirect = true, label }: PlatformButtonProps) {
  const style = PLATFORM_STYLES[platform];
  const Icon = isDirect ? ExternalLinkIcon : Search;

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold ring-1 transition-colors ${style.className}`}
    >
      <Icon size={13} />
      {label ?? (isDirect ? style.name : `Buscar no ${style.name}`)}
    </a>
  );
}

export function DetailsSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6">
      <h4 className="mb-2 font-display text-xs font-semibold text-white/60">{title}</h4>
      {children}
    </section>
  );
}

export function AboutText({ article }: { article: ArticleSummary }) {
  return (
    <div>
      <p className="text-sm leading-relaxed text-white/75">{article.text}</p>
      <a
        href={article.url}
        target="_blank"
        rel="noreferrer"
        className="mt-2 inline-flex items-center gap-1 text-xs text-cyan-200/80 hover:text-cyan-100"
      >
        Ler mais na Wikipédia{article.language === "en" ? " (em inglês)" : ""}
        <ExternalLinkIcon size={11} />
      </a>
    </div>
  );
}

export function DetailsSkeleton() {
  return (
    <div className="mt-6 space-y-3">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="skeleton h-4 animate-shimmer rounded-full" style={{ width: `${90 - index * 15}%` }} />
      ))}
    </div>
  );
}
