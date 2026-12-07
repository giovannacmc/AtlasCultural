import { useId, type ReactNode } from "react";
import { detailColorOf, hairColorOf, PALETTE, shade, type Avatar } from "./avatarOptions";

const INK = "#1f1a3d";
const MOUTH = "#5b1747";
const TONGUE = "#fb7185";
const TOOTH = "#fffdf5";
const SHORTS = "#3b3f7a";
const LEFT_EYE = 88;
const RIGHT_EYE = 112;
const TORSO_TOP = 126;
const FOOT_Y = 232;
const VIEW_BOX = { x: 0, y: -40, width: 200, height: 292 };
const SIDES = [-1, 1];

type Head = {
  path: string;
  top: number;
  eyeY: number;
  mouthY: number;
  topHalf: number;
  eyeHalf: number;
  mouthHalf: number;
};

const HEADS: Record<Avatar["shape"], Head> = {
  bean: {
    path: "M100 20 C146 20 152 60 150 90 C148 120 130 136 100 136 C70 136 52 120 50 90 C48 60 54 20 100 20 Z",
    top: 20,
    eyeY: 72,
    mouthY: 102,
    topHalf: 48,
    eyeHalf: 50,
    mouthHalf: 48,
  },
  drop: {
    path: "M100 14 C120 14 128 40 138 70 C150 106 140 136 100 136 C60 136 50 106 62 70 C72 40 80 14 100 14 Z",
    top: 14,
    eyeY: 76,
    mouthY: 104,
    topHalf: 30,
    eyeHalf: 40,
    mouthHalf: 46,
  },
  tall: {
    path: "M100 0 C124 0 128 20 128 50 L128 114 C128 130 118 136 100 136 C82 136 72 130 72 114 L72 50 C72 20 76 0 100 0 Z",
    top: 0,
    eyeY: 56,
    mouthY: 88,
    topHalf: 28,
    eyeHalf: 28,
    mouthHalf: 28,
  },
  round: {
    path: "M42 80 A58 56 0 1 1 158 80 A58 56 0 1 1 42 80 Z",
    top: 24,
    eyeY: 76,
    mouthY: 104,
    topHalf: 56,
    eyeHalf: 58,
    mouthHalf: 54,
  },
  box: {
    path: "M62 28 H138 Q156 28 156 46 V118 Q156 136 138 136 H62 Q44 136 44 118 V46 Q44 28 62 28 Z",
    top: 28,
    eyeY: 72,
    mouthY: 104,
    topHalf: 56,
    eyeHalf: 56,
    mouthHalf: 56,
  },
  pear: {
    path: "M100 22 C122 22 126 44 128 60 C132 82 152 96 150 116 C148 132 128 138 100 138 C72 138 52 132 50 116 C48 96 68 82 72 60 C74 44 78 22 100 22 Z",
    top: 22,
    eyeY: 66,
    mouthY: 104,
    topHalf: 26,
    eyeHalf: 28,
    mouthHalf: 46,
  },
  cone: {
    path: "M100 4 C108 4 112 12 116 24 L148 116 C152 130 142 138 128 138 H72 C58 138 48 130 52 116 L84 24 C88 12 92 4 100 4 Z",
    top: 8,
    eyeY: 82,
    mouthY: 110,
    topHalf: 20,
    eyeHalf: 36,
    mouthHalf: 46,
  },
};

type Body = {
  path: string;
  shoulderLeft: number;
  shoulderRight: number;
  left: number;
  right: number;
  bottom: number;
  legGap: number;
};

const BODIES: Record<Avatar["body"], Body> = {
  slim: {
    path: "M82 126 H118 Q128 126 130 138 L134 184 Q134 192 126 192 H74 Q66 192 66 184 L70 138 Q72 126 82 126 Z",
    shoulderLeft: 71,
    shoulderRight: 129,
    left: 66,
    right: 134,
    bottom: 192,
    legGap: 11,
  },
  round: {
    path: "M84 126 H116 C142 128 150 158 146 178 C142 196 124 202 100 202 C76 202 58 196 54 178 C50 158 58 128 84 126 Z",
    shoulderLeft: 62,
    shoulderRight: 138,
    left: 52,
    right: 148,
    bottom: 200,
    legGap: 14,
  },
  tall: {
    path: "M84 126 H116 Q126 126 127 138 L128 202 Q128 210 120 210 H80 Q72 210 72 202 L73 138 Q74 126 84 126 Z",
    shoulderLeft: 74,
    shoulderRight: 126,
    left: 72,
    right: 128,
    bottom: 210,
    legGap: 10,
  },
  tiny: {
    path: "M84 126 H116 Q125 126 126 136 L128 168 Q128 176 120 176 H80 Q72 176 72 168 L74 136 Q75 126 84 126 Z",
    shoulderLeft: 75,
    shoulderRight: 125,
    left: 72,
    right: 128,
    bottom: 176,
    legGap: 10,
  },
  triangle: {
    path: "M90 126 H110 Q116 126 118 132 L142 186 Q146 196 134 196 H66 Q54 196 58 186 L82 132 Q84 126 90 126 Z",
    shoulderLeft: 80,
    shoulderRight: 120,
    left: 58,
    right: 142,
    bottom: 196,
    legGap: 13,
  },
  box: {
    path: "M74 126 H126 Q138 126 138 138 V182 Q138 194 126 194 H74 Q62 194 62 182 V138 Q62 126 74 126 Z",
    shoulderLeft: 63,
    shoulderRight: 137,
    left: 62,
    right: 138,
    bottom: 194,
    legGap: 13,
  },
};

type Props = {
  avatar: Avatar;
  size?: number;
  className?: string;
  isAnimated?: boolean;
};

type HeadProps = {
  avatar: Avatar;
  head: Head;
};

type BodyProps = {
  avatar: Avatar;
  body: Body;
  clipId: string;
};

const LONG_SLEEVES: Avatar["outfit"][] = ["hoodie", "jacket", "suit"];
const EAR_HORNS: Avatar["horns"][] = ["cat", "bear"];
const BACK_HAIRS: Avatar["hair"][] = ["chanel", "ponytail", "braids"];

