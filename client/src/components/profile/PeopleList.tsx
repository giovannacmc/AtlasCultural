import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { fetchFollowers, fetchFollowing } from "../../api/profiles";
import { useProfile } from "../../contexts/ProfileContext";
import { AvatarBubble } from "../avatar/AvatarBubble";

export type PeopleMode = "followers" | "following";

type Props = {
  username: string;
  firstName: string;
  mode: PeopleMode;
  onBack: () => void;
};

export function PeopleList({ username, firstName, mode, onBack }: Props) {
  const { openProfile } = useProfile();
  const { data: people = [], isLoading } = useQuery({
    queryKey: ["people", mode, username],
    queryFn: () => (mode === "followers" ? fetchFollowers(username) : fetchFollowing(username)),
    staleTime: 0,
  });

  const title = mode === "followers" ? `Quem segue ${firstName}` : `Quem ${firstName} segue`;
  const emptyText = mode === "followers" ? "Ninguém segue esse perfil ainda." : "Esse perfil ainda não segue ninguém.";

  return (
    <section className="mt-6">
      <button onClick={onBack} className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-white/60 hover:text-white">
        <ArrowLeft size={14} />
        Voltar ao perfil
      </button>
      <h3 className="mb-3 font-display text-sm font-semibold text-white/80">{title}</h3>

      {isLoading && <div className="skeleton h-14 animate-shimmer rounded-2xl" />}
      {!isLoading && people.length === 0 && (
        <p className="rounded-2xl border border-dashed border-white/15 px-6 py-8 text-center text-sm text-white/50">{emptyText}</p>
      )}

      <ul className="space-y-1">
        {people.map((person) => (
          <li key={person.id}>
            <button
              onClick={() => openProfile(person.username)}
              className="flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-white/5"
            >
              <AvatarBubble avatar={person.avatar} name={person.name} />
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold">{person.name}</span>
                <span className="block truncate text-xs text-white/45">@{person.username}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
