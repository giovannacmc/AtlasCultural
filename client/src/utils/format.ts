export function formatDate(isoDate: string | null) {
  if (!isoDate) {
    return null;
  }

  const date = new Date(`${isoDate.slice(0, 10)}T12:00:00`);
  const isOnlyYear = isoDate.slice(5, 10) === "01-01";

  if (isOnlyYear) {
    return String(date.getFullYear());
  }

  return date.toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
}

export function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const rest = String(seconds % 60).padStart(2, "0");
  return `${minutes}:${rest}`;
}

export function formatRuntime(minutes: number | null) {
  if (!minutes) {
    return null;
  }

  const hours = Math.floor(minutes / 60);
  return hours > 0 ? `${hours}h ${minutes % 60}min` : `${minutes}min`;
}
