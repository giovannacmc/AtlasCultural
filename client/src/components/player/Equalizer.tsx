const BAR_DELAYS = ["0s", "0.25s", "0.5s", "0.15s"];

export function Equalizer({ isPlaying }: { isPlaying: boolean }) {
  return (
    <span className="flex h-4 items-end gap-[3px]">
      {BAR_DELAYS.map((delay) => (
        <span
          key={delay}
          style={{ animationDelay: delay }}
          className={`h-full w-[3px] origin-bottom rounded-full bg-cyan-300 ${isPlaying ? "animate-equalizer" : "scale-y-25"}`}
        />
      ))}
    </span>
  );
}
