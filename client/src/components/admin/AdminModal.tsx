import { useQuery } from "@tanstack/react-query";
import { BadgeCheck, LoaderCircle, RefreshCw } from "lucide-react";
import { useState } from "react";
import { fetchAdminOverview } from "../../api/admin";
import { useAuth } from "../../contexts/AuthContext";
import type { AdminOverview, RankedItem } from "../../types/admin";
import { formatShortDate } from "../../utils/format";
import { Flag } from "../Flag";
import { Modal } from "../Modal";
import { ReportsPanel } from "./ReportsPanel";

type Props = {
  isOpen: boolean;
  onClose: () => void;
};

function StatTile({ label, value, hint }: { label: string; value: number; hint?: string }) {
  return (
    <div className="rounded-2xl bg-white/5 p-4">
      <p className="text-xs text-white/55">{label}</p>
      <p className="mt-1 font-display text-2xl font-bold tabular-nums">{value.toLocaleString("pt-BR")}</p>
      {hint && <p className="mt-0.5 text-[11px] text-white/40">{hint}</p>}
    </div>
  );
}

function SignupsChart({ days }: { days: AdminOverview["signupsByDay"] }) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const highest = Math.max(1, ...days.map((day) => day.total));
  const hovered = hoveredIndex === null ? null : days[hoveredIndex];

  return (
    <section className="rounded-2xl bg-white/5 p-4">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-semibold">Cadastros por dia</h3>
        <p className="text-xs tabular-nums text-white/55">
          {hovered ? `${formatShortDate(`${hovered.date}T12:00:00`)}: ${hovered.total}` : "Últimos 14 dias"}
        </p>
      </div>

      <div className="relative mt-4 h-32 border-b border-white/15" onMouseLeave={() => setHoveredIndex(null)}>
        <div className="absolute inset-x-0 top-0 border-t border-dashed border-white/10" />
        <span className="absolute -top-2 right-0 bg-space-900 pl-1 text-[10px] tabular-nums text-white/40">{highest}</span>
        <div className="flex h-full items-end gap-[2px]">
          {days.map((day, index) => (
            <div
              key={day.date}
              onMouseEnter={() => setHoveredIndex(index)}
              className="flex h-full flex-1 items-end"
              aria-label={`${day.date}: ${day.total} cadastros`}
            >
              <div
                className={`w-full rounded-t-[4px] transition-colors ${hoveredIndex === index ? "bg-cyan-200" : "bg-cyan-300/70"}`}
                style={{ height: `${(day.total / highest) * 100}%`, minHeight: day.total > 0 ? 3 : 0 }}
              />
            </div>
          ))}
        </div>
      </div>
      <div className="mt-1.5 flex justify-between text-[10px] text-white/40">
        <span>{formatShortDate(`${days[0]?.date}T12:00:00`)}</span>
        <span>hoje</span>
      </div>
    </section>
  );
}

