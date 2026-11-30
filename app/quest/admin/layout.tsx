import { AdminShell } from "@/components/AdminShell";
import { requireAdminPage } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await requireAdminPage("/quest/admin");
  return <AdminShell>{children}</AdminShell>;
}
