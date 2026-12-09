import { Maximize2, Minimize2, Play, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePlayer } from "../../contexts/PlayerContext";
import { formatLanguage } from "../../utils/format";

type Props = {
  youtubeId: string | null;
  language: string | null;
  imageUrl: string | null;
  title: string;
};

type Mode = "idle" | "inline" | "theater";

const YOUTUBE_ORIGIN = "https://www.youtube-nocookie.com";
const FULLSCREEN_WAIT_IN_MS = 500;

function buildEmbedUrl(youtubeId: string, trailerLanguage: string | null, startAt: number, hasOwnFullscreen: boolean) {
  const viewerLanguage = navigator.language || "pt-BR";
  const viewerBaseLanguage = viewerLanguage.split("-")[0].toLowerCase();
  const params = new URLSearchParams({
    autoplay: "1",
    rel: "0",
    playsinline: "1",
    enablejsapi: "1",
    origin: window.location.origin,
    start: String(startAt),
    hl: viewerLanguage,
    cc_lang_pref: viewerBaseLanguage,
    cc_load_policy: trailerLanguage === viewerBaseLanguage ? "0" : "1",
    fs: hasOwnFullscreen ? "0" : "1",
  });
  return `${YOUTUBE_ORIGIN}/embed/${youtubeId}?${params}`;
}

function describeLanguage(language: string | null) {
  if (!language) {
    return "Trailer";
  }

  return language === "pt" ? "Trailer em português" : `Trailer em ${formatLanguage(language).toLowerCase()}`;
}

type VideoFrameProps = {
  src: string;
  title: string;
  className: string;
  onTime: (seconds: number) => void;
};

function VideoFrame({ src, title, className, onTime }: VideoFrameProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (event.origin !== YOUTUBE_ORIGIN || event.source !== iframeRef.current?.contentWindow) {
        return;
      }

      try {
        const data = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
        const currentTime = data?.info?.currentTime;

        if (typeof currentTime === "number") {
          onTime(currentTime);
        }
      } catch {
        return;
      }
    }

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [onTime]);

  function startListening() {
    iframeRef.current?.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), YOUTUBE_ORIGIN);
  }

  return (
    <iframe
      ref={iframeRef}
      src={src}
      title={title}
      onLoad={startListening}
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
      className={className}
    />
  );
}

function PlayerBar({
  language,
  expandLabel,
  isExpanded,
  onExpand,
  onClose,
}: {
  language: string | null;
  expandLabel: string;
  isExpanded: boolean;
  onExpand: () => void;
  onClose: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2 bg-space-950 px-3 py-2">
      <span className="truncate text-[11px] font-medium text-white/55">{describeLanguage(language)}</span>
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          onClick={onExpand}
          className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-cyan-300/25"
        >
          {isExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          {expandLabel}
        </button>
        <button
          onClick={onClose}
          aria-label="Fechar trailer"
          title="Fechar trailer"
          className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-rose-400/30"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}

export function TrailerPlayer({ youtubeId, language, imageUrl, title }: Props) {
  const frameRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef(0);
  const [mode, setMode] = useState<Mode>("idle");
  const [startAt, setStartAt] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [canFullscreen] = useState(() => document.fullscreenEnabled);
  const player = usePlayer();

  useEffect(() => {
    function handleChange() {
      setIsFullscreen(document.fullscreenElement === frameRef.current);
    }

    document.addEventListener("fullscreenchange", handleChange);
    return () => document.removeEventListener("fullscreenchange", handleChange);
  }, []);

  useEffect(() => {
    if (mode !== "theater") {
      return;
    }

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.stopPropagation();
        switchMode("inline");
      }
    }

    window.addEventListener("keydown", handleKey, true);
    return () => window.removeEventListener("keydown", handleKey, true);
  }, [mode]);

  function saveTime(seconds: number) {
    timeRef.current = seconds;
  }

  function switchMode(nextMode: Mode) {
    setStartAt(Math.floor(timeRef.current));
    setMode(nextMode);
  }

  function startTrailer() {
    player.stop();
    timeRef.current = 0;
    setStartAt(0);
    setMode("inline");
  }

  function expand() {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
      return;
    }

    if (!canFullscreen || !frameRef.current) {
      switchMode("theater");
      return;
    }

    const frame = frameRef.current;
    frame.requestFullscreen().catch(() => switchMode("theater"));
    window.setTimeout(() => {
      if (document.fullscreenElement !== frame) {
        switchMode("theater");
      }
    }, FULLSCREEN_WAIT_IN_MS);
  }

  function closeTrailer() {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }

    setMode("idle");
  }

  if (mode === "inline" && youtubeId) {
    return (
      <div
        ref={frameRef}
        className={`flex flex-col overflow-hidden bg-black ${isFullscreen ? "h-full w-full" : "rounded-2xl ring-1 ring-white/10"}`}
      >
        <VideoFrame
          src={buildEmbedUrl(youtubeId, language, startAt, canFullscreen)}
          title={`Trailer de ${title}`}
          onTime={saveTime}
          className={isFullscreen ? "min-h-0 w-full flex-1" : "aspect-video w-full"}
        />
        <PlayerBar
          language={language}
          expandLabel={isFullscreen ? "Sair da tela cheia" : "Ampliar"}
          isExpanded={isFullscreen}
          onExpand={expand}
          onClose={closeTrailer}
        />
      </div>
    );
  }

  if (!imageUrl && !youtubeId) {
    return null;
  }

  return (
    <>
      <div className="relative overflow-hidden rounded-2xl bg-space-900">
        {imageUrl ? (
          <img src={imageUrl} alt="" className="aspect-video w-full object-cover" />
        ) : (
          <div className="aspect-video w-full bg-gradient-to-br from-violet-500/30 to-cyan-400/20" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-space-950 via-transparent" />
        {youtubeId && mode === "idle" && (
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
        {mode === "theater" && (
          <p className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-white/80">
            Trailer aberto em tela ampliada
          </p>
        )}
      </div>

      {mode === "theater" &&
        youtubeId &&
        createPortal(
          <div
            className="fixed inset-0 z-[200] flex items-center justify-center bg-space-950/95 p-3 backdrop-blur-sm sm:p-8"
            role="dialog"
            aria-label={`Trailer de ${title}`}
            onClick={() => switchMode("inline")}
          >
            <div
              className="w-full max-w-6xl overflow-hidden rounded-2xl bg-black ring-1 ring-white/10"
              onClick={(event) => event.stopPropagation()}
            >
              <VideoFrame
                src={buildEmbedUrl(youtubeId, language, startAt, canFullscreen)}
                title={`Trailer de ${title}`}
                onTime={saveTime}
                className="aspect-video max-h-[80vh] w-full"
              />
              <PlayerBar
                language={language}
                expandLabel="Reduzir"
                isExpanded
                onExpand={() => switchMode("inline")}
                onClose={closeTrailer}
              />
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
