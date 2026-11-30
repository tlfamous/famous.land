import { authorizeAdminRequest } from "@/lib/adminAuth";
import { controlDreoHomeHeater, type DreoHeaterControl } from "@/lib/property-ops";
import { homesError, homesJson, requestJson } from "../../../_utils";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type RouteContext = { params: Promise<{ homeId: string }> };
type Input = {
  integrationId?: unknown;
  powerOn?: unknown;
  targetTemperatureF?: unknown;
  mode?: unknown;
  oscillating?: unknown;
  heatLevel?: unknown;
};

function command(input: Input): DreoHeaterControl {
  const count = [input.powerOn, input.targetTemperatureF, input.mode, input.oscillating, input.heatLevel]
    .filter((value) => value !== undefined).length;
  if (count !== 1) throw new Error("Change one Dreo setting at a time.");
  if (typeof input.powerOn === "boolean") return { powerOn: input.powerOn };
  if (typeof input.oscillating === "boolean") return { oscillating: input.oscillating };
  if (typeof input.targetTemperatureF === "number") return { targetTemperatureF: input.targetTemperatureF };
  if (input.mode === "off" || input.mode === "eco" || input.mode === "hotair" || input.mode === "coolair") return { mode: input.mode };
  if (input.heatLevel === 1 || input.heatLevel === 2 || input.heatLevel === 3) return { heatLevel: input.heatLevel };
  throw new Error("That Dreo setting is not supported.");
}

export async function POST(request: Request, context: RouteContext) {
  const authorization = await authorizeAdminRequest(request, { mutation: true });
  if (!authorization.ok) return authorization.response;
  try {
    const { homeId } = await context.params;
    const input = await requestJson<Input>(request);
    if (typeof input.integrationId !== "string") throw new Error("Choose a Dreo heater.");
    return homesJson(await controlDreoHomeHeater(homeId, input.integrationId, command(input)));
  } catch (error) {
    return homesError(error);
  }
}
