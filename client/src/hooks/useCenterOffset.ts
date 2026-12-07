import { useEffect, useRef, type RefObject } from "react";

export function useCenterOffset(
  elementRef: RefObject<HTMLElement | null>,
  containerRef: RefObject<HTMLElement | null>,
  isLayoutReady: boolean,
) {
  const offsetRef = useRef(0);

  useEffect(() => {
    function measure() {
      const element = elementRef.current;
      const container = containerRef.current;

      if (!element || !container) {
        return;
      }

      const elementBox = element.getBoundingClientRect();
      const containerBox = container.getBoundingClientRect();
      const elementCenter = elementBox.top + elementBox.height / 2 - containerBox.top;
      offsetRef.current = containerBox.height / 2 - elementCenter;
    }

    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [elementRef, containerRef, isLayoutReady]);

  return offsetRef;
}
