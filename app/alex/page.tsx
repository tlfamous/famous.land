import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default function AlexPage() {
  // Alex's live workspace and private Hermes proxy are hosted at alex.famous.land.
  // Always enter through Admin so the one-time Alex handoff is scoped correctly.
  redirect("https://admin.famous.land/api/sso/launch/alex");
}