function RankingList({ title, items }: { title: string; items: RankedItem[] }) {
  return (
    <section className="rounded-2xl bg-white/5 p-4">
      <h3 className="mb-3 text-sm font-semibold">{title}</h3>
      {items.length === 0 ? (
        <p className="text-xs text-white/45">Ninguém marcou nada ainda.</p>
      ) : (
        <ol className="space-y-2">
          {items.map((item, index) => (
            <li key={item.itemId} className="flex items-center gap-3 text-sm">
              <span className="w-4 font-display text-xs font-bold text-white/40">{index + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate">{item.title}</span>
                {item.subtitle && <span className="block truncate text-xs text-white/45">{item.subtitle}</span>}
              </span>
              <span className="text-xs tabular-nums text-white/60">{item.total}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function AdminContent({ overview }: { overview: AdminOverview }) {
  const { users, discoveries } = overview;

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile label="Usuários" value={users.total} hint={`${users.verified} com e-mail confirmado`} />
        <StatTile label="Ativos hoje" value={users.activeToday} hint={`${users.activeThisWeek} nos últimos 7 dias`} />
        <StatTile label="Novos na semana" value={users.newThisWeek} hint={`${users.newThisMonth} nos últimos 30 dias`} />
        <StatTile label="Países carimbados" value={discoveries.countries} hint={`${discoveries.songs} músicas · ${discoveries.movies} filmes`} />
      </div>

      <div className="mt-3">
        <SignupsChart days={overview.signupsByDay} />
      </div>

      <div className="mt-3 grid gap-3 md:grid-cols-3">
        <section className="rounded-2xl bg-white/5 p-4">
          <h3 className="mb-3 text-sm font-semibold">Países mais carimbados</h3>
          {overview.topCountries.length === 0 ? (
            <p className="text-xs text-white/45">Nenhum carimbo ainda.</p>
          ) : (
            <ol className="space-y-2">
              {overview.topCountries.map((country) => (
                <li key={country.code} className="flex items-center gap-3 text-sm">
                  <Flag code={country.code} />
                  <span className="min-w-0 flex-1 truncate">{country.name}</span>
                  <span className="text-xs tabular-nums text-white/60">{country.total}</span>
                </li>
              ))}
            </ol>
          )}
        </section>
        <RankingList title="Músicas mais marcadas" items={overview.topSongs} />
        <RankingList title="Filmes mais marcados" items={overview.topMovies} />
      </div>

      <section className="mt-3 rounded-2xl bg-white/5 p-4">
        <h3 className="mb-3 text-sm font-semibold">Últimos cadastros</h3>
        <div className="thin-scrollbar overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="text-xs text-white/45">
              <tr>
                <th className="pb-2 font-medium">Nome</th>
                <th className="pb-2 font-medium">Usuário</th>
                <th className="pb-2 font-medium">E-mail</th>
                <th className="pb-2 font-medium">Cadastro</th>
                <th className="pb-2 font-medium">Último acesso</th>
                <th className="pb-2 text-right font-medium">Marcações</th>
              </tr>
            </thead>
            <tbody>
              {overview.recentUsers.map((user) => (
                <tr key={user.id} className="border-t border-white/5">
                  <td className="py-2.5 pr-3">{user.name}</td>
                  <td className="py-2.5 pr-3 text-cyan-100/80">@{user.username}</td>
                  <td className="py-2.5 pr-3 text-white/70">
                    <span className="inline-flex items-center gap-1.5">
                      {user.email}
                      {user.emailVerified && <BadgeCheck size={14} className="text-cyan-200" aria-label="E-mail confirmado" />}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 text-white/60">{formatShortDate(user.createdAt)}</td>
                  <td className="py-2.5 pr-3 text-white/60">{user.lastSeenAt ? formatShortDate(user.lastSeenAt) : "-"}</td>
                  <td className="py-2.5 text-right tabular-nums">{user.discoveries}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

export function AdminModal({ isOpen, onClose }: Props) {
  const { user } = useAuth();
  const canSee = isOpen && Boolean(user?.isAdmin);
  const { data: overview, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ["admin-overview"],
    queryFn: fetchAdminOverview,
    enabled: canSee,
    staleTime: 0,
  });

  return (
    <Modal isOpen={canSee} onClose={onClose} label="Painel do admin" size="large">
      <header className="flex items-center gap-3 pr-10">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-cyan-200/80">Área restrita</p>
          <h2 className="mt-1 font-display text-2xl font-bold">Painel do admin</h2>
        </div>
        <button
          onClick={() => refetch()}
          aria-label="Atualizar números"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/70 hover:bg-white/20"
        >
          <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
        </button>
      </header>

      <div className="mt-6">
        {isLoading && <LoaderCircle className="mx-auto animate-spin text-white/50" />}
        {error && <p className="text-sm text-rose-200">{error.message}</p>}
        {overview && <AdminContent overview={overview} />}
        {overview && <ReportsPanel isEnabled={canSee} />}
      </div>
    </Modal>
  );
}