function skinOf(avatar: Avatar) {
  return shade(PALETTE[avatar.color], -0.06);
}

function hasHat(avatar: Avatar) {
  return avatar.accessory === "beanie" || avatar.accessory === "cap";
}

function hairHalf(head: Head) {
  return Math.max(head.topHalf, head.eyeHalf * 0.85) + 4;
}

function hairLine(head: Head) {
  return head.top + (head.eyeY - head.top) * 0.42;
}

function afroCircle(head: Head) {
  return { y: head.top + (head.eyeY - head.top) * 0.55, radius: hairHalf(head) + 14 };
}

function hairLift(avatar: Avatar, head: Head) {
  if (avatar.hair === "afro") {
    const afro = afroCircle(head);
    return Math.max(0, head.top - (afro.y - afro.radius - 12)) * 0.85;
  }

  const lifts: Partial<Record<Avatar["hair"], number>> = {
    swoop: 10,
    chanel: 12,
    quiff: 30,
    ponytail: 10,
    braids: 10,
    spacebuns: 16,
    mohawk: 28,
  };
  return lifts[avatar.hair] ?? 0;
}

function eyeLenses(avatar: Avatar, head: Head) {
  const y = head.eyeY;

  switch (avatar.eyes) {
    case "one":
      return [{ x: 100, y, r: 23 }];
    case "three":
      return [
        { x: 81, y: y + 3, r: 10 },
        { x: 100, y: y - 12, r: 10 },
        { x: 119, y: y + 3, r: 10 },
      ];
    default:
      return [
        { x: LEFT_EYE - 3, y, r: 13 },
        { x: RIGHT_EYE + 3, y, r: 13 },
      ];
  }
}

function Eye({ x, y, rx, ry, pupil, lookX = 0, lookY = 2 }: {
  x: number;
  y: number;
  rx: number;
  ry: number;
  pupil: number;
  lookX?: number;
  lookY?: number;
}) {
  return (
    <g>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="white" />
      <circle cx={x + lookX} cy={y + lookY} r={pupil} fill={INK} />
      <circle cx={x + lookX - pupil * 0.35} cy={y + lookY - pupil * 0.4} r={pupil * 0.3} fill="white" />
    </g>
  );
}

function ClosedEye({ x, y }: { x: number; y: number }) {
  return <path d={`M${x - 9} ${y + 3} Q${x} ${y - 8} ${x + 9} ${y + 3}`} stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none" />;
}

function Eyes({ avatar, head, isAnimated }: HeadProps & { isAnimated: boolean }) {
  const y = head.eyeY;
  let eyes: ReactNode;

  switch (avatar.eyes) {
    case "one":
      eyes = <Eye x={100} y={y} rx={17} ry={19} pupil={8} lookY={3} />;
      break;
    case "three":
      eyes = (
        <>
          <Eye x={81} y={y + 3} rx={8.5} ry={9.5} pupil={4.5} lookX={1} />
          <Eye x={100} y={y - 12} rx={8.5} ry={9.5} pupil={4.5} />
          <Eye x={119} y={y + 3} rx={8.5} ry={9.5} pupil={4.5} lookX={-1} />
        </>
      );
      break;
    case "crazy":
      eyes = (
        <>
          <Eye x={LEFT_EYE - 1} y={y + 2} rx={9} ry={10} pupil={4.5} lookX={-2} lookY={-2} />
          <Eye x={RIGHT_EYE + 2} y={y - 2} rx={12} ry={14} pupil={6} lookX={3} lookY={3} />
        </>
      );
      break;
    case "sleepy": {
      const lid = shade(PALETTE[avatar.color], -0.12);
      eyes = SIDES.map((side) => {
        const x = side < 0 ? LEFT_EYE : RIGHT_EYE;
        return (
          <g key={side}>
            <Eye x={x} y={y} rx={11} ry={13} pupil={5.5} lookY={5} />
            <path d={`M${x - 12} ${y + 1} A12 14 0 0 1 ${x + 12} ${y + 1} Z`} fill={lid} />
          </g>
        );
      });
      break;
    }
    case "happy":
      eyes = (
        <>
          <ClosedEye x={LEFT_EYE} y={y} />
          <ClosedEye x={RIGHT_EYE} y={y} />
        </>
      );
      break;
    case "lashes":
      eyes = SIDES.map((side) => {
        const x = side < 0 ? LEFT_EYE : RIGHT_EYE;
        return (
          <g key={side}>
            <Eye x={x} y={y} rx={11} ry={13} pupil={6} lookX={-side * 2} />
            <path
              d={`M${x - 9} ${y - 9} l-5 -5 M${x - 2} ${y - 12} l-2 -7 M${x + 5} ${y - 11} l2 -7`}
              transform={side > 0 ? `translate(${2 * x} 0) scale(-1 1)` : undefined}
              stroke={INK}
              strokeWidth={2.5}
              strokeLinecap="round"
            />
          </g>
        );
      });
      break;
    default:
      eyes = (
        <>
          <Eye x={LEFT_EYE} y={y} rx={11} ry={13} pupil={6} lookX={2} />
          <Eye x={RIGHT_EYE} y={y} rx={11} ry={13} pupil={6} lookX={-2} />
        </>
      );
  }

  const canBlink = isAnimated && avatar.eyes !== "happy" && avatar.eyes !== "sleepy";

  return (
    <g className={canBlink ? "animate-blink" : undefined} style={{ transformOrigin: `100px ${y}px` }}>
      {eyes}
    </g>
  );
}

