import { animate } from "framer-motion";
import { useCallback, useEffect, useRef } from "react";

const SECTION_COUNT = 2;
const TRANSITION_DURATION = 2.4;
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

function canScrollInside(target: EventTarget | null, direction: number) {
  let element = target instanceof Element ? target : null;

  while (element) {
    const { overflowY } = window.getComputedStyle(element);
    const isScrollable = (overflowY === "auto" || overflowY === "scroll") && element.scrollHeight > element.clientHeight;

    if (isScrollable) {
      const canGoDown = element.scrollTop + element.clientHeight < element.scrollHeight - 1;
      const canGoUp = element.scrollTop > 0;

      if ((direction > 0 && canGoDown) || (direction < 0 && canGoUp)) {
        return true;
      }
    }

    if (element.hasAttribute("data-own-scroll")) {
      return false;
    }

    element = element.parentElement;
  }

  return false;
}

function isTyping(target: EventTarget | null) {
  return target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;
}

export function useSectionNavigation() {
  const currentSection = useRef(0);
  const isMoving = useRef(false);

  const goToSection = useCallback((index: number) => {
    const target = Math.max(0, Math.min(SECTION_COUNT - 1, index));
    const targetScroll = target * window.innerHeight;

    if (isMoving.current || Math.abs(window.scrollY - targetScroll) < 2) {
      return;
    }

    isMoving.current = true;
    currentSection.current = target;

    animate(window.scrollY, targetScroll, {
      duration: TRANSITION_DURATION,
      ease: TRANSITION_EASE,
      onUpdate: (value) => window.scrollTo(0, value),
      onComplete: () => {
        isMoving.current = false;
      },
    });
  }, []);

  useEffect(() => {
    let touchStartY = 0;
    let touchLastY = 0;

    function handleWheel(event: WheelEvent) {
      if (hasOwnScroll(event.target)) {
        if (!canScrollInside(event.target, event.deltaY)) {
          event.preventDefault();
        }
        return;
      }

      event.preventDefault();

      if (isDialogOpen()) {
        return;
      }

      if (Math.abs(event.deltaY) >= MIN_WHEEL_DELTA) {
        goToSection(currentSection.current + Math.sign(event.deltaY));
      }
    }

    function handleTouchStart(event: TouchEvent) {
      touchStartY = event.touches[0].clientY;
      touchLastY = touchStartY;
    }

    function handleTouchMove(event: TouchEvent) {
      const currentY = event.touches[0].clientY;
      const direction = touchLastY - currentY;
      touchLastY = currentY;

      if (hasOwnScroll(event.target) && direction === 0) {
        return;
      }

      if (!hasOwnScroll(event.target) || !canScrollInside(event.target, direction)) {
        event.preventDefault();
      }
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

    function handleResize() {
      window.scrollTo(0, currentSection.current * window.innerHeight);
    }

    history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: false });
    window.addEventListener("touchend", handleTouchEnd);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
    };
  }, [goToSection]);

  return goToSection;
}
