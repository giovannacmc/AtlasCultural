import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Film, Music2, ShieldCheck } from "lucide-react";
import { dismissReport, fetchReports, removeReview } from "../../api/admin";
import type { ReportReason, ReviewReport } from "../../types/review";
import { formatShortDate } from "../../utils/format";
import { ReviewCard } from "../reviews/ReviewCard";

const REASON_LABELS: Record<ReportReason, string> = {
  spoiler: "Spoiler sem aviso",
  offensive: "Ofensiva ou com ódio",
  spam: "Propaganda ou spam",
  other: "Outro motivo",
};

const REPORTS_KEY = ["admin-reports"];

function ReportItem({ report }: { report: ReviewReport }) {
  const queryClient = useQueryClient();
  const Icon = report.review.kind === "song" ? Music2 : Film;

  const refresh = () => queryClient.invalidateQueries({ queryKey: REPORTS_KEY });
  const keep = useMutation({ mutationFn: () => dismissReport(report.id), onSuccess: refresh });
  const remove = useMutation({ mutationFn: () => removeReview(report.review.id), onSuccess: refresh });
  const isBusy = keep.isPending || remove.isPending;

  return (
    <li className="rounded-2xl bg-white/[0.03] p-3 ring-1 ring-white/10">
      <p className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
        <span className="rounded-full bg-rose-400/15 px-2.5 py-0.5 font-semibold text-rose-200">{REASON_LABELS[report.reason]}</span>
        <span className="text-white/50">
          por {report.reporterName} em {formatShortDate(report.createdAt)}
        </span>
      </p>
      <p className="mb-2 flex items-center gap-1.5 truncate text-xs text-white/60">
        <Icon size={12} className="shrink-0" />
        <span className="truncate">{report.review.title}</span>
      </p>
      <ReviewCard review={{ ...report.review, hasSpoilers: false }} isMine showLikes={false} />
      <div className="mt-2.5 flex justify-end gap-2">
        <button
          onClick={() => keep.mutate()}
          disabled={isBusy}
          className="rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white/80 transition-colors hover:bg-white/15 disabled:opacity-50"
        >
          Manter avaliação
        </button>
        <button
          onClick={() => remove.mutate()}
          disabled={isBusy}
          className="rounded-full bg-rose-400/20 px-3.5 py-1.5 text-xs font-semibold text-rose-100 transition-colors hover:bg-rose-400/30 disabled:opacity-50"
        >
          Remover avaliação
        </button>
      </div>
    </li>
  );
}

export function ReportsPanel({ isEnabled }: { isEnabled: boolean }) {
  const { data: reports = [], isLoading } = useQuery({
    queryKey: REPORTS_KEY,
    queryFn: fetchReports,
    enabled: isEnabled,
    staleTime: 0,
  });

  return (
    <section className="mt-3 rounded-2xl bg-white/5 p-4">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
        Denúncias de avaliações
        {reports.length > 0 && (
          <span className="rounded-full bg-rose-400/20 px-2 py-0.5 text-[11px] text-rose-100">{reports.length}</span>
        )}
      </h3>
      {!isLoading && reports.length === 0 && (
        <p className="flex items-center gap-2 text-xs text-white/50">
          <ShieldCheck size={14} className="text-emerald-300" />
          Nenhuma denúncia para revisar.
        </p>
      )}
      <ul className="space-y-2.5">
        {reports.map((report) => (
          <ReportItem key={report.id} report={report} />
        ))}
      </ul>
    </section>
  );
}