function Mouth({ head, type }: { head: Head; type: Avatar["mouth"] }) {
  const y = head.mouthY;

  switch (type) {
    case "bigteeth":
      return (
        <g>
          <path d={`M78 ${y} Q100 ${y - 4} 122 ${y} Q120 ${y + 26} 100 ${y + 26} Q80 ${y + 26} 78 ${y} Z`} fill={MOUTH} />
          <ellipse cx={100} cy={y + 20} rx={11} ry={6} fill={TONGUE} />
          <rect x={90} y={y - 2} width={9.5} height={11} rx={2.5} fill={TOOTH} />
          <rect x={101} y={y - 2} width={9.5} height={11} rx={2.5} fill={TOOTH} />
        </g>
      );
    case "fangs":
      return (
        <g>
          <path d={`M80 ${y} Q100 ${y + 18} 120 ${y} Z`} fill={MOUTH} />
          <path d={`M87 ${y + 2} l3 9 l4 -7.5 z`} fill={TOOTH} />
          <path d={`M113 ${y + 2} l-3 9 l-4 -7.5 z`} fill={TOOTH} />
        </g>
      );
    case "gap":
      return (
        <g>
          <path d={`M78 ${y} Q100 ${y - 2} 122 ${y} Q118 ${y + 22} 100 ${y + 23} Q82 ${y + 22} 78 ${y} Z`} fill={MOUTH} />
          <rect x={84} y={y} width={9} height={8} rx={2} fill={TOOTH} />
          <rect x={107} y={y} width={9} height={8} rx={2} fill={TOOTH} />
          <ellipse cx={100} cy={y + 17} rx={9} ry={5} fill={TONGUE} />
        </g>
      );
    case "shout":
      return (
        <g>
          <ellipse cx={100} cy={y + 13} rx={16} ry={18} fill={MOUTH} />
          <path d={`M86 ${y + 2} Q100 ${y - 6} 114 ${y + 2} L113 ${y + 6} Q100 ${y} 87 ${y + 6} Z`} fill={TOOTH} />
          <ellipse cx={100} cy={y + 24} rx={10} ry={6} fill={TONGUE} />
        </g>
      );
    case "tongue":
      return (
        <g>
          <path d={`M103 ${y + 7} q0 16 9 16 q9 0 9 -16 z`} fill={TONGUE} />
          <path d={`M82 ${y + 2} Q100 ${y + 16} 120 ${y + 2}`} stroke={MOUTH} strokeWidth={5} strokeLinecap="round" fill="none" />
        </g>
      );
    case "smirk":
      return (
        <g stroke={MOUTH} strokeLinecap="round" fill="none">
          <path d={`M84 ${y + 8} Q104 ${y + 14} 118 ${y}`} strokeWidth={5} />
          <path d={`M117 ${y - 4} q4 3 3 8`} strokeWidth={3} />
        </g>
      );
    case "wavy":
      return (
        <path
          d={`M80 ${y + 8} q5 -7 10 0 t10 0 t10 0 t10 0`}
          stroke={MOUTH}
          strokeWidth={4.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      );
    case "kiss":
      return (
        <g fill="#e0457b">
          <ellipse cx={100} cy={y + 5} rx={7} ry={5} />
          <ellipse cx={100} cy={y + 13} rx={8} ry={5.5} />
          <path d={`M95 ${y + 9} h10`} stroke={MOUTH} strokeWidth={2} strokeLinecap="round" />
        </g>
      );
    default:
      return (
        <g>
          <path d={`M74 ${y} Q100 ${y - 2} 126 ${y} Q122 ${y + 24} 100 ${y + 26} Q78 ${y + 24} 74 ${y} Z`} fill={MOUTH} />
          <path d={`M78 ${y + 1} Q100 ${y + 3} 122 ${y + 1} L121 ${y + 8} Q100 ${y + 11} 79 ${y + 8} Z`} fill={TOOTH} />
          <ellipse cx={100} cy={y + 20} rx={10} ry={5} fill={TONGUE} />
        </g>
      );
  }
}

function Lobe({ x, y, r, color }: { x: number; y: number; r: number; color: string }) {
  return (
    <g>
      <circle cx={x} cy={y + 3} r={r} fill={shade(color, -0.2)} />
      <circle cx={x} cy={y} r={r} fill={color} />
    </g>
  );
}

function HairCap({ head, color }: { head: Head; color: string }) {
  const half = hairHalf(head);
  const line = hairLine(head);

  return (
    <path
      d={`M${100 - half} ${line + 8} C${100 - half} ${head.top - 22} ${100 + half} ${head.top - 22} ${100 + half} ${line + 8} Q100 ${line - 4} ${100 - half} ${line + 8} Z`}
      fill={color}
    />
  );
}

function HairBack({ avatar, head }: HeadProps) {
  const color = hairColorOf(avatar);
  const dark = shade(color, -0.12);
  const half = hairHalf(head);
  const line = hairLine(head);

  switch (avatar.hair) {
    case "afro": {
      const afro = afroCircle(head);
      const lobes = Array.from({ length: 14 }, (_, index) => {
        const angle = (index / 14) * Math.PI * 2;
        return { x: 100 + Math.cos(angle) * afro.radius, y: afro.y + Math.sin(angle) * afro.radius * 0.92 };
      });
      return (
        <g>
          {lobes.map((lobe) => (
            <Lobe key={`${lobe.x}-${lobe.y}`} x={lobe.x} y={lobe.y} r={15} color={color} />
          ))}
          <ellipse cx={100} cy={afro.y} rx={afro.radius} ry={afro.radius * 0.92} fill={color} />
          <ellipse cx={100 - afro.radius * 0.45} cy={afro.y - afro.radius * 0.6} rx={12} ry={7} fill="white" opacity={0.22} />
        </g>
      );
    }
    case "chanel": {
      const bottom = head.mouthY + 12;
      return (
        <g fill={dark}>
          <rect x={100 - half - 8} y={line} width={24} height={bottom - line} rx={10} />
          <rect x={100 + half - 16} y={line} width={24} height={bottom - line} rx={10} />
        </g>
      );
    }
    case "ponytail": {
      const points = [
        { x: 100 + half * 0.7, y: head.top - 2, r: 13 },
        { x: 100 + half + 12, y: head.top + 14, r: 15 },
        { x: 100 + half + 20, y: head.top + 40, r: 14 },
        { x: 100 + half + 18, y: head.top + 64, r: 11 },
        { x: 100 + half + 12, y: head.top + 82, r: 8 },
      ];
      return (
        <g>
          {points.map((point) => (
            <Lobe key={point.y} x={point.x} y={point.y} r={point.r} color={color} />
          ))}
          <circle cx={points[1].x - 6} cy={points[1].y - 8} r={6} fill={PALETTE[avatar.accessoryColor]} />
        </g>
      );
    }
    case "braids":
      return (
        <g>
          {SIDES.map((side) => (
            <g key={side}>
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <Lobe key={index} x={100 + side * (half + 2)} y={line + 8 + index * 14} r={9.5 - index * 0.6} color={color} />
              ))}
              <circle cx={100 + side * (half + 2)} cy={line + 8 + 6 * 14 - 2} r={4.5} fill={PALETTE[avatar.accessoryColor]} />
            </g>
          ))}
        </g>
      );
    default:
      return null;
  }
}

