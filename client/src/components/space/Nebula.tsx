export function Nebula() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-20 overflow-hidden bg-space-950">
      <div className="absolute -left-1/4 -top-1/4 h-[80vmax] w-[80vmax] animate-drift rounded-full will-change-transform bg-[radial-gradient(circle,rgb(79_70_229/0.22),transparent_60%)]" />
      <div className="absolute -right-1/4 top-1/4 h-[70vmax] w-[70vmax] animate-drift-slow rounded-full will-change-transform bg-[radial-gradient(circle,rgb(14_165_233/0.14),transparent_60%)]" />
      <div className="absolute -bottom-1/3 left-1/4 h-[60vmax] w-[60vmax] animate-drift rounded-full will-change-transform bg-[radial-gradient(circle,rgb(217_119_6/0.1),transparent_60%)]" />
    </div>
  );
}
