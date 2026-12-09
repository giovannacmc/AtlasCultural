export type RankedItem = {
  itemId: string;
  title: string;
  subtitle: string | null;
  total: number;
};

export type AdminUser = {
  id: string;
  name: string;
  username: string;
  email: string;
  emailVerified: boolean;
  lastSeenAt: string | null;
  createdAt: string;
  discoveries: number;
};

export type AdminOverview = {
  users: {
    total: number;
    verified: number;
    activeToday: number;
    activeThisWeek: number;
    newThisWeek: number;
    newThisMonth: number;
  };
  discoveries: {
    songs: number;
    movies: number;
    countries: number;
  };
  signupsByDay: { date: string; total: number }[];
  topCountries: { code: string; name: string; total: number }[];
  topSongs: RankedItem[];
  topMovies: RankedItem[];
  recentUsers: AdminUser[];
};
