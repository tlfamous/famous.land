import { NextResponse } from "next/server";
import {
  isAdminSignedIn,
  normalizeAdminNextPath,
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

export async function requireJulyAdminRedirect(request: Request, fallback = "/july2026") {
  const denied = await requireJulyAdminRequest(request);
  if (!denied) return null;

  const url = new URL(request.url);
  const next = normalizeAdminNextPath(`${url.pathname}${url.search}`, fallback);
  return NextResponse.redirect(new URL(`/sign-in?next=${encodeURIComponent(next)}`, url.origin), 307);
}
