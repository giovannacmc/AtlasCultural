import { AvatarFigure } from "./AvatarFigure";
import { toValidAvatar, type Avatar } from "./avatarOptions";

type Props = {
  avatar: unknown;
  name: string;
  className?: string;
};

export function AvatarBubble({ avatar, name, className = "h-9 w-9" }: Props) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-cyan-300 to-violet-400 font-display text-sm font-bold text-space-950 ${className}`}
    >
      {avatar ? (
        <AvatarFigure
          avatar={toValidAvatar(avatar as Partial<Avatar>)}
          size={64}
          isAnimated={false}
          className="max-w-none translate-y-3"
        />
      ) : (
        name.charAt(0).toUpperCase()
      )}
    </span>
  );
}
