"use server";

import { revalidatePath } from "next/cache";
import { requireAdminAction } from "@/lib/adminAuth";
import { setGameAvailability, setHomePageHeadline } from "@/lib/db";

const gameAvailabilityPaths = [
  "/",
  "/quest",
  "/quests",
  "/progress",
  "/save-progress",
  "/prize/lakemonomonac2026",
  "/quest/admin"
];

export async function updateGameAvailability(formData: FormData) {
  await requireAdminAction("/quest/admin");
  const enabled = formData.get("enabled") === "true";
  await setGameAvailability(enabled);

  for (const path of gameAvailabilityPaths) {
    revalidatePath(path);
  }
}

export async function updateHomePageHeadline(formData: FormData) {
  await requireAdminAction("/quest/admin");
  const headline = String(formData.get("headline") ?? "");
  await setHomePageHeadline(headline);

  revalidatePath("/");
  revalidatePath("/quest/admin");
}
