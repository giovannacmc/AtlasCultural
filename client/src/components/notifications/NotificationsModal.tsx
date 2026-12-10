import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell } from "lucide-react";
import { useEffect } from "react";
import { fetchNotifications, markNotificationsAsRead } from "../../api/notifications";
import { useAuth } from "../../contexts/AuthContext";
import { useProfile } from "../../contexts/ProfileContext";
import type { Notification } from "../../types/notification";
import { formatTimeAgo } from "../../utils/format";
import { AvatarBubble } from "../avatar/AvatarBubble";
import { Modal } from "../Modal";
import { InlineFollowButton } from "../profile/InlineFollowButton";

function NotificationText({ notification }: { notification: Notification }) {
  const username = <strong className="font-semibold">@{notification.actor.username}</strong>;

  if (notification.type === "FOLLOW") {
    return <>{username} começou a seguir você</>;
  }

  const { othersCount, review } = notification;

  return (
    <>
      {username}
      {othersCount > 0 && ` e mais ${othersCount} ${othersCount === 1 ? "pessoa" : "pessoas"}`}
      {othersCount > 0 ? " curtiram" : " curtiu"} sua avaliação de <em>{review.title}</em>
    </>
  );
}

type Props = {
  isOpen: boolean;
  onClose: () => void;
};

export function NotificationsModal({ isOpen, onClose }: Props) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { openProfile } = useProfile();
  const userId = user?.id;

  const {
    data: notifications = [],
    isLoading,
    isFetching,
    isError,
  } = useQuery({
    queryKey: ["notifications", userId],
    queryFn: fetchNotifications,
    enabled: isOpen && Boolean(userId),
    staleTime: 0,
    refetchOnWindowFocus: false,
  });

  const hasUnread = notifications.some((notification) => !notification.isRead);

  useEffect(() => {
    if (!isOpen || isFetching || !hasUnread) {
      return;
    }

    markNotificationsAsRead()
      .then(() => queryClient.setQueryData(["notifications-unread", userId], 0))
      .catch(() => undefined);
  }, [isOpen, isFetching, hasUnread, queryClient, userId]);

  function updateFollowing(actorId: string, isFollowing: boolean) {
    queryClient.setQueryData<Notification[]>(["notifications", userId], (current) =>
      current?.map((item) =>
        item.type === "FOLLOW" && item.actor.id === actorId ? { ...item, actor: { ...item.actor, isFollowing } } : item,
      ),
    );
  }

  return (
    <Modal isOpen={isOpen && Boolean(user)} onClose={onClose} label="Notificações">
      <h2 className="mb-5 pr-10 font-display text-2xl font-bold">Notificações</h2>

      {isLoading && (
        <div className="space-y-2">
          <div className="skeleton h-16 animate-shimmer rounded-2xl" />
          <div className="skeleton h-16 animate-shimmer rounded-2xl" />
        </div>
      )}

      {isError && <p className="text-sm text-white/60">Não foi possível carregar suas notificações. Tente de novo.</p>}

      {!isLoading && !isError && notifications.length === 0 && (
        <div className="flex flex-col items-center rounded-3xl border border-dashed border-white/15 px-6 py-10 text-center">
          <Bell size={30} className="mb-3 text-white/30" />
          <p className="text-sm text-white/60">Quando alguém seguir você ou curtir uma avaliação sua, o aviso aparece aqui.</p>
        </div>
      )}

      <ul className="space-y-1">
        {notifications.map((notification) => (
          <li
            key={notification.id}
            className={`flex items-center gap-3 rounded-2xl p-2.5 ${notification.isRead ? "" : "bg-cyan-300/10"}`}
          >
            <button
              onClick={() => openProfile(notification.actor.username)}
              className="flex min-h-11 min-w-0 flex-1 items-center gap-3 text-left"
            >
              <AvatarBubble avatar={notification.actor.avatar} name={notification.actor.name} />
              <span className="min-w-0">
                <span className="block break-words text-sm">
                  <NotificationText notification={notification} />
                </span>
                <span className="block text-xs text-white/50">
                  {!notification.isRead && <span className="font-semibold text-cyan-200">Nova · </span>}
                  {formatTimeAgo(notification.createdAt)}
                </span>
              </span>
            </button>
            {notification.type === "FOLLOW" && (
              <InlineFollowButton
                person={notification.actor}
                followLabel="Seguir de volta"
                onChange={(isFollowing) => updateFollowing(notification.actor.id, isFollowing)}
              />
            )}
            {notification.type === "REVIEW_LIKE" && notification.review.imageUrl && (
              <img
                src={notification.review.imageUrl}
                alt=""
                loading="lazy"
                className="h-12 w-10 shrink-0 rounded-md object-cover"
              />
            )}
          </li>
        ))}
      </ul>
    </Modal>
  );
}
