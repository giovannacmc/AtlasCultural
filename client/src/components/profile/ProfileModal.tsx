import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Check,
  Film,
  Globe2,
  Link2,
  Music2,
  Star,
  Stamp,
  UserRoundX,
} from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { fetchCountries } from "../../api/countries";
import { fetchProfile } from "../../api/profiles";
import { buildProfileUrl, useProfile } from "../../contexts/ProfileContext";
import type { Review } from "../../types/review";
import { formatShortDate } from "../../utils/format";
import { AvatarFigure } from "../avatar/AvatarFigure";
import { toValidAvatar, type Avatar } from "../avatar/avatarOptions";
import { Flag } from "../Flag";
import { Modal } from "../Modal";
import { CountryStamp } from "../passport/CountryStamp";
import { LikeButton } from "../reviews/LikeButton";
import { StarRating } from "../reviews/StarRating";
import { FollowButton } from "./FollowButton";
import { PeopleList, type PeopleMode } from "./PeopleList";

const COPIED_FEEDBACK_IN_MS = 2000;

function StatTile({
  icon,
  value,
  label,
}: {
  icon: ReactNode;
  value: number;
  label: string;
}) {
  return (
    <div className="glass flex flex-col items-center rounded-2xl px-2 py-3.5 text-center">
      <span className="text-cyan-200/70">{icon}</span>
      <span className="mt-1 bg-gradient-to-r from-cyan-200 to-violet-300 bg-clip-text font-display text-xl font-bold text-transparent">
        {value}
      </span>
      <span className="mt-0.5 text-[11px] text-white/50">{label}</span>
    </div>
  );
}