function HairFront({ avatar, head }: HeadProps) {
  const color = hairColorOf(avatar);
  const half = hairHalf(head);
  const line = hairLine(head);
  const shine = <path d={`M${100 - half * 0.6} ${head.top - 4} Q${100 - half * 0.2} ${head.top - 12} ${100 + half * 0.1} ${head.top - 10}`} stroke="white" strokeWidth={3.5} strokeLinecap="round" opacity={0.3} fill="none" />;

  if (hasHat(avatar)) {
    return null;
  }

  switch (avatar.hair) {
    case "swoop":
      return (
        <g>
          <HairCap head={head} color={color} />
          <path
            d={`M${100 - half} ${line + 10} C${100 - half * 0.5} ${line + 18} ${100 + half * 0.3} ${line + 12} ${100 + half} ${line} L${100 + half} ${line - 8} C${100 + half * 0.2} ${line + 2} ${100 - half * 0.4} ${line - 2} ${100 - half} ${line - 6} Z`}
            fill={color}
          />
          <path d={`M${100 - half * 0.6} ${line + 6} C${100 - half * 0.1} ${line + 9} ${100 + half * 0.4} ${line + 4} ${100 + half * 0.8} ${line - 4}`} stroke={shade(color, -0.2)} strokeWidth={2.5} fill="none" strokeLinecap="round" />
          {shine}
        </g>
      );
    case "afro":
      return <HairCap head={head} color={color} />;
    case "chanel":
      return (
        <g>
          <path d={`M${100 - half - 8} ${line + 14} C${100 - half - 8} ${head.top - 28} ${100 + half + 8} ${head.top - 28} ${100 + half + 8} ${line + 14} Z`} fill={color} />
          {[-0.5, 0, 0.5].map((step) => (
            <path key={step} d={`M${100 + step * half} ${line + 13} V${line + 2}`} stroke={shade(color, -0.2)} strokeWidth={2} strokeLinecap="round" />
          ))}
          {shine}
        </g>
      );
    case "quiff":
      return (
        <g>
          <HairCap head={head} color={color} />
          <path
            d={`M${100 - half * 0.8} ${line + 4} C${100 - half * 1.05} ${head.top - 26} ${100 + half * 0.2} ${head.top - 46} ${100 + half * 0.95} ${head.top - 20} C${100 + half * 0.55} ${head.top - 24} ${100 + half * 0.15} ${head.top - 14} ${100 + half * 0.1} ${line} Z`}
            fill={color}
          />
          <path d={`M${100 - half * 0.5} ${head.top - 8} C${100 - half * 0.4} ${head.top - 26} ${100 + half * 0.2} ${head.top - 34} ${100 + half * 0.6} ${head.top - 22}`} stroke="white" strokeWidth={3} opacity={0.3} fill="none" strokeLinecap="round" />
        </g>
      );
    case "ponytail":
      return (
        <g>
          <HairCap head={head} color={color} />
          {shine}
        </g>
      );
    case "braids":
      return (
        <g>
          <HairCap head={head} color={color} />
          <path d={`M100 ${head.top - 12} V${line + 2}`} stroke={shade(color, -0.25)} strokeWidth={2.5} strokeLinecap="round" />
        </g>
      );
    case "spacebuns":
      return (
        <g>
          <HairCap head={head} color={color} />
          {SIDES.map((side) => (
            <g key={side}>
              <Lobe x={100 + side * half * 0.65} y={head.top - 10} r={16} color={color} />
              <path d={`M${100 + side * half * 0.65 - 8} ${head.top - 12} q8 -8 16 0`} stroke={shade(color, -0.22)} strokeWidth={2} fill="none" />
            </g>
          ))}
        </g>
      );
    case "mohawk":
      return (
        <g>
          {[
            { y: head.top + 12, r: 9 },
            { y: head.top, r: 10.5 },
            { y: head.top - 12, r: 11.5 },
            { y: head.top - 24, r: 11 },
            { y: head.top - 34, r: 9 },
          ].map((lobe) => (
            <Lobe key={lobe.y} x={100} y={lobe.y} r={lobe.r} color={color} />
          ))}
        </g>
      );
    default:
      return null;
  }
}

