import type { MotionValue } from "framer-motion";
import { useEffect, useRef } from "react";
import { isLowPower } from "../../lib/devicePower";

type Star = {
  x: number;
  y: number;
  z: number;
  tint: string;
};

type ShootingStar = {
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  life: number;
};

const MAX_PIXEL_RATIO = isLowPower ? 1 : 1.5;
const SHOOTING_STAR_MIN_WAIT = 2500;
const SHOOTING_STAR_EXTRA_WAIT = 4000;
const SHOOTING_STAR_TAIL = 9;
const FAR_DEPTH = 1000;
const NEAR_DEPTH = 1;
const WARP_SPEED = 38;
const CRUISE_SPEED = 0.9;
const WARP_DURATION_IN_MS = 2200;
const SCROLL_BOOST = 1.1;
const TINTS = ["255, 255, 255", "186, 230, 253", "165, 243, 252", "254, 240, 138"];

function createStar(spread: number, depth = Math.random() * FAR_DEPTH): Star {
  return {
    x: (Math.random() - 0.5) * spread,
    y: (Math.random() - 0.5) * spread,
    z: depth,
    tint: TINTS[Math.floor(Math.random() * TINTS.length)],
  };
}

function createShootingStar(width: number, height: number): ShootingStar {
  const direction = Math.random() < 0.5 ? -1 : 1;
  const speed = 10 + Math.random() * 8;
  const angle = (20 + Math.random() * 20) * (Math.PI / 180);

  return {
    x: width * (0.15 + Math.random() * 0.7),
    y: height * Math.random() * 0.4,
    velocityX: Math.cos(angle) * speed * direction,
    velocityY: Math.sin(angle) * speed,
    life: 1,
  };
}

function easeOutCubic(progress: number) {
  return 1 - Math.pow(1 - progress, 3);
}

export function Starfield({ progress }: { progress: MotionValue<number> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");

    if (!canvas || !context) {
      return;
    }

    let width = 0;
    let height = 0;
    let spread = 0;
    let stars: Star[] = [];
    let animationFrame = 0;
    let lastTime = performance.now();
    let lastPosition = progress.get() * window.innerHeight;
    let scrollBoost = 0;
    let shootingStars: ShootingStar[] = [];
    let nextShootingStarAt = performance.now() + SHOOTING_STAR_MIN_WAIT;
    const startTime = performance.now();

    function resize() {
      if (!canvas || !context) {
        return;
      }

      const pixelRatio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);
      const amount = window.innerWidth < 768 ? 170 : isLowPower ? 300 : 520;

      width = window.innerWidth;
      height = window.innerHeight;
      spread = Math.max(width, height) * 2;
      canvas.width = width * pixelRatio;
      canvas.height = height * pixelRatio;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      stars = Array.from({ length: amount }, () => createStar(spread));
    }

    function currentSpeed(time: number) {
      const warpProgress = Math.min((time - startTime) / WARP_DURATION_IN_MS, 1);
      const baseSpeed = WARP_SPEED - (WARP_SPEED - CRUISE_SPEED) * easeOutCubic(warpProgress);

      const position = progress.get() * window.innerHeight;
      const scrollDistance = Math.abs(position - lastPosition);
      lastPosition = position;
      scrollBoost = Math.min(scrollBoost * 0.92 + scrollDistance * SCROLL_BOOST, WARP_SPEED);

      return baseSpeed + scrollBoost;
    }

    function draw(time: number) {
      if (!context) {
        return;
      }

      const frameFactor = Math.min((time - lastTime) / 16.7, 3);
      lastTime = time;

      const speed = currentSpeed(time) * frameFactor;
      const centerX = width / 2;
      const centerY = height / 2;
      const focalLength = width * 0.5;

      context.clearRect(0, 0, width, height);
      context.lineCap = "round";

      for (const star of stars) {
        const previousZ = star.z;
        star.z -= speed;

        if (star.z <= NEAR_DEPTH) {
          Object.assign(star, createStar(spread, FAR_DEPTH));
          continue;
        }

        const screenX = centerX + (star.x / star.z) * focalLength;
        const screenY = centerY + (star.y / star.z) * focalLength;
        const tailX = centerX + (star.x / previousZ) * focalLength;
        const tailY = centerY + (star.y / previousZ) * focalLength;

        if (screenX < 0 || screenX > width || screenY < 0 || screenY > height) {
          continue;
        }

        const closeness = 1 - star.z / FAR_DEPTH;

        context.beginPath();
        context.moveTo(tailX, tailY);
        context.lineTo(screenX, screenY);
        context.strokeStyle = `rgba(${star.tint}, ${0.15 + closeness * 0.85})`;
        context.lineWidth = 0.4 + closeness * 1.8;
        context.stroke();
      }

      drawShootingStars(time, frameFactor);
      animationFrame = requestAnimationFrame(draw);
    }

    function drawShootingStars(time: number, frameFactor: number) {
      if (!context) {
        return;
      }

      if (time > nextShootingStarAt) {
        shootingStars.push(createShootingStar(width, height));
        nextShootingStarAt = time + SHOOTING_STAR_MIN_WAIT + Math.random() * SHOOTING_STAR_EXTRA_WAIT;
      }

      for (const shootingStar of shootingStars) {
        shootingStar.x += shootingStar.velocityX * frameFactor;
        shootingStar.y += shootingStar.velocityY * frameFactor;
        shootingStar.life -= 0.012 * frameFactor;

        const tailX = shootingStar.x - shootingStar.velocityX * SHOOTING_STAR_TAIL;
        const tailY = shootingStar.y - shootingStar.velocityY * SHOOTING_STAR_TAIL;
        const gradient = context.createLinearGradient(shootingStar.x, shootingStar.y, tailX, tailY);
        gradient.addColorStop(0, `rgba(255, 255, 255, ${shootingStar.life})`);
        gradient.addColorStop(1, "rgba(165, 243, 252, 0)");

        context.beginPath();
        context.moveTo(shootingStar.x, shootingStar.y);
        context.lineTo(tailX, tailY);
        context.strokeStyle = gradient;
        context.lineWidth = 1.6;
        context.stroke();
      }

      shootingStars = shootingStars.filter((shootingStar) => shootingStar.life > 0);
    }

    resize();
    animationFrame = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);
    };
  }, [progress]);

  return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 -z-10 h-full w-full" />;
}
