import {
  isAdminSignedIn,
  requireAdminPage,
  requireAdminRequest
} from "@/lib/adminAuth";

export const isJulyAdminSignedIn = isAdminSignedIn;

export async function requireJulyAdmin(nextPath = "/july2026/admin") {
  return requireAdminPage(nextPath);
}

export async function requireJulyAdminRequest(request: Request) {
  return requireAdminRequest(request);
}
