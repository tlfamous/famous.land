// Compatibility for any still-open July admin sign-in tab. The canonical endpoint is
// /api/admin/session and both now create the same shared operator session.
export { POST } from "@/app/api/admin/session/route";
