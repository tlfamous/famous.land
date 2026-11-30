import { NextResponse } from "next/server";
import { requireAdminRequest } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// Used by custom-worker.js to gate /projects-assets/* with the admin session cookie.
export async function GET(request: Request) {
  const denied = await requireAdminRequest(request);
  if (denied) return denied;
  return new NextResponse(null, { status: 204, headers: { "Cache-Control": "private, no-store" } });
}
