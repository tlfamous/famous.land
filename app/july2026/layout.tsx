import type { ReactNode } from "react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { July2026Shell } from "./July2026Shell";
import { requireJulyAdmin } from "./admin/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false
  }
};

const adminSignInPath = "/july2026/admin/sign-in";

export default async function July2026Layout({ children }: { children: ReactNode }) {
  const headerStore = await headers();
  const requestedPath = headerStore.get("x-famous-land-pathname") || "/july2026";
  const pathOnly = requestedPath.split("?")[0] || "/july2026";

  if (pathOnly !== adminSignInPath) {
    await requireJulyAdmin(requestedPath);
  }

  return <July2026Shell>{children}</July2026Shell>;
}
