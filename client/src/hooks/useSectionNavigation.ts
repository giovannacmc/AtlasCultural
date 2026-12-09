import { animate, useMotionValue } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { isLowPower } from "../lib/devicePower";

const SECTION_COUNT = 2;
const TRANSITION_DURATION = isLowPower ? 0.9 : 1.8;
const TRANSITION_EASE = [0.5, 0, 0.2, 1] as const;
const MIN_WHEEL_DELTA = 8;
const MIN_SWIPE_DISTANCE = 40;
const NEXT_KEYS = ["ArrowDown", "PageDown", " "];
const PREVIOUS_KEYS = ["ArrowUp", "PageUp"];

function hasOwnScroll(target: EventTarget | null) {
  return target instanceof Element && Boolean(target.closest("[data-own-scroll]"));
}

function isDialogOpen() {
  return document.querySelector("[aria-modal='true']") !== null;
}

function isTyping(target: EventTarget | null) {
  return target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;
}

export function useSectionNavigation() {
  const progress = useMotionValue(0);
  const [activeSection, setActiveSection] = useState(0);
  const currentSection = useRef(0);
  const isMoving = useRef(false);

  const goToSection = useCallback(
    (index: number) => {
      const target = Math.max(0, Math.min(SECTION_COUNT - 1, index));

      if (isMoving.current || target === currentSection.current) {
        return Promise.resolve();
      }

      isMoving.current = true;
      currentSection.current = target;
      setActiveSection(target);

      return new Promise<void>((resolve) => {
        animate(progress, target, {
          duration: TRANSITION_DURATION,
          ease: TRANSITION_EASE,
          onComplete: () => {
            isMoving.current = false;
            resolve();
          },
        });
      });
    },
    [progress],
  );

  useEffect(() => {
    let touchStartY = 0;

    function handleWheel(event: WheelEvent) {
      if (hasOwnScroll(event.target) || isDialogOpen()) {
        return;
      }

      if (Math.abs(event.deltaY) >= MIN_WHEEL_DELTA) {
        goToSection(currentSection.current + Math.sign(event.deltaY));
      }
    }

    function handleTouchStart(event: TouchEvent) {
      touchStartY = event.touches[0].clientY;
    }

    function handleTouchEnd(event: TouchEvent) {
      if (
        isDialogOpen() ||
        hasOwnScroll(event.target) ||
        (event.target instanceof Element && event.target.closest("[data-no-swipe]"))
      ) {
        return;
      }

      const distance = touchStartY - event.changedTouches[0].clientY;

      if (Math.abs(distance) >= MIN_SWIPE_DISTANCE) {
        goToSection(currentSection.current + Math.sign(distance));
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (isTyping(event.target) || hasOwnScroll(event.target) || isDialogOpen()) {
        return;
      }

      if (NEXT_KEYS.includes(event.key)) {
        event.preventDefault();
        goToSection(currentSection.current + 1);
      }

      if (PREVIOUS_KEYS.includes(event.key)) {
        event.preventDefault();
        goToSection(currentSection.current - 1);
      }
    }

    window.addEventListener("wheel", handleWheel, { passive: true });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [goToSection]);

  return { progress, activeSection, goToSection };
}
