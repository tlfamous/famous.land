import { Webhook } from "svix";
import { getSeamWebhookSecret, ingestSeamEvent } from "@/lib/property-ops";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  const secret = await getSeamWebhookSecret();
  if (!secret) {
    return Response.json({ ok: false }, { status: 503 });
  }

  const body = await request.text();
  let payload: unknown;
  try {
    payload = new Webhook(secret).verify(body, Object.fromEntries(request.headers.entries()));
  } catch {
    return Response.json({ ok: false }, { status: 401 });
  }

  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return Response.json({ ok: false }, { status: 400 });
  }

  const accepted = await ingestSeamEvent(payload as Record<string, unknown>);
  return Response.json({ ok: true, accepted }, { status: 200 });
}