function Horns({ avatar, head }: HeadProps) {
  const color = detailColorOf(avatar);
  const dark = shade(color, -0.22);
  const half = Math.max(head.topHalf, 22);
  const top = head.top - (avatar.hair === "none" ? 0 : hairLift(avatar, head));
  const baseY = top + 16;
  const spread = half * 0.62;

  switch (avatar.horns) {
    case "devil":
      return (
        <g fill={color}>
          {SIDES.map((side) => {
            const x = 100 + side * spread;
            return (
              <path
                key={side}
                d={`M${x - 9} ${baseY} Q${x - side * 4} ${baseY - 26} ${x + side * 12} ${baseY - 38} Q${x + side * 8} ${baseY - 16} ${x + 9} ${baseY} Z`}
              />
            );
          })}
        </g>
      );
    case "bull":
      return (
        <g>
          {SIDES.map((side) => {
            const x = 100 + side * (spread + 4);
            return (
              <g key={side}>
                <path
                  d={`M${x - side * 10} ${baseY + 2} Q${x + side * 28} ${baseY + 4} ${x + side * 36} ${baseY - 30} Q${x + side * 18} ${baseY - 12} ${x} ${baseY - 10} Z`}
                  fill={color}
                />
                <path d={`M${x + side * 30} ${baseY - 18} l${side * 6} -12`} stroke={dark} strokeWidth={3} strokeLinecap="round" />
              </g>
            );
          })}
        </g>
      );
    case "ram":
      return (
        <g>
          {SIDES.map((side) => {
            const x = 100 + side * (Math.max(head.topHalf, head.eyeHalf * 0.8) + 2);
            const y = hairLine(head) + 4;
            return (
              <g key={side}>
                <circle cx={x} cy={y} r={14} fill="none" stroke={color} strokeWidth={9} />
                <circle cx={x} cy={y} r={14} fill="none" stroke={dark} strokeWidth={1.5} strokeDasharray="3 4" />
                <circle cx={x} cy={y} r={4} fill={dark} />
              </g>
            );
          })}
        </g>
      );
    case "antlers":
      return (
        <g stroke={color} strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" fill="none">
          {SIDES.map((side) => {
            const x = 100 + side * spread;
            return (
              <path
                key={side}
                d={`M${x} ${baseY} L${x + side * 8} ${baseY - 42} M${x + side * 3} ${baseY - 16} L${x + side * 20} ${baseY - 26} M${x + side * 6} ${baseY - 32} L${x + side * 20} ${baseY - 46} M${x + side * 5} ${baseY - 26} L${x - side * 6} ${baseY - 40}`}
              />
            );
          })}
        </g>
      );
    case "antennae":
      return (
        <g>
          {SIDES.map((side) => {
            const x = 100 + side * spread * 0.6;
            const tipX = x + side * 16;
            const tipY = top - 34;
            return (
              <g key={side}>
                <path d={`M${x} ${baseY} Q${x + side * 2} ${top - 14} ${tipX} ${tipY}`} stroke={skinOf(avatar)} strokeWidth={5} fill="none" strokeLinecap="round" />
                <circle cx={tipX} cy={tipY + 2} r={9} fill={dark} />
                <circle cx={tipX} cy={tipY} r={9} fill={color} />
                <circle cx={tipX - 3} cy={tipY - 3} r={2.5} fill="white" opacity={0.6} />
              </g>
            );
          })}
        </g>
      );
    case "unicorn":
      return (
        <g>
          <path d={`M90 ${top + 14} L100 ${top - 40} L110 ${top + 14} Z`} fill={color} />
          <path d={`M94 ${top - 4} L107 ${top - 10} M92 ${top + 6} L109 ${top - 1} M97 ${top - 17} L104 ${top - 21}`} stroke={dark} strokeWidth={3} strokeLinecap="round" />
        </g>
      );
    default:
      return null;
  }
}

function Ears({ avatar, head }: HeadProps) {
  const half = Math.max(head.topHalf, head.eyeHalf * 0.7);
  const skin = PALETTE[avatar.color];
  const inner = detailColorOf(avatar);

  if (avatar.horns === "cat") {
    return (
      <g strokeLinejoin="round">
        {SIDES.map((side) => {
          const x = 100 + side * (half * 0.75);
          const y = head.top + 14;
          return (
            <g key={side}>
              <path d={`M${x - 15} ${y + 6} L${x + side * 6} ${y - 32} L${x + 15} ${y + 4} Z`} fill={skin} stroke={skin} strokeWidth={6} />
              <path d={`M${x - 7} ${y + 2} L${x + side * 4} ${y - 20} L${x + 7} ${y + 1} Z`} fill={inner} />
            </g>
          );
        })}
      </g>
    );
  }

  if (avatar.horns === "bear") {
    return (
      <g>
        {SIDES.map((side) => {
          const x = 100 + side * (half * 0.85);
          const y = head.top + 6;
          return (
            <g key={side}>
              <circle cx={x} cy={y} r={15} fill={skin} />
              <circle cx={x} cy={y + 1} r={7.5} fill={inner} />
            </g>
          );
        })}
      </g>
    );
  }

  return null;
}

function Pattern({ avatar, head, clipId }: HeadProps & { clipId: string }) {
  const color = detailColorOf(avatar);
  const { top, topHalf, eyeHalf, mouthHalf, mouthY, eyeY } = head;
  let pattern: ReactNode;

  switch (avatar.pattern) {
    case "spots":
      pattern = (
        <g fill={color} opacity={0.85}>
          <circle cx={100 - topHalf * 0.7} cy={top + 22} r={7} />
          <circle cx={100 + eyeHalf * 0.85} cy={eyeY + 8} r={9} />
          <circle cx={100 - mouthHalf * 0.92} cy={mouthY + 12} r={10} />
          <circle cx={100 + mouthHalf * 0.6} cy={mouthY + 28} r={6} />
        </g>
      );
      break;
    case "stripes":
      pattern = (
        <g stroke={color} strokeWidth={6} strokeLinecap="round" fill="none">
          {[0, 1, 2].map((index) => {
            const y = eyeY - 18 + index * 26;
            const inner = eyeHalf * 0.6;
            return (
              <g key={index}>
                <path d={`M20 ${y} Q${100 - inner} ${y + 2} ${100 - inner} ${y + 12}`} />
                <path d={`M180 ${y} Q${100 + inner} ${y + 2} ${100 + inner} ${y + 12}`} />
              </g>
            );
          })}
        </g>
      );
      break;
    case "freckles": {
      const offset = mouthHalf * 0.62;
      pattern = (
        <g fill={shade(PALETTE[avatar.color], -0.3)}>
          {SIDES.map((side) => (
            <g key={side}>
              <circle cx={100 + side * offset} cy={mouthY - 12} r={2.2} />
              <circle cx={100 + side * (offset + 7)} cy={mouthY - 9} r={2.2} />
              <circle cx={100 + side * (offset - 4)} cy={mouthY - 5} r={2.2} />
            </g>
          ))}
        </g>
      );
      break;
    }
    default:
      return null;
  }

  return <g clipPath={`url(#${clipId})`}>{pattern}</g>;
}

