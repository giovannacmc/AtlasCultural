import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Search } from "lucide-react";
import { useState } from "react";
import { searchPeople } from "../../api/profiles";
import { useProfile } from "../../contexts/ProfileContext";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import type { PersonResult } from "../../types/profile";
import { AvatarBubble } from "../avatar/AvatarBubble";
import { InlineFollowButton } from "../profile/InlineFollowButton";

const MIN_SEARCH_LENGTH = 2;
const SEARCH_DELAY_IN_MS = 300;

export function PeopleSearch() {
  const queryClient = useQueryClient();
  const { openProfile } = useProfile();
  const [text, setText] = useState("");
  const searchText = useDebouncedValue(text.trim(), SEARCH_DELAY_IN_MS);
  const canSearch = searchText.replace(/^@/, "").length >= MIN_SEARCH_LENGTH;
  const searchKey = ["people-search", searchText];

  const { data: people = [], isFetching } = useQuery({
    queryKey: searchKey,
    queryFn: () => searchPeople(searchText),
    enabled: canSearch,
    staleTime: 30_000,
  });

  function updateFollowing(personId: string, isFollowing: boolean) {
    queryClient.setQueryData<PersonResult[]>(searchKey, (current) =>
      current?.map((item) => (item.id === personId ? { ...item, isFollowing } : item)),
    );
  }

  return (
    <section className="mb-6">
      <label className="flex items-center gap-3 rounded-2xl bg-white/5 px-4 py-3 ring-1 ring-white/10 focus-within:ring-cyan-300/60">
        <Search size={18} className="shrink-0 text-white/50" />
        <span className="sr-only">Buscar pessoas pelo nome de usuário</span>
        <input
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Digite o @usuário de um amigo"
          maxLength={40}
          className="min-w-0 flex-1 bg-transparent text-base text-white placeholder:text-white/40 focus:outline-none"
        />
        {isFetching && <Loader2 size={16} className="shrink-0 animate-spin text-white/50" />}
      </label>

      {canSearch && !isFetching && people.length === 0 && (
        <p className="px-2 pt-3 text-sm text-white/50">Nenhum usuário encontrado com esse @.</p>
      )}

      {canSearch && people.length > 0 && (
        <ul className="mt-2 space-y-1" aria-label="Pessoas encontradas">
          {people.map((person) => (
            <li key={person.id} className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-white/5">
              <button
                onClick={() => openProfile(person.username)}
                className="flex min-w-0 flex-1 items-center gap-3 text-left"
              >
                <AvatarBubble avatar={person.avatar} name={person.name} />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{person.name}</span>
                  <span className="block truncate text-xs text-white/50">@{person.username}</span>
                </span>
              </button>
              <InlineFollowButton person={person} onChange={(isFollowing) => updateFollowing(person.id, isFollowing)} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