function ProfileReview({
  review,
  isMine,
}: {
  review: Review;
  isMine: boolean;
}) {
  const [isSpoilerVisible, setIsSpoilerVisible] = useState(false);
  const Icon = review.kind === "song" ? Music2 : Film;

  return (
    <li className="flex gap-3 rounded-2xl bg-white/[0.03] p-3 ring-1 ring-white/5">
      <div className="h-16 w-12 shrink-0 overflow-hidden rounded-lg bg-white/5">
        {review.imageUrl && (
          <img
            src={review.imageUrl}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover"
          />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 text-sm font-semibold">
          <Icon size={13} className="shrink-0 text-white/40" />
          <span className="truncate">{review.title}</span>
        </p>
        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-white/45">
          <Flag code={review.countryCode} className="shrink-0 text-[11px]" />
          <span className="truncate">
            {review.subtitle ? `${review.subtitle} · ` : ""}
            {formatShortDate(review.updatedAt)}
          </span>
        </p>
        {review.rating !== null && (
          <div className="mt-1.5">
            <StarRating value={review.rating} size={13} />
          </div>
        )}
        {review.text &&
          (review.hasSpoilers && !isSpoilerVisible ? (
            <button
              onClick={() => setIsSpoilerVisible(true)}
              className="mt-2 rounded-xl bg-amber-300/10 px-3 py-2 text-left text-xs text-amber-100 ring-1 ring-amber-300/25 hover:bg-amber-300/15"
            >
              Essa avaliação tem spoiler. Toque para ler.
            </button>
          ) : (
            <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-white/75">
              {review.text}
            </p>
          ))}
        <div className="mt-1.5">
          <LikeButton review={review} isMine={isMine} />
        </div>
      </div>
    </li>
  );
}

function CopyLinkButton({ username }: { username: string }) {
  const [isCopied, setIsCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(buildProfileUrl(username));
      setIsCopied(true);
      window.setTimeout(() => setIsCopied(false), COPIED_FEEDBACK_IN_MS);
    } catch {
      setIsCopied(false);
    }
  }

  return (
    <button
      onClick={copy}
      className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white/85 ring-1 ring-white/15 transition-colors hover:bg-white/15"
    >
      {isCopied ? <Check size={13} /> : <Link2 size={13} />}
      {isCopied ? "Link copiado" : "Copiar link do perfil"}
    </button>
  );
}

export function ProfileModal() {
  const { username, closeProfile } = useProfile();
  const [people, setPeople] = useState<{
    username: string;
    mode: PeopleMode;
  } | null>(null);
  const {
    data: profile,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["profile", username],
    queryFn: () => fetchProfile(username ?? ""),
    enabled: Boolean(username),
    staleTime: 0,
  });
  const { data: countries = [] } = useQuery({
    queryKey: ["countries"],
    queryFn: fetchCountries,
    staleTime: Infinity,
  });

  const countriesByCode = useMemo(
    () => new Map(countries.map((country) => [country.code, country])),
    [countries],
  );
  const peopleMode =
    people && people.username === username ? people.mode : null;
  const firstName = profile?.name.split(" ")[0] ?? "";

  return (
    <Modal
      isOpen={Boolean(username)}
      onClose={closeProfile}
      label="Perfil do viajante"
      size="large"
    >
      {isLoading && (
        <div className="skeleton h-56 animate-shimmer rounded-3xl" />
      )}

      {error && (
        <div className="flex flex-col items-center px-6 py-12 text-center text-sm text-white/60">
          <UserRoundX size={36} className="mb-3 text-white/30" />
          {error.message}
        </div>
      )}

      {profile && (
        <>
          <motion.header
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#2a2170] via-[#161a45] to-[#0f2f4d] p-5 pr-12 ring-1 ring-white/15 sm:p-6 sm:pr-14"
          >
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-gradient-to-br from-cyan-300/25 to-violet-500/10 blur-2xl" />
            <div className="relative flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
              <div className="relative shrink-0">
                <div className="absolute -inset-2.5 animate-[spin_24s_linear_infinite] rounded-full border border-dashed border-cyan-200/30" />
                <div className="relative flex h-28 w-28 items-start justify-center overflow-hidden rounded-full bg-[radial-gradient(circle_at_35%_30%,rgb(165_243_252/0.45),rgb(139_92_246/0.25)_60%,rgb(15_23_42/0.6))] ring-2 ring-white/20">
                  <AvatarFigure
                    avatar={toValidAvatar(
                      profile.avatar as Partial<Avatar> | null,
                    )}
                    size={118}
                    className="mt-2 max-w-none"
                  />
                </div>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-2xl font-bold">
                  {profile.name}
                </p>
                <p className="mt-0.5 text-sm font-medium text-cyan-200/80">
                  @{profile.username}
                </p>
                <p className="mt-1 text-xs text-white/45">
                  Viajante desde {formatShortDate(profile.createdAt)}
                </p>
                <p className="mt-2 flex justify-center gap-4 text-sm sm:justify-start">
                  <button
                    onClick={() =>
                      setPeople({
                        username: profile.username,
                        mode: "followers",
                      })
                    }
                    className="hover:text-cyan-200"
                  >
                    <strong className="font-display">
                      {profile.followersCount}
                    </strong>{" "}
                    <span className="text-white/55">
                      {profile.followersCount === 1 ? "seguidor" : "seguidores"}
                    </span>
                  </button>
                  <button
                    onClick={() =>
                      setPeople({
                        username: profile.username,
                        mode: "following",
                      })
                    }
                    className="hover:text-cyan-200"
                  >
                    <strong className="font-display">
                      {profile.followingCount}
                    </strong>{" "}
                    <span className="text-white/55">seguindo</span>
                  </button>
                </p>
                <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
                  {!profile.isMe && <FollowButton profile={profile} />}
                  <CopyLinkButton username={profile.username} />
                  {profile.isMe && (
                    <span className="rounded-full bg-amber-300/15 px-3 py-1.5 text-xs font-semibold text-amber-100">
                      Esse é o seu perfil público
                    </span>
                  )}
                </div>
              </div>
            </div>
          </motion.header>

          {peopleMode && (
            <PeopleList
              username={profile.username}
              firstName={firstName}
              mode={peopleMode}
              onBack={() => setPeople(null)}
            />
          )}

          {!peopleMode && (
            <>
              <div className="mt-4 grid grid-cols-4 gap-2">
                <StatTile
                  icon={<Globe2 size={15} />}
                  value={profile.passport.countries.length}
                  label="países"
                />
                <StatTile
                  icon={<Music2 size={15} />}
                  value={profile.passport.totalSongs}
                  label="músicas"
                />
                <StatTile
                  icon={<Film size={15} />}
                  value={profile.passport.totalMovies}
                  label="filmes"
                />
                <StatTile
                  icon={<Star size={15} />}
                  value={profile.totalReviews}
                  label="avaliações"
                />
              </div>

              <section className="mt-8">
                <h3 className="mb-4 font-display text-sm font-semibold text-white/80">
                  Carimbos
                </h3>
                {profile.passport.countries.length > 0 ? (
                  <ul className="flex flex-wrap justify-center gap-2 rounded-3xl bg-white/[0.03] p-4 ring-1 ring-white/5 sm:justify-start">
                    {profile.passport.countries.map((visit, index) => (
                      <CountryStamp
                        key={visit.code}
                        visit={visit}
                        country={countriesByCode.get(visit.code)}
                        index={index}
                      />
                    ))}
                  </ul>
                ) : (
                  <p className="flex flex-col items-center rounded-2xl border border-dashed border-white/15 px-6 py-8 text-center text-sm text-white/50">
                    <Stamp size={28} className="mb-2 text-white/30" />
                    {firstName} ainda não ganhou nenhum carimbo.
                  </p>
                )}
              </section>

              <section className="mt-8">
                <h3 className="mb-3 font-display text-sm font-semibold text-white/80">
                  Últimas avaliações
                </h3>
                {profile.reviews.length > 0 ? (
                  <ul className="space-y-2">
                    {profile.reviews.map((review) => (
                      <ProfileReview
                        key={review.id}
                        review={review}
                        isMine={profile.isMe}
                      />
                    ))}
                  </ul>
                ) : (
                  <p className="rounded-2xl border border-dashed border-white/15 px-6 py-8 text-center text-sm text-white/50">
                    {firstName} ainda não avaliou nenhum filme ou música.
                  </p>
                )}
              </section>
            </>
          )}
        </>
      )}
    </Modal>
  );
}