function Legs({ avatar, body }: { avatar: Avatar; body: Body }) {
  const skin = skinOf(avatar);
  const shoe = PALETTE[avatar.shoeColor];
  const sole = avatar.shoeColor === "white" ? PALETTE.navy : "white";
  const pants = avatar.outfit === "suit" ? PALETTE[avatar.outfitColor] : null;

  return (
    <g>
      {SIDES.map((side) => {
        const x = 100 + side * body.legGap;
        const footX = 100 + side * 16;
        const flip = side < 0 ? `translate(${2 * footX} 0) scale(-1 1)` : undefined;
        return (
          <g key={side}>
            <path d={`M${x} ${body.bottom - 6} L${footX - side * 2} ${FOOT_Y}`} stroke={pants ?? skin} strokeWidth={pants ? 14 : 9} strokeLinecap="round" />
            <g transform={flip}>
              <path d={`M${footX - 15} 242 Q${footX - 15} 228 ${footX} 228 Q${footX + 17} 228 ${footX + 19} 242 Z`} fill={shoe} />
              <rect x={footX - 16} y={239} width={36} height={6} rx={3} fill={sole} />
              <path d={`M${footX - 4} 234 l6 -2 M${footX - 4} 238 l6 -2`} stroke={sole} strokeWidth={2} strokeLinecap="round" />
            </g>
          </g>
        );
      })}
    </g>
  );
}

function Arms({ avatar, body }: { avatar: Avatar; body: Body }) {
  const skin = skinOf(avatar);
  const outfitColor = PALETTE[avatar.outfitColor];
  const hasLongSleeves = LONG_SLEEVES.includes(avatar.outfit);
  const shortSleeve = avatar.outfit === "overalls" ? "white" : outfitColor;

  return (
    <g>
      {SIDES.map((side) => {
        const shoulder = side < 0 ? body.shoulderLeft : body.shoulderRight;
        const elbowX = shoulder + side * 14;
        const handX = shoulder + side * 16;
        const handY = Math.min(body.bottom + 4, 196);
        const arm = `M${shoulder - side * 3} 138 Q${elbowX} 150 ${handX} ${handY}`;
        return (
          <g key={side}>
            <path d={arm} stroke={skin} strokeWidth={8} strokeLinecap="round" fill="none" />
            {hasLongSleeves && (
              <>
                <path d={`M${shoulder - side * 3} 138 Q${elbowX} 150 ${handX} ${handY - 6}`} stroke={outfitColor} strokeWidth={12} strokeLinecap="round" fill="none" />
                <ellipse cx={handX} cy={handY - 5} rx={7} ry={4} fill={shade(outfitColor, -0.18)} />
              </>
            )}
            <circle cx={handX + side * 1} cy={handY + 4} r={7.5} fill={skin} />
            {!hasLongSleeves && (
              <ellipse cx={shoulder + side * 3} cy={142} rx={9} ry={11} fill={shortSleeve} transform={`rotate(${side * -20} ${shoulder + side * 3} 142)`} />
            )}
          </g>
        );
      })}
    </g>
  );
}

function Hood({ avatar, body }: { avatar: Avatar; body: Body }) {
  if (avatar.outfit !== "hoodie") {
    return null;
  }

  const color = shade(PALETTE[avatar.outfitColor], -0.12);

  return (
    <path
      d={`M${body.shoulderLeft} ${TORSO_TOP + 18} C${body.shoulderLeft - 10} ${TORSO_TOP - 24} ${body.shoulderRight + 10} ${TORSO_TOP - 24} ${body.shoulderRight} ${TORSO_TOP + 18} Z`}
      fill={color}
    />
  );
}

