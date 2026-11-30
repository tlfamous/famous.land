import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminRequest } from "@/lib/adminAuth";
import {
  createAlexTask,
  decideAlexLearning,
  getAlexSnapshot,
  getAlexTask,
  listAlexAudit,
  listAlexLearning,
  listAlexNotifications,
  listAlexSkills,
  listAlexTasks,
  updateAlexNotification,
  type AlexNotification
} from "@/lib/alex";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

function jsonError(message: string, status = 400) {
  return NextResponse.json(
    { ok: false, error: { code: status === 404 ? "NOT_FOUND" : "INVALID_REQUEST", message } },
    { status, headers: { "Cache-Control": "private, no-store" } }
  );
}

function pathKey(path: string[]) {
  return path.map((part) => decodeURIComponent(part)).join("/");
}

export async function GET(request: NextRequest, context: RouteContext) {
  const auth = await authorizeAdminRequest(request);
  if (!auth.ok) return auth.response;

  const { path } = await context.params;
  const key = pathKey(path);

  if (key === "overview") {
    return NextResponse.json({ ok: true, ...(await getAlexSnapshot()) });
  }
  if (key === "tasks") {
    return NextResponse.json({ ok: true, tasks: await listAlexTasks() });
  }
  if (path[0] === "tasks" && path.length === 2) {
    const task = await getAlexTask(decodeURIComponent(path[1]));
    return task
      ? NextResponse.json({ ok: true, task })
      : jsonError("Task not found.", 404);
  }
  if (key === "notifications") {
    return NextResponse.json({ ok: true, notifications: await listAlexNotifications() });
  }
  if (key === "skills") {
    return NextResponse.json({ ok: true, skills: listAlexSkills() });
  }
  if (key === "learning") {
    return NextResponse.json({ ok: true, learning: await listAlexLearning() });
  }
  if (key === "activity") {
    return NextResponse.json({ ok: true, audit: await listAlexAudit() });
  }

  return jsonError("Alex endpoint not found.", 404);
}

export async function POST(request: NextRequest, context: RouteContext) {
  const auth = await authorizeAdminRequest(request, { mutation: true });
  if (!auth.ok) return auth.response;

  const { path } = await context.params;
  const key = pathKey(path);
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;

  if (key === "tasks") {
    const prompt = typeof body?.prompt === "string" ? body.prompt : "";
    const idempotencyKey =
      request.headers.get("idempotency-key") ||
      (typeof body?.idempotencyKey === "string" ? body.idempotencyKey : crypto.randomUUID());
    try {
      const task = await createAlexTask(prompt, idempotencyKey);
      return NextResponse.json({ ok: true, task }, { status: 201 });
    } catch (error) {
      return jsonError(error instanceof Error ? error.message : "Alex could not create the task.");
    }
  }

  if (path[0] === "notifications" && path.length === 2) {
    const status =
      body?.status === "read" || body?.status === "dismissed" || body?.status === "unread"
        ? (body.status as AlexNotification["status"])
        : undefined;
    if (!status) return jsonError("Choose unread, read, or dismissed.");
    const notification = await updateAlexNotification(decodeURIComponent(path[1]), status);
    return notification
      ? NextResponse.json({ ok: true, notification })
      : jsonError("Notification not found.", 404);
  }

  if (path[0] === "learning" && path.length === 2) {
    const decision =
      body?.decision === "approved" || body?.decision === "rejected"
        ? body.decision
        : undefined;
    if (!decision) return jsonError("Choose approved or rejected.");
    const editedDiff = typeof body?.editedDiff === "string" ? body.editedDiff : undefined;
    const proposal = await decideAlexLearning(
      decodeURIComponent(path[1]),
      decision,
      editedDiff
    );
    return proposal
      ? NextResponse.json({ ok: true, proposal })
      : jsonError("Learning proposal not found.", 404);
  }

  return jsonError("Alex endpoint not found.", 404);
}
