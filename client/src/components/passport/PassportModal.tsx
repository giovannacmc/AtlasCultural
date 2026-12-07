import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Film, Globe2, Music2, Pencil, Stamp } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { fetchCountries } from "../../api/countries";
import { fetchPassport } from "../../api/discoveries";
import { useAuth } from "../../contexts/AuthContext";
import { useDiscoveries } from "../../hooks/useDiscoveries";
import type { Discovery } from "../../types/discovery";
import type { User } from "../../types/user";
import { calculateAge, formatShortDate } from "../../utils/format";
import { AvatarFigure } from "../avatar/AvatarFigure";
import { toValidAvatar } from "../avatar/avatarOptions";
import { Flag } from "../Flag";
import { Modal } from "../Modal";
import { CountryStamp } from "./CountryStamp";
import { VerifyEmailBox } from "./VerifyEmailBox";

const TOTAL_COUNTRIES = 250;
const MACHINE_LINE_LENGTH = 40;
const STARS = [
  { top: "12%", left: "58%", size: 2 },
  { top: "22%", left: "88%", size: 3 },
  { top: "68%", left: "92%", size: 2 },
  { top: "84%", left: "64%", size: 2 },
  { top: "40%", left: "76%", size: 1.5 },
];

type Props = {
  isOpen: boolean;
  onClose: () => void;
};