function Outfit({ avatar, body, clipId }: BodyProps) {
  const color = PALETTE[avatar.outfitColor];
  const trim = avatar.outfitColor === "white" ? PALETTE.sky : "white";
  const middleY = (TORSO_TOP + body.bottom) / 2 + 4;
  const torso = <path d={body.path} fill={color} />;
  const shorts = (
    <path
      d={`M${body.left + 2} ${body.bottom - 14} H${body.right - 2} L${body.right} ${body.bottom + 12} H104 L100 ${body.bottom + 2} L96 ${body.bottom + 12} H${body.left} Z`}
      fill={avatar.outfit === "overalls" ? color : SHORTS}
    />
  );
  const clipped = (content: ReactNode) => <g clipPath={`url(#${clipId})`}>{content}</g>;

  switch (avatar.outfit) {
    case "stripes":
      return (
        <g>
          {shorts}
          {torso}
          {clipped(
            [0, 1, 2, 3, 4].map((index) => (
              <rect key={index} x={0} y={TORSO_TOP + 14 + index * 16} width={200} height={7} fill={trim} opacity={0.85} />
            )),
          )}
        </g>
      );
    case "hoodie": {
      const pocketY = middleY + 2;
      return (
        <g>
          {shorts}
          {torso}
          {clipped(
            <>
              <rect x={0} y={body.bottom - 9} width={200} height={12} fill={shade(color, -0.15)} />
              <path d={`M84 ${pocketY} H116 L122 ${pocketY + 18} H78 Z`} fill={shade(color, -0.12)} />
              <path d={`M84 ${pocketY} H116`} stroke={shade(color, -0.25)} strokeWidth={2} />
            </>,
          )}
          <path d={`M94 ${TORSO_TOP + 6} V${TORSO_TOP + 26} M106 ${TORSO_TOP + 6} V${TORSO_TOP + 26}`} stroke={trim} strokeWidth={2.5} strokeLinecap="round" />
          <circle cx={94} cy={TORSO_TOP + 28} r={2.5} fill={trim} />
          <circle cx={106} cy={TORSO_TOP + 28} r={2.5} fill={trim} />
        </g>
      );
    }
    case "jacket":
      return (
        <g>
          {shorts}
          <path d={body.path} fill="white" />
          {clipped(
            <>
              <rect x={0} y={TORSO_TOP} width={93} height={120} fill={color} />
              <rect x={107} y={TORSO_TOP} width={93} height={120} fill={color} />
              <path d={`M93 ${TORSO_TOP} L86 ${TORSO_TOP + 18} M107 ${TORSO_TOP} L114 ${TORSO_TOP + 18}`} stroke={shade(color, -0.25)} strokeWidth={3} />
              <rect x={0} y={body.bottom - 8} width={200} height={10} fill={shade(color, -0.15)} />
            </>,
          )}
        </g>
      );
    case "overalls":
      return (
        <g>
          {shorts}
          <path d={body.path} fill="white" />
          {clipped(
            <>
              <rect x={82} y={middleY - 12} width={36} height={80} rx={6} fill={color} />
              <rect x={0} y={body.bottom - 16} width={200} height={40} fill={color} />
              <path d={`M84 ${middleY - 10} L78 ${TORSO_TOP} M116 ${middleY - 10} L122 ${TORSO_TOP}`} stroke={color} strokeWidth={6} strokeLinecap="round" />
              <circle cx={88} cy={middleY - 4} r={3} fill={INK} />
              <circle cx={112} cy={middleY - 4} r={3} fill={INK} />
            </>,
          )}
        </g>
      );
    case "suit":
      return (
        <g>
          {torso}
          {clipped(
            <>
              <path d={`M86 ${TORSO_TOP} L100 ${TORSO_TOP + 30} L114 ${TORSO_TOP} Z`} fill="white" />
              <path d={`M97 ${TORSO_TOP + 4} h6 l3 18 l-6 7 l-6 -7 z`} fill={TONGUE} />
              <circle cx={100} cy={middleY + 14} r={2.5} fill={shade(color, -0.35)} />
            </>,
          )}
        </g>
      );
    case "dress":
      return (
        <g>
          <path
            d={`M${body.shoulderLeft + 4} ${TORSO_TOP} H${body.shoulderRight - 4} L${body.right + 14} ${body.bottom + 12} Q100 ${body.bottom + 22} ${body.left - 14} ${body.bottom + 12} Z`}
            fill={color}
          />
          <path d={`M${body.shoulderLeft + 2} ${TORSO_TOP + 14} H${body.shoulderRight - 2}`} stroke={trim} strokeWidth={5} opacity={0.8} />
          <path d={`M${body.left - 14} ${body.bottom + 12} Q100 ${body.bottom + 22} ${body.right + 14} ${body.bottom + 12}`} stroke={shade(color, -0.2)} strokeWidth={4} fill="none" />
        </g>
      );
    default:
      return (
        <g>
          {shorts}
          {torso}
          {clipped(<path d={`M82 ${TORSO_TOP} Q100 ${TORSO_TOP + 14} 118 ${TORSO_TOP}`} stroke={trim} strokeWidth={5} fill="none" />)}
          <circle cx={100} cy={middleY} r={6.5} fill={trim} />
          <ellipse cx={100} cy={middleY} rx={12} ry={3.5} stroke={trim} strokeWidth={2.5} fill="none" transform={`rotate(-20 100 ${middleY})`} />
        </g>
      );
  }
}

function Scarf({ avatar, body }: { avatar: Avatar; body: Body }) {
  if (avatar.accessory !== "scarf") {
    return null;
  }

  const color = PALETTE[avatar.accessoryColor];
  const left = body.shoulderLeft + 4;
  const right = body.shoulderRight - 4;

  return (
    <g>
      <rect x={left} y={TORSO_TOP + 2} width={right - left} height={16} rx={8} fill={color} />
      <rect x={108} y={TORSO_TOP + 10} width={14} height={36} rx={5} fill={shade(color, -0.12)} transform={`rotate(-8 108 ${TORSO_TOP + 10})`} />
      <path d={`M${left + 4} ${TORSO_TOP + 10} H${right - 4}`} stroke="white" strokeWidth={3} opacity={0.5} />
      <path d={`M110 ${TORSO_TOP + 40} h12 M110 ${TORSO_TOP + 44} h12`} stroke="white" strokeWidth={2} opacity={0.6} />
    </g>
  );
}

function Glasses({ avatar, head }: HeadProps) {
  const isDark = avatar.accessory === "sunglasses";
  const lenses = eyeLenses(avatar, head);
  const sides = Math.max(head.eyeHalf, lenses[lenses.length - 1].x - 100 + lenses[0].r);

  return (
    <g stroke={INK} strokeWidth={3.5} strokeLinecap="round" fill="none">
      {lenses.length > 1 && (
        <>
          <path d={`M${lenses[0].x - lenses[0].r} ${lenses[0].y - 2} L${100 - sides} ${lenses[0].y - 6}`} />
          <path d={`M${lenses[lenses.length - 1].x + lenses[lenses.length - 1].r} ${lenses[0].y - 2} L${100 + sides} ${lenses[0].y - 6}`} />
        </>
      )}
      {lenses.slice(1).map((lens, index) => {
        const previous = lenses[index];
        const startX = previous.x + previous.r * 0.9;
        const endX = lens.x - lens.r * 0.9;
        const midY = Math.min(previous.y, lens.y) - 3;
        return <path key={lens.x} d={`M${startX} ${previous.y - 2} Q${(startX + endX) / 2} ${midY} ${endX} ${lens.y - 2}`} />;
      })}
      {lenses.map((lens) => (
        <circle key={`${lens.x}-${lens.y}`} cx={lens.x} cy={lens.y} r={lens.r} fill={isDark ? INK : "white"} fillOpacity={isDark ? 0.92 : 0.15} />
      ))}
      {isDark &&
        lenses.map((lens) => (
          <path key={`shine-${lens.x}`} d={`M${lens.x - lens.r * 0.5} ${lens.y - lens.r * 0.15} l${lens.r * 0.4} -${lens.r * 0.4}`} stroke="white" strokeWidth={2.5} opacity={0.7} />
        ))}
    </g>
  );
}

