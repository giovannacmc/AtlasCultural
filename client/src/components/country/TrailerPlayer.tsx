import { Play } from "lucide-react";
import { useState } from "react";
import { usePlayer } from "../../contexts/PlayerContext";

type Props = {
  youtubeId: string | null;
  imageUrl: string | null;
  title: string;
};

function buildEmbedUrl(youtubeId: string) {
  const params = new URLSearchParams({ autoplay: "1", rel: "0", playsinline: "1", hl: "pt-BR", cc_lang_pref: "pt" });
  return `https://www.youtube-nocookie.com/embed/${youtubeId}?${params}`;
}

export function TrailerPlayer({ youtubeId, imageUrl, title }: Props) {
  const [isPlaying, setIsPlaying] = useState(false);
  const player = usePlayer();

  function startTrailer() {
    player.stop();
    setIsPlaying(true);
  }

  if (isPlaying && youtubeId) {
    return (
      <div className="overflow-hidden rounded-2xl bg-black ring-1 ring-white/10">
        <iframe
          src={buildEmbedUrl(youtubeId)}
          title={`Trailer de ${title}`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="aspect-video w-full"
        />
      </div>
    );
  }

  if (!imageUrl && !youtubeId) {
    return null;
  }

  return (
    <div className="relative overflow-hidden rounded-2xl bg-space-900">
      {imageUrl ? (
        <img src={imageUrl} alt="" className="aspect-video w-full object-cover" />
      ) : (
        <div className="aspect-video w-full bg-gradient-to-br from-violet-500/30 to-cyan-400/20" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-space-950 via-transparent" />
      {youtubeId && (
        <button
          onClick={startTrailer}
          className="group absolute inset-0 flex flex-col items-center justify-center gap-2 text-white"
          aria-label={`Assistir ao trailer de ${title}`}
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/40 backdrop-blur-sm transition-transform group-hover:scale-110 group-hover:bg-cyan-300/30">
            <Play size={24} fill="currentColor" className="translate-x-0.5" />
          </span>
          <span className="rounded-full bg-space-950/60 px-3 py-1 text-xs font-semibold">Ver trailer</span>
        </button>
      )}
    </div>
  );
}
