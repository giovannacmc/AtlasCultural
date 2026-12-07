type Props = {
  title: string;
  subtitle: string;
};

export function SectionTitle({ title, subtitle }: Props) {
  return (
    <div className="mb-4">
      <h3 className="font-display text-sm font-semibold">{title}</h3>
      <p className="mt-1 text-xs text-white/45">{subtitle}</p>
    </div>
  );
}
