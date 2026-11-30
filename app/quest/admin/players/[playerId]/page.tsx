import { notFound } from "next/navigation";
import { PlayerProfile } from "@/components/PlayerProfile";
import { getPlayerProfileReport } from "@/lib/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function PlayerProfilePage({ params }: { params: Promise<{ playerId: string }> }) {
  const { playerId } = await params;
  const profile = await getPlayerProfileReport(playerId);
  if (!profile) notFound();
  return <PlayerProfile profile={profile} />;
}
