import type { StaticImageData } from "next/image";
import lakeHouse1Aerial from "@/app/homes/assets/lake-house-1-aerial.jpg";
import lakeHouse2Front from "@/app/homes/assets/lake-house-2-front.jpg";
import lakeHouse2Kitchen from "@/app/homes/assets/lake-house-2-kitchen.jpg";
import lakeHouse2LivingRoom from "@/app/homes/assets/lake-house-2-living-room.jpg";
import lakeHouse2Side from "@/app/homes/assets/lake-house-2-side.jpg";
import lakeHouse3Patio from "@/app/homes/assets/lake-house-3-patio.jpg";

export type BundledHomePhoto = {
  id: string;
  title: string;
  altText: string;
  src: StaticImageData;
};

const HOME_PHOTOGRAPHY: Record<string, BundledHomePhoto[]> = {
  home_lh1: [
    {
      id: "bundled-lh1-aerial",
      title: "Lakehouse 1",
      altText: "Aerial view of Lakehouse 1 and its red roof on a wooded peninsula.",
      src: lakeHouse1Aerial
    }
  ],
  home_lh2: [
    {
      id: "bundled-lh2-front",
      title: "Camp Peace",
      altText: "Front exterior of the Camp Peace lake house with the lake behind it.",
      src: lakeHouse2Front
    },
    {
      id: "bundled-lh2-side",
      title: "Lakeside exterior",
      altText: "Side exterior of the Camp Peace lake house above the water.",
      src: lakeHouse2Side
    },
    {
      id: "bundled-lh2-kitchen",
      title: "Kitchen",
      altText: "Camp Peace kitchen with a canoe mounted overhead.",
      src: lakeHouse2Kitchen
    },
    {
      id: "bundled-lh2-living-room",
      title: "Living room",
      altText: "Camp Peace living room with its stone fireplace.",
      src: lakeHouse2LivingRoom
    }
  ],
  home_lh3: [
    {
      id: "bundled-lh3-patio",
      title: "25 Sunny Cove",
      altText: "Exterior of 25 Sunny Cove with stone siding, a green roof, and patio.",
      src: lakeHouse3Patio
    }
  ]
};

export function getHomePhotography(homeId: string): BundledHomePhoto[] {
  return HOME_PHOTOGRAPHY[homeId] ?? [];
}

export function getGuidePhotography(
  publicName: string,
  slug?: string
): BundledHomePhoto[] {
  const key = `${publicName} ${slug ?? ""}`.toLowerCase();
  if (key.includes("63 pine eden") || key.includes("lake house 2") || key.includes("lh2")) {
    return [];
  }
  if (key.includes("25 sunny cove") || key.includes("lake house 3") || key.includes("lh3")) {
    return getHomePhotography("home_lh3");
  }
  if (
    key.includes("26 sunny cove") ||
    key.includes("lake house 1") ||
    key.includes("lakehouse 1") ||
    key.includes("lh1")
  ) {
    return getHomePhotography("home_lh1");
  }
  return [];
}

export function guideIncludesPhotography(publicName: string, slug?: string): boolean {
  const key = `${publicName} ${slug ?? ""}`.toLowerCase();
  return !(
    key.includes("63 pine eden") ||
    key.includes("lake house 2") ||
    key.includes("lh2") ||
    key.includes("25 sunny cove") ||
    key.includes("lake house 3") ||
    key.includes("lh3")
  );
}

export function toRenderedGuidePhotos(photos: BundledHomePhoto[]) {
  return photos.map((photo) => ({
    id: photo.id,
    title: photo.title,
    altText: photo.altText,
    src: photo.src.src
  }));
}
