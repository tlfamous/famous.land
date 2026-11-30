import { authorizeAdminRequest } from "@/lib/adminAuth";
import {
  connectHomeIntegration,
  isHomeIntegrationProvider
} from "@/lib/property-ops";
import { homesError, homesJson, requestJson } from "../../../_utils";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type RouteContext = { params: Promise<{ homeId: string }> };
type ConnectInput = {
  provider?: unknown;
  username?: unknown;
  password?: unknown;
  apiKey?: unknown;
  reuseExisting?: unknown;
};

export async function POST(request: Request, context: RouteContext) {
  const authorization = await authorizeAdminRequest(request, { mutation: true });
  if (!authorization.ok) return authorization.response;
  try {
    const { homeId } = await context.params;
    const input = await requestJson<ConnectInput>(request);
    if (!isHomeIntegrationProvider(input.provider)) {
      throw new Error("Choose Tank Check, EcoNet, Cielo, or Dreo.");
    }
    if (input.provider === "cielo") {
      if (input.reuseExisting === true) {
        return homesJson(
          await connectHomeIntegration(homeId, input.provider, {})
        );
      }
      if (typeof input.apiKey === "string" && input.apiKey.trim()) {
        return homesJson(
          await connectHomeIntegration(homeId, input.provider, {
            apiKey: input.apiKey
          })
        );
      }
      if (typeof input.username !== "string" || typeof input.password !== "string") {
        throw new Error("Enter the email and password used by Cielo Home or MRCOOL SmartHVAC.");
      }
      return homesJson(
        await connectHomeIntegration(homeId, input.provider, {
          username: input.username,
          password: input.password
        })
      );
    }
    if (typeof input.username !== "string" || typeof input.password !== "string") {
      throw new Error("Enter the email and password used by the vendor app.");
    }
    return homesJson(
      await connectHomeIntegration(homeId, input.provider, {
        username: input.username,
        password: input.password
      })
    );
  } catch (error) {
    return homesError(error);
  }
}
