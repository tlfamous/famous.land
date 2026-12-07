import { requireJulyAdminRedirect } from "../admin/auth";

const hostContactLines = [
  "BEGIN:VCARD",
  "VERSION:3.0",
  "N:Host;July Weekend;;;",
  "FN:July Weekend Host",
  "ORG:July 4th Weekend",
  "TEL;TYPE=CELL,VOICE:7819294932",
  "URL:https://famous.land/july2026",
  "NOTE:July 4th, 2026 lake weekend host text line.",
  "END:VCARD"
];

export async function GET(request: Request) {
  const denied = await requireJulyAdminRedirect(request);
  if (denied) return denied;

  return new Response(`${hostContactLines.join("\r\n")}\r\n`, {
    headers: {
      "cache-control": "private, no-store",
      "content-disposition": 'attachment; filename="july-weekend-host.vcf"',
      "content-type": "text/vcard; charset=utf-8"
    }
  });
}
