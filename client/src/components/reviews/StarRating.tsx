import { Star } from "lucide-react";
import { useState } from "react";
import { formatStars } from "../../utils/format";

const STARS = [1, 2, 3, 4, 5];

function fillFor(star: number, value: number) {
  return Math.min(Math.max(value - (star - 1), 0), 1);
}

function StarIcon({ fill, size }: { fill: number; size: number }) {
  return (
    <span className="relative inline-block shrink-0" style={{ width: size, height: size }}>
      <Star size={size} strokeWidth={0} fill="currentColor" className="text-white/15" />
      {fill > 0 && (
        <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
          <Star size={size} strokeWidth={0} fill="currentColor" className="text-amber-300" />
        </span>
      )}
    </span>
  );
}

export function StarRating({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${formatStars(value)} de 5 estrelas`}>
      {STARS.map((star) => (
        <StarIcon key={star} fill={fillFor(star, value)} size={size} />
      ))}
    </span>
  );
}

type StarInputProps = {
  value: number | null;
  onChange: (value: number | null) => void;
  size?: number;
};

export function StarInput({ value, onChange, size = 32 }: StarInputProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const shown = hovered ?? value ?? 0;

  function choose(next: number) {
    onChange(next === value ? null : next);
  }

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-1" onMouseLeave={() => setHovered(null)} role="radiogroup" aria-label="Sua nota">
        {STARS.map((star) => (
          <span key={star} className="relative">
            <StarIcon fill={fillFor(star, shown)} size={size} />
            {[star - 0.5, star].map((option, index) => (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={value === option}
                aria-label={`${formatStars(option)} ${option === 1 ? "estrela" : "estrelas"}`}
                onClick={() => choose(option)}
                onMouseEnter={() => setHovered(option)}
                onFocus={() => setHovered(option)}
                onBlur={() => setHovered(null)}
                className={`absolute inset-y-0 w-1/2 cursor-pointer rounded-sm focus-visible:outline-2 focus-visible:outline-cyan-300 ${index === 0 ? "left-0" : "right-0"}`}
              />
            ))}
          </span>
        ))}
      </div>
      <span className="w-8 text-sm font-semibold text-amber-200">{shown ? formatStars(shown) : ""}</span>
    </div>
  );
}
