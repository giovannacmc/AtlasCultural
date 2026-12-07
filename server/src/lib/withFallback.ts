export async function withFallback<T>(load: () => Promise<T>, fallback: T) {
  try {
    return await load();
  } catch {
    return fallback;
  }
}
