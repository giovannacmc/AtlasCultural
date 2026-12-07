import type { LucideIcon } from "lucide-react";

type Props = {
  icon: LucideIcon;
  text: string;
};

export function StatusMessage({ icon: Icon, text }: Props) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-white/15 px-6 py-10 text-center text-sm text-white/60">
      <Icon size={32} className="animate-float text-cyan-200/80" />
      <p>{text}</p>
    </div>
  );
}
