import { useQuery } from "@tanstack/react-query";
import { Bell } from "lucide-react";
import { fetchUnreadCount } from "../../api/notifications";

const REFRESH_INTERVAL_IN_MS = 60_000;
const MAX_VISIBLE_COUNT = 9;

type Props = {
  userId: string;
  onClick: () => void;
};

export function NotificationBell({ userId, onClick }: Props) {
  const { data: unreadCount = 0 } = useQuery({
    queryKey: ["notifications-unread", userId],
    queryFn: fetchUnreadCount,
    refetchInterval: REFRESH_INTERVAL_IN_MS,
    staleTime: REFRESH_INTERVAL_IN_MS,
  });

  return (
    <button
      onClick={onClick}
      aria-label={unreadCount > 0 ? `Notificações, ${unreadCount} não lidas` : "Notificações"}
      className="glass relative flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-white/15"
    >
      <Bell size={18} />
      {unreadCount > 0 && (
        <span
          aria-hidden="true"
          className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gradient-to-r from-cyan-300 to-violet-400 px-1 text-[11px] font-bold text-space-950"
        >
          {unreadCount > MAX_VISIBLE_COUNT ? `${MAX_VISIBLE_COUNT}+` : unreadCount}
        </span>
      )}
    </button>
  );
}
