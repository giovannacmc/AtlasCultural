import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UserCheck, UserPlus } from "lucide-react";
import { followProfile, unfollowProfile } from "../../api/profiles";
import type { PersonResult } from "../../types/profile";

type Props = {
  person: PersonResult;
  followLabel?: string;
  onChange: (isFollowing: boolean) => void;
};

export function InlineFollowButton({ person, followLabel = "Seguir", onChange }: Props) {
  const queryClient = useQueryClient();

  const toggle = useMutation({
    mutationFn: (willFollow: boolean) =>
      willFollow ? followProfile(person.username) : unfollowProfile(person.username),
    onMutate: (willFollow) => onChange(willFollow),
    onError: (_error, willFollow) => onChange(!willFollow),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["feed"] });
      queryClient.invalidateQueries({ queryKey: ["people"] });
      queryClient.invalidateQueries({ queryKey: ["profile", person.username] });
    },
  });

  if (person.isFollowing) {
    return (
      <button
        onClick={() => toggle.mutate(false)}
        disabled={toggle.isPending}
        aria-label={`Deixar de seguir ${person.name}`}
        className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-white/10 px-3.5 text-xs font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-rose-400/15 hover:text-rose-100"
      >
        <UserCheck size={14} />
        Seguindo
      </button>
    );
  }

  return (
    <button
      onClick={() => toggle.mutate(true)}
      disabled={toggle.isPending}
      aria-label={`${followLabel}: ${person.name}`}
      className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-cyan-300 to-violet-400 px-3.5 text-xs font-bold text-space-950 transition-transform hover:scale-105"
    >
      <UserPlus size={14} />
      {followLabel}
    </button>
  );
}
