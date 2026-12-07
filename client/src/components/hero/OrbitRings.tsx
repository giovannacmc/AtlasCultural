const RINGS = [
  { size: "min(125vw, 1150px)", duration: "80s", dotColor: "bg-cyan-300", reverse: false },
  { size: "min(90vw, 780px)", duration: "50s", dotColor: "bg-pink-300", reverse: true },
  { size: "min(60vw, 480px)", duration: "30s", dotColor: "bg-amber-200", reverse: false },
];

export function OrbitRings() {
  return (
    <div
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
      style={{ transform: "rotate(-14deg) scaleY(0.36)" }}
    >
      {RINGS.map((ring) => (
        <div
          key={ring.size}
          className="absolute animate-orbit rounded-full border border-white/[0.08]"
          style={{
            width: ring.size,
            height: ring.size,
            animationDuration: ring.duration,
            animationDirection: ring.reverse ? "reverse" : "normal",
          }}
        >
          <span
            className={`absolute left-1/2 top-0 h-8 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full ${ring.dotColor} opacity-80 blur-[1px]`}
          />
        </div>
      ))}
    </div>
  );
}
