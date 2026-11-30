import { getCloudflareContext } from '@opennextjs/cloudflare';
import { handleAlexPurchases } from '@/lib/alex-purchases-api';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
async function handle(request: Request) {
  const context = await getCloudflareContext({ async: true });
  return handleAlexPurchases(request, context.env as Parameters<typeof handleAlexPurchases>[1]);
}
export const GET = handle;
export const POST = handle;
