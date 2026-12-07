import { NextResponse } from "next/server";
import { assertSameOrigin, clearAdminSessionCookies, revokeAdminRequestSession } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function DELETE(request: Request) {
  const originDenied = assertSameOrigin(request);
  if (originDenied) return originDenied;

  await revokeAdminRequestSession(request);
  const response = NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "private, no-store" } }
  );
  clearAdminSessionCookies(response, request);
  return response;
}
