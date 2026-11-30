import { NextRequest, NextResponse } from "next/server";
import { recordPromoScan } from "@/lib/db";
import { getPromoMarkerById } from "@/lib/promoMarkers";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as
    | { player_id?: string; device_id?: string; promo_id?: string }
    | null;

  if (!body?.player_id || !body.promo_id) {
    return NextResponse.json(
      { ok: false, error: "player_id and promo_id are required." },
      { status: 400 }
    );
  }

  const promo = getPromoMarkerById(body.promo_id);
  if (!promo) {
    return NextResponse.json({ ok: false, error: "Unknown promotional marker." }, { status: 404 });
  }

  const event = await recordPromoScan({
    player_id: body.player_id,
    device_id: body.device_id,
    promo_id: promo.promo_id,
    user_agent: request.headers.get("user-agent") ?? undefined
  });

  return NextResponse.json({ ok: true, event_id: event.id });
}
