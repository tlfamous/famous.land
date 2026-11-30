import { NextRequest, NextResponse } from "next/server";
import { recoverProgressByCode } from "@/lib/db";

export const runtime = "nodejs";

type RecoverCodeRouteContext = {
  params: Promise<{
    code: string;
  }>;
};

export async function POST(request: NextRequest, { params }: RecoverCodeRouteContext) {
  const { code } = await params;
  const body = (await request.json().catch(() => null)) as { device_id?: string } | null;
  const result = await recoverProgressByCode(code, {
    device_id: body?.device_id,
    user_agent: request.headers.get("user-agent") ?? undefined
  });

  if (result.mode === "not_found") {
    return NextResponse.json(
      {
        ok: false,
        ...result
      },
      { status: 404 }
    );
  }

  return NextResponse.json({
    ok: true,
    ...result
  });
}
