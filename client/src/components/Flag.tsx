type Props = {
  code: string;
  className?: string;
};

export function Flag({ code, className = "" }: Props) {
  return <span className={`fi fi-${code.toLowerCase()} rounded-[3px] shadow-sm ${className}`} />;
}
