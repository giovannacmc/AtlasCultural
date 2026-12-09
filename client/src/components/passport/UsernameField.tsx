import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AtSign, Check, ExternalLink, Pencil, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { saveUsername } from "../../api/auth";
import { useProfile } from "../../contexts/ProfileContext";
import type { User } from "../../types/user";

export function UsernameField({ user }: { user: User }) {
  const queryClient = useQueryClient();
  const { openProfile } = useProfile();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(user.username);

  const save = useMutation({
    mutationFn: () => saveUsername(draft),
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(["me"], updatedUser);
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
      setIsEditing(false);
    },
  });

  function startEditing() {
    setDraft(user.username);
    save.reset();
    setIsEditing(true);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    save.mutate();
  }

  if (!isEditing) {
    return (
      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="text-sm font-medium text-cyan-200/85">@{user.username}</span>
        <button
          onClick={startEditing}
          aria-label="Mudar nome de usuário"
          className="flex h-6 w-6 items-center justify-center rounded-full text-white/50 transition-colors hover:bg-white/10 hover:text-white"
        >
          <Pencil size={12} />
        </button>
        <button
          onClick={() => openProfile(user.username)}
          className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white/80 transition-colors hover:bg-white/15"
        >
          <ExternalLink size={11} />
          Ver meu perfil público
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-1.5">
      <div className="flex items-center gap-1.5">
        <label className="flex min-w-0 flex-1 items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 ring-1 ring-white/15 focus-within:ring-cyan-300/60">
          <AtSign size={13} className="shrink-0 text-white/45" />
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value.toLowerCase())}
            maxLength={21}
            autoFocus
            aria-label="Nome de usuário"
            className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none"
          />
        </label>
        <button
          type="submit"
          disabled={save.isPending}
          aria-label="Salvar nome de usuário"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cyan-300 to-violet-400 text-space-950 disabled:opacity-50"
        >
          <Check size={15} />
        </button>
        <button
          type="button"
          onClick={() => setIsEditing(false)}
          aria-label="Cancelar"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white/70 hover:bg-white/15"
        >
          <X size={15} />
        </button>
      </div>
      <p className={`mt-1.5 text-[11px] ${save.error ? "text-rose-200" : "text-white/45"}`}>
        {save.error ? save.error.message : "De 3 a 20 letras sem acento, números ou _"}
      </p>
    </form>
  );
}
