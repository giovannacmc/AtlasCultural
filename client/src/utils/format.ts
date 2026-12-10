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

export function formatShortDate(isoDate: string) {
  return new Date(isoDate).toLocaleDateString("pt-BR", { day: "numeric", month: "short", year: "numeric" });
}

const relativeTime = new Intl.RelativeTimeFormat("pt-BR", { numeric: "auto" });

export function formatTimeAgo(isoDate: string) {
  const minutes = Math.floor((Date.now() - new Date(isoDate).getTime()) / 60_000);

  if (minutes < 1) {
    return "agora";
  }

  if (minutes < 60) {
    return relativeTime.format(-minutes, "minute");
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return relativeTime.format(-hours, "hour");
  }

  const days = Math.floor(hours / 24);
  return days < 7 ? relativeTime.format(-days, "day") : formatShortDate(isoDate);
}

export function calculateAge(birthDate: string | null, today = new Date()) {
  if (!birthDate) {
    return null;
  }

  const [year, month, day] = birthDate.slice(0, 10).split("-").map(Number);
  const hadBirthdayThisYear =
    today.getMonth() + 1 > month || (today.getMonth() + 1 === month && today.getDate() >= day);

  return today.getFullYear() - year - (hadBirthdayThisYear ? 0 : 1);
}

const languageNames = new Intl.DisplayNames(["pt-BR"], { type: "language" });
const regionNames = new Intl.DisplayNames(["pt-BR"], { type: "region" });

export function formatLanguage(code: string) {
  try {
    const name = languageNames.of(code) ?? code;
    return name.charAt(0).toUpperCase() + name.slice(1);
  } catch {
    return code;
  }
}

export function formatCountryName(code: string) {
  try {
    return regionNames.of(code) ?? code;
  } catch {
    return code;
  }
}

export function formatAgeRating(rating: string | null) {
  if (!rating) {
    return null;
  }

  return rating === "L" ? "Livre" : `${rating} anos`;
}

export function formatStars(value: number) {
  return value.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}
