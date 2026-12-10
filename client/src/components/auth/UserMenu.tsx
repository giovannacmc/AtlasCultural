import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, LayoutDashboard, LogOut, Shirt, UserRound, Users } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { AvatarFigure } from "../avatar/AvatarFigure";
import { toValidAvatar } from "../avatar/avatarOptions";
import { NotificationBell } from "../notifications/NotificationBell";

type Props = {
  isHidden: boolean;
  onOpenPassport: () => void;
  onOpenAdmin: () => void;
  onOpenFeed: () => void;
  onOpenNotifications: () => void;
};

export function UserMenu({ isHidden, onOpenPassport, onOpenAdmin, onOpenFeed, onOpenNotifications }: Props) {
  const { user, openAuth, logout, openAvatarEditor } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handleOutsideClick(event: PointerEvent) {
      if (!menuRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    window.addEventListener("pointerdown", handleOutsideClick);
    return () => window.removeEventListener("pointerdown", handleOutsideClick);
  }, [isOpen]);

  function openPassport() {
    setIsOpen(false);
    onOpenPassport();
  }

  async function handleLogout() {
    setIsOpen(false);
    await logout();
  }

  return (
    <motion.div
      ref={menuRef}
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: isHidden ? 0 : 1, y: isHidden ? -20 : 0 }}
      transition={{ delay: isHidden ? 0 : 0.4 }}
      className={`fixed right-4 top-4 z-40 md:right-7 md:top-6 ${isHidden ? "pointer-events-none" : ""}`}
    >
      {user ? (
        <div className="flex items-center gap-2">
          <NotificationBell
            userId={user.id}
            onClick={() => {
              setIsOpen(false);
              onOpenNotifications();
            }}
          />
          <button
            onClick={() => setIsOpen((open) => !open)}
            aria-expanded={isOpen}
            aria-label="Abrir menu da conta"
            className="glass flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-4 text-sm font-medium transition-colors hover:bg-white/15"
          >
            <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-cyan-300 to-violet-400 font-display text-sm font-bold text-space-950">
              {user.avatar ? (
                <AvatarFigure avatar={toValidAvatar(user.avatar)} size={58} isAnimated={false} className="max-w-none translate-y-2.5" />
              ) : (
                user.name.charAt(0).toUpperCase()
              )}
            </span>
            <span className="hidden max-w-32 truncate sm:block">{user.name.split(" ")[0]}</span>
          </button>
        </div>
      ) : (
        <button
          onClick={() => openAuth("login")}
          className="glass flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors hover:bg-white/15"
        >
          <UserRound size={16} />
          Entrar
        </button>
      )}

      <AnimatePresence>
        {isOpen && user && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            className="absolute right-0 mt-2 w-56 origin-top-right overflow-hidden rounded-2xl border border-white/10 bg-space-900 p-1.5 shadow-2xl"
          >
            <p className="truncate px-3 pb-2 pt-1.5 text-xs text-white/45">{user.email}</p>
            <button
              onClick={openPassport}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors hover:bg-white/10"
            >
              <BookOpen size={16} className="text-amber-200" />
              Meu passaporte
            </button>
            <button
              onClick={() => {
                setIsOpen(false);
                onOpenFeed();
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors hover:bg-white/10"
            >
              <Users size={16} className="text-violet-200" />
              Amigos
            </button>
            <button
              onClick={() => {
                setIsOpen(false);
                openAvatarEditor();
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors hover:bg-white/10"
            >
              <Shirt size={16} className="text-pink-200" />
              Editar viajante
            </button>
            {user.isAdmin && (
              <button
                onClick={() => {
                  setIsOpen(false);
                  onOpenAdmin();
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors hover:bg-white/10"
              >
                <LayoutDashboard size={16} className="text-cyan-200" />
                Painel do admin
              </button>
            )}
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-white/75 transition-colors hover:bg-white/10"
            >
              <LogOut size={16} />
              Sair
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
