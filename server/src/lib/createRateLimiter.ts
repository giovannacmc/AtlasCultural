import { wait } from "./wait.js";

export function createRateLimiter(maxRequests: number, windowInMs: number) {
  const recentRequests: number[] = [];

  return async function waitForTurn() {
    while (true) {
      const now = Date.now();

      while (recentRequests.length > 0 && now - recentRequests[0] >= windowInMs) {
        recentRequests.shift();
      }

      if (recentRequests.length < maxRequests) {
        recentRequests.push(now);
        return;
      }

      await wait(windowInMs - (now - recentRequests[0]) + 10);
    }
  };
}
