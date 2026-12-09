export function Aurora() {
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      <div
        className="absolute h-[85vmin] w-[85vmin] animate-spin-slow rounded-full opacity-60 will-change-transform"
        style={{
          background: "conic-gradient(from 0deg, #22d3ee55, #818cf855, #f472b655, #fde68a33, #22d3ee55)",
          maskImage: "radial-gradient(circle, black 0%, transparent 62%)",
          WebkitMaskImage: "radial-gradient(circle, black 0%, transparent 62%)",
          animationDuration: "40s",
        }}
      />
      <div className="absolute h-[45vmin] w-[45vmin] rounded-full bg-[radial-gradient(circle,rgb(129_140_248/0.3),transparent_70%)]" />
    </div>
  );
}
