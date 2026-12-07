import { motion, useMotionValue, useTransform, type MotionValue } from "framer-motion";
import { useId } from "react";

const EYE_MOVEMENT = 1.4;

type Look = {
  x: MotionValue<number>;
  y: MotionValue<number>;
};

type Props = {
  size?: number;
  className?: string;
  look?: Look;
};

export function PlanetLogo({ size = 40, className = "", look }: Props) {
  const gradientId = useId();
  const centered = useMotionValue(0);
  const eyesX = useTransform(look?.x ?? centered, (value) => value * EYE_MOVEMENT);
  const eyesY = useTransform(look?.y ?? centered, (value) => value * EYE_MOVEMENT);

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <defs>
        <radialGradient id={gradientId} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#a5f3fc" />
          <stop offset="55%" stopColor="#818cf8" />
          <stop offset="100%" stopColor="#a855f7" />
        </radialGradient>
      </defs>

      <g transform="rotate(-16 32 41)">
        <ellipse cx="32" cy="41" rx="28" ry="6.5" fill="none" stroke="#fbcfe8" strokeWidth="3" opacity="0.55" />
      </g>

      <circle cx="32" cy="32" r="18" fill={`url(#${gradientId})`} />
      <ellipse cx="25" cy="23" rx="6" ry="3.5" fill="white" opacity="0.35" transform="rotate(-30 25 23)" />
      <circle cx="41" cy="25" r="2.2" fill="white" opacity="0.18" />
      <circle cx="44" cy="40" r="1.6" fill="white" opacity="0.15" />

      <motion.g style={{ x: eyesX, y: eyesY }}>
        <g className="animate-blink" style={{ transformOrigin: "32px 32px" }}>
          <ellipse cx="26.5" cy="32" rx="1.9" ry="2.5" fill="#1e1b4b" />
          <ellipse cx="37.5" cy="32" rx="1.9" ry="2.5" fill="#1e1b4b" />
          <circle cx="27.2" cy="31.1" r="0.7" fill="white" />
          <circle cx="38.2" cy="31.1" r="0.7" fill="white" />
        </g>
      </motion.g>

      <ellipse cx="22.5" cy="36.5" rx="2.8" ry="1.6" fill="#f9a8d4" opacity="0.85" />
      <ellipse cx="41.5" cy="36.5" rx="2.8" ry="1.6" fill="#f9a8d4" opacity="0.85" />
      <path d="M29.5 37 q2.5 2.6 5 0" fill="none" stroke="#1e1b4b" strokeWidth="1.5" strokeLinecap="round" />

      <g transform="rotate(-16 32 41)">
        <path d="M4 41 A28 6.5 0 0 0 60 41" fill="none" stroke="#fbcfe8" strokeWidth="3" strokeLinecap="round" />
      </g>

      <path
        className="animate-twinkle"
        style={{ transformOrigin: "54px 11px" }}
        d="M54 5 L55.4 9.6 L60 11 L55.4 12.4 L54 17 L52.6 12.4 L48 11 L52.6 9.6 Z"
        fill="#fde68a"
      />
    </svg>
  );
}
