import type { AdminOverview } from "../types/admin";
import { getJson } from "./http";

export function fetchAdminOverview() {
  return getJson<AdminOverview>("/admin/overview");
}
