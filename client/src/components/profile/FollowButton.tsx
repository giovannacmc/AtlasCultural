import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UserCheck, UserPlus } from "lucide-react";
import { followProfile, unfollowProfile } from "../../api/profiles";
import { useAuth } from "../../contexts/AuthContext";
import type { PublicProfile } from "../../types/profile";

export function FollowButton({ profile }: { profile: PublicProfile }) {
  const queryClient = useQueryClient();
  const { user, openAuth } = useAuth();
  const profileKey = ["profile", profile.username];

  const toggle = useMutation({
    mutationFn: (willFollow: boolean) => (willFollow ? followProfile(profile.username) : unfollowProfile(profile.username)),
    onMutate: (willFollow) => {
      queryClient.setQueryData<PublicProfile>(profileKey, (current) =>
        current
          ? { ...current, isFollowing: willFollow, followersCount: current.followersCount + (willFollow ? 1 : -1) }
          : current,
      );
    },
    onError: () => queryClient.invalidateQueries({ queryKey: profileKey }),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["feed"] });
      queryClient.invalidateQueries({ queryKey: ["people"] });
    },
  });

  function handleClick() {
    if (!user) {
      openAuth("register", "Crie uma conta para seguir pessoas e ver o que elas andam avaliando.");
      return;
    }

    toggle.mutate(!profile.isFollowing);
  }

  if (profile.isFollowing) {
    return (
      <button
        onClick={handleClick}
        disabled={toggle.isPending}
        className="group inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-rose-400/15 hover:text-rose-100 hover:ring-rose-300/30"
      >
        <UserCheck size={14} />
        <span className="group-hover:hidden">Seguindo</span>
        <span className="hidden group-hover:inline">Deixar de seguir</span>
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      disabled={toggle.isPending}
      className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-cyan-300 to-violet-400 px-4 py-1.5 text-xs font-bold text-space-950 shadow-lg shadow-cyan-500/20 transition-transform hover:scale-105"
    >
      <UserPlus size={14} />
      Seguir
    </button>
  );
}
