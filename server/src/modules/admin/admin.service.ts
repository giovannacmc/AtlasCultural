import { DiscoveryKind } from "../../generated/prisma/client.js";
import { prisma } from "../../lib/prisma.js";
import { findCountryByCode } from "../countries/countries.service.js";

const ONE_DAY_IN_MS = 24 * 60 * 60 * 1000;
const SIGNUP_CHART_DAYS = 14;
const TOP_LIMIT = 5;
const RECENT_USERS_LIMIT = 20;

function daysAgo(days: number) {
  return new Date(Date.now() - days * ONE_DAY_IN_MS);
}

function toDayKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

async function countSignupsByDay() {
  const users = await prisma.user.findMany({
    where: { createdAt: { gte: daysAgo(SIGNUP_CHART_DAYS - 1) } },
    select: { createdAt: true },
  });

  const counts = new Map<string, number>();

  for (let day = SIGNUP_CHART_DAYS - 1; day >= 0; day--) {
    counts.set(toDayKey(daysAgo(day)), 0);
  }

  for (const user of users) {
    const key = toDayKey(user.createdAt);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return [...counts.entries()].map(([date, total]) => ({ date, total }));
}

async function findTopCountries() {
  const groups = await prisma.discovery.groupBy({
    by: ["countryCode"],
    _count: { _all: true },
    orderBy: { _count: { countryCode: "desc" } },
    take: TOP_LIMIT,
  });

  return groups.map((group) => ({
    code: group.countryCode,
    name: findCountryByCode(group.countryCode).name,
    total: group._count._all,
  }));
}

async function findTopItems(kind: DiscoveryKind) {
  const groups = await prisma.discovery.groupBy({
    by: ["itemId", "title", "subtitle"],
    where: { kind },
    _count: { _all: true },
    orderBy: { _count: { itemId: "desc" } },
    take: TOP_LIMIT,
  });

  return groups.map((group) => ({
    itemId: group.itemId,
    title: group.title,
    subtitle: group.subtitle,
    total: group._count._all,
  }));
}

async function findRecentUsers() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: RECENT_USERS_LIMIT,
    select: {
      id: true,
      name: true,
      username: true,
      email: true,
      emailVerifiedAt: true,
      lastSeenAt: true,
      createdAt: true,
      _count: { select: { discoveries: true } },
    },
  });

  return users.map((user) => ({
    id: user.id,
    name: user.name,
    username: user.username,
    email: user.email,
    emailVerified: user.emailVerifiedAt !== null,
    lastSeenAt: user.lastSeenAt,
    createdAt: user.createdAt,
    discoveries: user._count.discoveries,
  }));
}

export async function getAdminOverview() {
  const [
    totalUsers,
    verifiedUsers,
    activeToday,
    activeThisWeek,
    newThisWeek,
    newThisMonth,
    totalSongs,
    totalMovies,
    visitedCountries,
    signupsByDay,
    topCountries,
    topSongs,
    topMovies,
    recentUsers,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { emailVerifiedAt: { not: null } } }),
    prisma.user.count({ where: { lastSeenAt: { gte: daysAgo(1) } } }),
    prisma.user.count({ where: { lastSeenAt: { gte: daysAgo(7) } } }),
    prisma.user.count({ where: { createdAt: { gte: daysAgo(7) } } }),
    prisma.user.count({ where: { createdAt: { gte: daysAgo(30) } } }),
    prisma.discovery.count({ where: { kind: DiscoveryKind.SONG } }),
    prisma.discovery.count({ where: { kind: DiscoveryKind.MOVIE } }),
    prisma.discovery.findMany({ distinct: ["countryCode"], select: { countryCode: true } }),
    countSignupsByDay(),
    findTopCountries(),
    findTopItems(DiscoveryKind.SONG),
    findTopItems(DiscoveryKind.MOVIE),
    findRecentUsers(),
  ]);

  return {
    users: { total: totalUsers, verified: verifiedUsers, activeToday, activeThisWeek, newThisWeek, newThisMonth },
    discoveries: { songs: totalSongs, movies: totalMovies, countries: visitedCountries.length },
    signupsByDay,
    topCountries,
    topSongs,
    topMovies,
    recentUsers,
  };
}
