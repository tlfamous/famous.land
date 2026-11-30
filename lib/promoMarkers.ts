export type PromoMarker = {
  promo_id: string;
  promo_code: string;
  label: string;
  short_code: string;
  url: string;
};

export const promoMarkers: PromoMarker[] = [
  {
    promo_id: "PROMO-001",
    promo_code: "Promo1",
    label: "Lake Monomonac pavilion",
    short_code: "AB2MJ",
    url: "https://famous.land/AB2MJ"
  },
  {
    promo_id: "PROMO-002",
    promo_code: "Promo2",
    label: "Promo2",
    short_code: "Promo2",
    url: "https://famous.land/promo/Promo2"
  },
  {
    promo_id: "PROMO-003",
    promo_code: "Promo3",
    label: "Promo3",
    short_code: "Promo3",
    url: "https://famous.land/promo/Promo3"
  }
];

export function getPromoMarkerByToken(token: string): PromoMarker | undefined {
  const normalized = decodeURIComponent(token).trim().toLowerCase();

  return promoMarkers.find(
    (promo) =>
      promo.promo_code.toLowerCase() === normalized ||
      promo.short_code.toLowerCase() === normalized ||
      promo.promo_id.toLowerCase() === normalized
  );
}

export function getPromoMarkerById(promoId: string): PromoMarker | undefined {
  return promoMarkers.find((promo) => promo.promo_id === promoId);
}