function Accessory({ avatar, head }: HeadProps) {
  const color = PALETTE[avatar.accessoryColor];
  const { eyeY } = head;
  const lift = hasHat(avatar) ? 0 : hairLift(avatar, head);
  const top = head.top - lift;
  const hatHalf = hairHalf(head) - 4;
  const left = 100 - hatHalf;
  const right = 100 + hatHalf;

  switch (avatar.accessory) {
    case "glasses":
    case "sunglasses":
      return <Glasses avatar={avatar} head={head} />;
    case "headphones": {
      const side = head.eyeHalf;
      const bandTop = head.top - 44 - hairLift(avatar, head);
      return (
        <g>
          <path d={`M${100 - side - 6} ${eyeY} C${100 - side - 10} ${bandTop} ${100 + side + 10} ${bandTop} ${100 + side + 6} ${eyeY}`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
          <rect x={100 - side - 16} y={eyeY - 15} width={20} height={32} rx={9} fill={color} />
          <rect x={100 + side - 4} y={eyeY - 15} width={20} height={32} rx={9} fill={color} />
        </g>
      );
    }
    case "bow": {
      const x = 100 + hatHalf * 0.6;
      const y = top + 2;
      return (
        <g fill={color}>
          <path d={`M${x} ${y} L${x - 17} ${y - 11} L${x - 15} ${y + 13} Z`} />
          <path d={`M${x} ${y} L${x + 17} ${y - 11} L${x + 15} ${y + 13} Z`} />
          <circle cx={x} cy={y + 1} r={5.5} fill={shade(color, -0.2)} />
        </g>
      );
    }
    case "beanie":
      return (
        <g fill={color}>
          <circle cx={100} cy={top - 32} r={11} fill="white" />
          <path d={`M${left - 8} ${top + 26} C${left - 8} ${top - 44} ${right + 8} ${top - 44} ${right + 8} ${top + 26} Z`} />
          <rect x={left - 10} y={top + 14} width={hatHalf * 2 + 20} height={18} rx={9} fill={shade(color, -0.15)} />
        </g>
      );
    case "cap":
      return (
        <g>
          <path d={`M${right - 6} ${top + 22} Q${right + 30} ${top + 18} ${right + 34} ${top + 28} Q${right + 10} ${top + 32} ${right - 6} ${top + 30} Z`} fill={shade(color, -0.2)} />
          <path d={`M${left - 6} ${top + 26} C${left - 6} ${top - 36} ${right + 6} ${top - 36} ${right + 6} ${top + 26} Z`} fill={color} />
          <circle cx={100} cy={top - 12} r={4} fill={shade(color, -0.2)} />
          <path d={`M${left + 6} ${top + 8} Q100 ${top - 2} ${right - 6} ${top + 8}`} stroke="white" strokeWidth={3} opacity={0.4} fill="none" />
        </g>
      );
    case "crown":
      return (
        <g transform={`rotate(-8 100 ${top})`}>
          <path d={`M80 ${top + 2} L82 ${top - 22} L92 ${top - 10} L100 ${top - 28} L108 ${top - 10} L118 ${top - 22} L120 ${top + 2} Z`} fill={color} />
          <circle cx={100} cy={top - 6} r={3.5} fill="white" opacity={0.8} />
        </g>
      );
    case "flower": {
      const x = 100 - hatHalf * 0.75;
      const y = top + 8;
      return (
        <g>
          {[0, 72, 144, 216, 288].map((angle) => (
            <ellipse key={angle} cx={x} cy={y - 9} rx={6} ry={9} fill={color} transform={`rotate(${angle} ${x} ${y})`} />
          ))}
          <circle cx={x} cy={y} r={6} fill="#facc15" />
        </g>
      );
    }
    default:
      return null;
  }
}

export function AvatarFigure({ avatar, size = 160, className = "", isAnimated = true }: Props) {
  const id = useId();
  const headClipId = `${id}-head`;
  const bodyClipId = `${id}-body`;
  const gradientId = `${id}-shading`;
  const head = HEADS[avatar.shape];
  const body = BODIES[avatar.body];
  const color = PALETTE[avatar.color];
  const cheekOffset = head.mouthHalf * 0.72;
  const isEarType = EAR_HORNS.includes(avatar.horns);
  const hornsInFront = !isEarType && avatar.hair !== "none" && !BACK_HAIRS.includes(avatar.hair);

  return (
    <svg
      viewBox={`${VIEW_BOX.x} ${VIEW_BOX.y} ${VIEW_BOX.width} ${VIEW_BOX.height}`}
      width={size}
      height={(size * VIEW_BOX.height) / VIEW_BOX.width}
      className={className}
      role="img"
      aria-label="Monstrinho do viajante"
    >
      <defs>
        <clipPath id={headClipId}>
          <path d={head.path} />
        </clipPath>
        <clipPath id={bodyClipId}>
          <path d={body.path} />
        </clipPath>
        <radialGradient id={gradientId} cx="0.35" cy="0.3" r="0.85">
          <stop offset="0" stopColor={shade(color, 0.22)} />
          <stop offset="0.6" stopColor={color} />
          <stop offset="1" stopColor={shade(color, -0.18)} />
        </radialGradient>
      </defs>

      <ellipse cx={100} cy={245} rx={46} ry={5} fill={INK} opacity={0.2} />
      <HairBack avatar={avatar} head={head} />
      <Ears avatar={avatar} head={head} />
      {!isEarType && !hornsInFront && <Horns avatar={avatar} head={head} />}
      <Legs avatar={avatar} body={body} />
      <path d={body.path} fill={skinOf(avatar)} />
      <Outfit avatar={avatar} body={body} clipId={bodyClipId} />
      <Arms avatar={avatar} body={body} />
      <Hood avatar={avatar} body={body} />
      <Scarf avatar={avatar} body={body} />
      <path d={head.path} fill={`url(#${gradientId})`} />
      <Pattern avatar={avatar} head={head} clipId={headClipId} />
      <ellipse cx={100 - cheekOffset} cy={head.mouthY - 2} rx={8} ry={5} fill="#ff5c93" opacity={0.35} />
      <ellipse cx={100 + cheekOffset} cy={head.mouthY - 2} rx={8} ry={5} fill="#ff5c93" opacity={0.35} />
      <Mouth head={head} type={avatar.mouth} />
      <Eyes avatar={avatar} head={head} isAnimated={isAnimated} />
      <HairFront avatar={avatar} head={head} />
      {hornsInFront && <Horns avatar={avatar} head={head} />}
      <Accessory avatar={avatar} head={head} />
    </svg>
  );
}