function buildMachineLine(user: User) {
  const name = user.name
    .normalize("NFD")
    .replace(/[^a-zA-Z ]/g, "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "<");

  return `P<ATLAS<<${name}`.padEnd(MACHINE_LINE_LENGTH, "<").slice(0, MACHINE_LINE_LENGTH);
}

function IdField({ label, value, isMono = false }: { label: string; value: ReactNode; isMono?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="text-[10px] font-semibold uppercase tracking-wider text-cyan-100/50">{label}</dt>
      <dd className={`mt-0.5 font-bold leading-snug text-white ${isMono ? "truncate font-mono text-sm" : "font-display text-sm sm:text-base"}`}>
        {value}
      </dd>
    </div>
  );
}

function IdentityCard({ user, visitedCount }: { user: User; visitedCount: number }) {
  const { openAvatarEditor } = useAuth();
  const age = calculateAge(user.birthDate);

  return (
    <motion.div
      initial={{ rotateX: 14, opacity: 0, y: 24 }}
      animate={{ rotateX: 0, opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 140, damping: 18 }}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#2a2170] via-[#161a45] to-[#0f2f4d] p-5 ring-1 ring-white/15 sm:p-6"
    >
      <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-gradient-to-br from-cyan-300/25 to-violet-500/10 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-24 right-6 h-48 w-48 rounded-full border border-white/10" />
      <div className="pointer-events-none absolute -bottom-32 right-0 h-64 w-64 rounded-full border border-dashed border-white/10" />
      {STARS.map((star) => (
        <span
          key={`${star.top}-${star.left}`}
          className="pointer-events-none absolute animate-pulse rounded-full bg-white"
          style={{ top: star.top, left: star.left, width: star.size, height: star.size }}
        />
      ))}

      <div className="relative flex items-center justify-between gap-3">
        <p className="font-display text-[11px] font-bold uppercase tracking-[0.25em] text-amber-200/90">Passaporte cultural</p>
        <Globe2 size={18} className="text-amber-200/70" />
      </div>

      <div className="relative mt-5 flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:gap-7">
        <div className="relative shrink-0">
          <div className="absolute -inset-3 animate-[spin_24s_linear_infinite] rounded-full border border-dashed border-cyan-200/30">
            <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-cyan-200 shadow-[0_0_10px_rgb(165_243_252)]" />
          </div>
          <div className="relative flex h-36 w-36 items-start justify-center overflow-hidden rounded-full bg-[radial-gradient(circle_at_35%_30%,rgb(165_243_252/0.45),rgb(139_92_246/0.25)_60%,rgb(15_23_42/0.6))] ring-2 ring-white/20 sm:h-40 sm:w-40">
            <AvatarFigure avatar={toValidAvatar(user.avatar)} size={150} className="mt-3 max-w-none" />
          </div>
          <button
            onClick={openAvatarEditor}
            aria-label="Editar meu monstrinho"
            className="absolute bottom-1 right-1 flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-cyan-300 to-violet-400 text-space-950 shadow-lg transition-transform hover:scale-110"
          >
            <Pencil size={15} />
          </button>
        </div>

        <div className="w-full min-w-0 flex-1">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-cyan-100/50">Nome</p>
          <p className="mt-0.5 truncate font-display text-xl font-bold sm:text-2xl">{user.name}</p>
          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
            <IdField label="Idade" value={age === null ? "Não informada" : `${age} anos`} />
            <IdField label="Países visitados" value={visitedCount} />
            <IdField label="Viajante desde" value={formatShortDate(user.createdAt)} />
            <IdField label="Número" value={`AC-${user.id.slice(0, 8).toUpperCase()}`} isMono />
          </dl>
        </div>
      </div>

      <p className="relative mt-6 overflow-hidden whitespace-nowrap font-mono text-[11px] tracking-[0.18em] text-white/25 sm:text-xs">
        {buildMachineLine(user)}
      </p>
    </motion.div>
  );
}

function StatTile({ icon, value, label }: { icon: ReactNode; value: ReactNode; label: string }) {
  return (
    <div className="glass flex flex-col items-center rounded-2xl px-2 py-4 text-center">
      <span className="text-cyan-200/70">{icon}</span>
      <span className="mt-1.5 bg-gradient-to-r from-cyan-200 to-violet-300 bg-clip-text font-display text-xl font-bold text-transparent sm:text-2xl">
        {value}
      </span>
      <span className="mt-0.5 text-[11px] text-white/50 sm:text-xs">{label}</span>
    </div>
  );
}

function HistoryItem({ discovery }: { discovery: Discovery }) {
  const Icon = discovery.kind === "song" ? Music2 : Film;

  return (
    <li className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-white/5">
      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-white/5">
        {discovery.imageUrl && <img src={discovery.imageUrl} alt="" loading="lazy" className="h-full w-full object-cover" />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 truncate text-sm font-medium">
          <Icon size={13} className="shrink-0 text-white/40" />
          <span className="truncate">{discovery.title}</span>
        </p>
        <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-white/50">
          <Flag code={discovery.countryCode} className="shrink-0 text-[11px]" />
          <span className="truncate">{discovery.subtitle ?? formatShortDate(discovery.createdAt)}</span>
        </p>
      </div>
    </li>
  );
}

function DeleteAccount() {
  const { deleteAccount } = useAuth();
  const [isConfirming, setIsConfirming] = useState(false);

  if (!isConfirming) {
    return (
      <button onClick={() => setIsConfirming(true)} className="text-xs text-white/40 underline-offset-2 hover:text-rose-200 hover:underline">
        Excluir minha conta
      </button>
    );
  }

  return (
    <div className="rounded-2xl bg-rose-500/10 p-4 text-sm">
      <p className="text-rose-100">Sua conta, seu passaporte e todo o histórico serão apagados para sempre. Tem certeza?</p>
      <div className="mt-3 flex gap-2">
        <button onClick={deleteAccount} className="rounded-full bg-rose-400 px-4 py-2 text-xs font-semibold text-space-950">
          Sim, excluir tudo
        </button>
        <button onClick={() => setIsConfirming(false)} className="rounded-full bg-white/10 px-4 py-2 text-xs font-semibold">
          Cancelar
        </button>
      </div>
    </div>
  );
}

export function PassportModal({ isOpen, onClose }: Props) {
  const { user } = useAuth();
  const { discoveries } = useDiscoveries();
  const { data: passport } = useQuery({
    queryKey: ["passport"],
    queryFn: fetchPassport,
    enabled: isOpen && Boolean(user),
  });
  const { data: countries = [] } = useQuery({
    queryKey: ["countries"],
    queryFn: fetchCountries,
    staleTime: Infinity,
  });

  const countriesByCode = useMemo(() => new Map(countries.map((country) => [country.code, country])), [countries]);
  const visitedCount = passport?.countries.length ?? 0;
  const explored = Math.round((visitedCount / TOTAL_COUNTRIES) * 1000) / 10;

  return (
    <Modal isOpen={isOpen && Boolean(user)} onClose={onClose} label="Meu passaporte" size="large">
      <h2 className="mb-5 pr-10 font-display text-2xl font-bold">Meu passaporte</h2>

      {user && <IdentityCard user={user} visitedCount={visitedCount} />}
      <VerifyEmailBox />

      <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
        <StatTile icon={<Globe2 size={16} />} value={`${explored}%`} label="do mundo" />
        <StatTile icon={<Music2 size={16} />} value={passport?.totalSongs ?? 0} label="músicas" />
        <StatTile icon={<Film size={16} />} value={passport?.totalMovies ?? 0} label="filmes" />
      </div>

      <section className="mt-8">
        <div className="mb-4 flex items-baseline justify-between">
          <h3 className="font-display text-sm font-semibold text-white/80">Carimbos</h3>
          <span className="text-xs text-white/40">
            {visitedCount} de {TOTAL_COUNTRIES} países
          </span>
        </div>
        {visitedCount > 0 ? (
          <ul className="flex flex-wrap justify-center gap-2 rounded-3xl bg-white/[0.03] p-4 ring-1 ring-white/5 sm:justify-start">
            {passport?.countries.map((visit, index) => (
              <CountryStamp key={visit.code} visit={visit} country={countriesByCode.get(visit.code)} index={index} />
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-white/15 px-6 py-10 text-center text-sm text-white/55">
            <Stamp size={32} className="mb-3 text-white/30" />
            Seu passaporte ainda está em branco. Abra um país e marque uma música ou um filme que você conhece para
            ganhar o primeiro carimbo.
          </div>
        )}
      </section>

      {discoveries.length > 0 && (
        <section className="mt-8">
          <h3 className="mb-2 font-display text-sm font-semibold text-white/80">Histórico</h3>
          <ul className="space-y-1">
            {discoveries.map((discovery) => (
              <HistoryItem key={`${discovery.kind}-${discovery.itemId}`} discovery={discovery} />
            ))}
          </ul>
        </section>
      )}

      <footer className="mt-10 border-t border-white/10 pt-5">
        <DeleteAccount />
      </footer>
    </Modal>
  );
}
