import { getGuestPacketText, guestAssignments } from "../../../data";
import { requireJulyAdminRedirect } from "../../../admin/auth";

type GuestPacketRouteProps = {
  params: Promise<{
    slug: string;
  }>;
};

export function generateStaticParams() {
  return guestAssignments.map((guest) => ({
    slug: guest.slug
  }));
}

export async function GET(request: Request, { params }: GuestPacketRouteProps) {
  const denied = await requireJulyAdminRedirect(request);
  if (denied) return denied;

  const { slug } = await params;
  const guest = guestAssignments.find((assignment) => assignment.slug === slug);

  if (!guest) {
    return new Response("Guest not found.\n", {
      status: 404,
      headers: {
        "content-type": "text/plain; charset=utf-8"
      }
    });
  }

  return new Response(getGuestPacketText(guest), {
    headers: {
      "cache-control": "private, no-store",
      "content-disposition": `attachment; filename="famous-land-july-2026-${guest.slug}-stay-details.txt"`,
      "content-type": "text/plain; charset=utf-8"
    }
  });
}
