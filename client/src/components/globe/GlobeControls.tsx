import { Minus, Plus, RotateCcw } from "lucide-react";
import type { ReactNode } from "react";

type Props = {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
};

function ControlButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className="flex h-11 w-11 items-center justify-center text-white/70 transition-colors hover:bg-white/10 hover:text-white active:scale-90"
    >
      {children}
    </button>
  );
}

export function GlobeControls({ onZoomIn, onZoomOut, onReset }: Props) {
  return (
    <div className="glass absolute left-4 top-1/2 z-10 flex -translate-y-1/2 flex-col overflow-hidden rounded-2xl md:left-6">
      <ControlButton label="Aproximar" onClick={onZoomIn}>
        <Plus size={18} />
      </ControlButton>
      <ControlButton label="Afastar" onClick={onZoomOut}>
        <Minus size={18} />
      </ControlButton>
      <ControlButton label="Voltar à visão inicial" onClick={onReset}>
        <RotateCcw size={16} />
      </ControlButton>
    </div>
  );
}
