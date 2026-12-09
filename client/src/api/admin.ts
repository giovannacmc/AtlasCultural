import type { AdminOverview } from "../types/admin";
import type { ReviewReport } from "../types/review";
import { deleteJson, getJson, postJson } from "./http";

export function fetchAdminOverview() {
  return getJson<AdminOverview>("/admin/overview");
}

export function fetchReports() {
  return getJson<ReviewReport[]>("/admin/reports");
}

export function dismissReport(reportId: string) {
  return postJson<void>(`/admin/reports/${reportId}/dismiss`);
}

export function removeReview(reviewId: string) {
  return deleteJson(`/admin/reviews/${reviewId}`);
}
