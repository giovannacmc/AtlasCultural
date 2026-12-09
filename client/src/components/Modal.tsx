import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  label: string;
  size?: "small" | "large";
  children: ReactNode;
};

const FOCUSABLE = "button:not([disabled]), a[href], input:not([disabled]), textarea, select, [tabindex]:not([tabindex='-1'])";

const SIZES = {
  small: "max-w-md",
  large: "max-w-3xl",
};

export function Modal({ isOpen, onClose, label, size = "small", children }: Props) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const focusTimer = window.setTimeout(() => dialogRef.current?.focus(), 50);

    function keepFocusInside(event: KeyboardEvent) {
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE);

      if (!focusable?.length) {
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      const dialogs = document.querySelectorAll("[role=dialog]");
      const isTopDialog = dialogs[dialogs.length - 1] === dialogRef.current;

      if (!isTopDialog) {
        return;
      }

      if (event.key === "Escape") {
        closeRef.current();
      }

      if (event.key === "Tab") {
        keepFocusInside(event);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          data-own-scroll
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="thin-scrollbar fixed inset-0 z-50 overflow-y-auto bg-space-950/85 px-4 py-8 sm:py-14"
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            tabIndex={-1}
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            onClick={(event) => event.stopPropagation()}
            className={`relative mx-auto w-full ${SIZES[size]} rounded-3xl border border-white/10 bg-space-900 p-6 shadow outline-none-[0_30px_80px_rgb(0_0_0/0.6)] sm:p-8`}
          >
            <button
              onClick={onClose}
              aria-label="Fechar"
              className={`absolute right-3 top-3 z-10 flex h-11 w-11 items-center sm:right-4 sm:top-4 sm:h-9 sm:w-9 justify-center rounded-full bg-white/10 text-white/70 transition-all hover:rotate-90 hover:bg-white/20 hover:text-white`}
            >
              <X size={18} />
            </button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
