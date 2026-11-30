import { notFound } from "next/navigation";
import { PromoMarkerLanding } from "@/components/PromoMarkerLanding";
import { getPromoMarkerByToken, promoMarkers } from "@/lib/promoMarkers";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export function generateStaticParams() {
  return promoMarkers.map((promo) => ({ code: promo.promo_code }));
}

export default async function PromoMarkerPage({
  params
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const promo = getPromoMarkerByToken(code);

  if (!promo) {
    notFound();
  }

  return <PromoMarkerLanding promo={promo} />;
}
