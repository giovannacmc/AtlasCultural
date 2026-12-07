const ORBIT_TEXT = "filmes ✦ músicas ✦ 250 países ✦ uma viagem cultural ✦";
const CIRCUMFERENCE = 2 * Math.PI * 82;

export function OrbitText() {
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full animate-spin-slow" style={{ animationDuration: "28s" }} aria-hidden="true">
      <defs>
        <path id="orbit-text-path" d="M100 100 m-82 0 a82 82 0 1 1 164 0 a82 82 0 1 1 -164 0" />
      </defs>
      <text className="fill-white/55 font-display text-[10px] font-medium uppercase">
        <textPath href="#orbit-text-path" textLength={CIRCUMFERENCE - 8} lengthAdjust="spacing">
          {ORBIT_TEXT}
        </textPath>
      </text>
    </svg>
  );
}
