import { getCloudflareContext } from "@opennextjs/cloudflare";
import { listHomes, listPortfolioHomeAlerts } from "@/lib/property-ops";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type AlexHouseStatusEnv = {
  ALEX_HOUSE_STATUS_TOKEN?: string;
};

function unauthorized() {
  return Response.json(
    { ok: false, error: "Unauthorized" },
    { status: 401, headers: { "Cache-Control": "private, no-store" } }
  );
}

/**
 * Narrow server-to-server feed for Alex. This deliberately omits addresses,
 * access credentials, device identifiers, and all mutation controls.
 */
export async function GET(request: Request) {
  const context = await getCloudflareContext({ async: true });
  const token = (context.env as AlexHouseStatusEnv).ALEX_HOUSE_STATUS_TOKEN;
  const supplied = request.headers.get("authorization")?.replace(/^Bearer\s+/iu, "");
  if (!token || supplied !== token) return unauthorized();

  const [homes, alerts] = await Promise.all([listHomes(), listPortfolioHomeAlerts()]);
  return Response.json(
    {
      ok: true,
      source: "Famous Land Homes",
      observedAt: new Date().toISOString(),
      homes: homes.map((home) => ({
        name: home.publicName,
        rentalState: home.rentalState,
        guideLive: home.isPublic,
        guideUpdatedAt: home.lastGuideUpdatedAt ?? null,
        locks: home.locks.map((lock) => ({
          name: lock.displayName,
          state: lock.lockState,
          online: lock.online,
          batteryLevel: lock.batteryLevel ?? null,
          lastSyncedAt: lock.lastSyncedAt
        }))
      })),
      alerts: alerts.map((alert) => ({
        homeName: alert.homeName,
        severity: alert.severity,
        status: alert.status,
        title: alert.title,
        description: alert.description,
        deviceName: alert.deviceName,
        lastObservedAt: alert.lastObservedAt
      }))
    },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
