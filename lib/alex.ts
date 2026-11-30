import { getCloudflareContext } from "@opennextjs/cloudflare";

export type AlexTaskStatus =
  | "queued"
  | "running"
  | "waiting_for_approval"
  | "succeeded"
  | "failed"
  | "canceled";

export type AlexNotificationSeverity = "quiet" | "action_needed" | "urgent";
export type AlexLearningType = "memory" | "new_skill" | "skill_revision";
export type AlexLearningStatus = "pending" | "approved" | "rejected";

export type AlexTask = {
  id: string;
  idempotencyKey?: string;
  prompt: string;
  status: AlexTaskStatus;
  result?: string;
  evidence: string[];
  createdAt: string;
  updatedAt: string;
};

export type AlexNotification = {
  id: string;
  severity: AlexNotificationSeverity;
  title: string;
  detail: string;
  status: "unread" | "read" | "dismissed";
  createdAt: string;
};

export type AlexLearningProposal = {
  id: string;
  type: AlexLearningType;
  title: string;
  summary: string;
  diff: string;
  status: AlexLearningStatus;
  createdAt: string;
  decidedAt?: string;
};

export type AlexSkill = {
  id: string;
  name: string;
  description: string;
  version: string;
  lastUsed?: string;
  health: "ready" | "needs_review";
  source: "approved";
};

export type AlexAuditEvent = {
  id: string;
  eventType: string;
  entityType: string;
  entityId: string;
  detail: string;
  at: string;
};

type D1Result<T> = { results?: T[]; success: boolean; error?: string };
type D1Statement = {
  bind(...values: unknown[]): D1Statement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  run(): Promise<{ success: boolean; error?: string }>;
};
type D1Database = {
  prepare(query: string): D1Statement;
  batch(statements: D1Statement[]): Promise<unknown>;
};

type AlexRuntimeEnv = {
  ALEX_DB?: D1Database;
  ALEX_HERMES_URL?: string;
  ALEX_HERMES_TOKEN?: string;
};

type AlexMemoryStore = {
  tasks: AlexTask[];
  notifications: AlexNotification[];
  learning: AlexLearningProposal[];
  audit: AlexAuditEvent[];
};

const skills: AlexSkill[] = [
  {
    id: "fetch",
    name: "Fetch",
    description: "Retrieve and organize information from approved sources with provenance.",
    version: "1.0.0",
    health: "ready",
    source: "approved"
  },
  {
    id: "famous-admin",
    name: "Famous Admin",
    description: "Understand the project hub and route work to the correct destination.",
    version: "1.0.0",
    health: "ready",
    source: "approved"
  },
  {
    id: "famous-land-operations",
    name: "Famous Land Operations",
    description: "Operate explicitly approved Famous Land workflows.",
    version: "1.0.0",
    health: "ready",
    source: "approved"
  },
  {
    id: "alert-and-follow-up",
    name: "Alert and Follow Up",
    description: "Create, deduplicate, escalate, and dismiss useful alerts.",
    version: "1.0.0",
    health: "ready",
    source: "approved"
  },
  {
    id: "task-verification",
    name: "Task Verification",
    description: "Require evidence before Alex declares work complete.",
    version: "1.0.0",
    health: "ready",
    source: "approved"
  },
  {
    id: "learn-from-work",
    name: "Learn From Work",
    description: "Propose reusable lessons from verified work and direct corrections.",
    version: "1.0.0",
    health: "ready",
    source: "approved"
  }
];

const schemaStatements = [
  `create table if not exists alex_tasks (
    id text primary key,
    prompt text not null,
    status text not null,
    result text,
    evidence_json text not null default '[]',
    idempotency_key text not null unique,
    created_at text not null,
    updated_at text not null
  )`,
  `create table if not exists alex_notifications (
    id text primary key,
    severity text not null,
    title text not null,
    detail text not null,
    status text not null default 'unread',
    created_at text not null
  )`,
  `create table if not exists alex_learning_proposals (
    id text primary key,
    type text not null,
    title text not null,
    summary text not null,
    diff text not null,
    status text not null default 'pending',
    created_at text not null,
    decided_at text
  )`,
  `create table if not exists alex_audit_events (
    id text primary key,
    event_type text not null,
    entity_type text not null,
    entity_id text not null,
    detail text not null,
    at text not null
  )`,
  "create index if not exists alex_tasks_updated_idx on alex_tasks(updated_at desc)",
  "create index if not exists alex_notifications_created_idx on alex_notifications(created_at desc)",
  "create index if not exists alex_learning_created_idx on alex_learning_proposals(created_at desc)",
  "create index if not exists alex_audit_at_idx on alex_audit_events(at desc)"
];

const globalStore = globalThis as typeof globalThis & {
  __alexMemoryStore?: AlexMemoryStore;
};

function nowIso() {
  return new Date().toISOString();
}

function id(prefix: string) {
  return `${prefix}_${crypto.randomUUID()}`;
}

function seedStore(): AlexMemoryStore {
  const now = nowIso();
  return {
    tasks: [],
    notifications: [
      {
        id: "notification_welcome",
        severity: "quiet",
        title: "Alex is ready",
        detail: "The workspace is configured. Connect the private Hermes gateway to begin fetching.",
        status: "unread",
        createdAt: now
      }
    ],
    learning: [],
    audit: [
      {
        id: "audit_workspace_created",
        eventType: "workspace.created",
        entityType: "workspace",
        entityId: "alex",
        detail: "Alex workspace initialized with approval-gated learning.",
        at: now
      }
    ]
  };
}

function memoryStore() {
  return (
    globalStore.__alexMemoryStore ??
    (globalStore.__alexMemoryStore = seedStore())
  );
}

let schemaPromise: Promise<void> | undefined;

async function runtimeEnv(): Promise<AlexRuntimeEnv> {
  if (process.env.NODE_ENV !== "production") {
    return {
      ALEX_HERMES_URL: process.env.ALEX_HERMES_URL,
      ALEX_HERMES_TOKEN: process.env.ALEX_HERMES_TOKEN
    };
  }
  try {
    const context = await getCloudflareContext({ async: true });
    return context.env as AlexRuntimeEnv;
  } catch {
    return {
      ALEX_HERMES_URL: process.env.ALEX_HERMES_URL,
      ALEX_HERMES_TOKEN: process.env.ALEX_HERMES_TOKEN
    };
  }
}

async function database() {
  const env = await runtimeEnv();
  if (!env.ALEX_DB) return undefined;
  if (!schemaPromise) {
    schemaPromise = env.ALEX_DB.batch(
      schemaStatements.map((statement) => env.ALEX_DB!.prepare(statement))
    )
      .then(() => undefined)
      .catch((error) => {
        schemaPromise = undefined;
        throw error;
      });
  }
  await schemaPromise;
  return env.ALEX_DB;
}

function parseEvidence(value: string | null | undefined) {
  try {
    const parsed = JSON.parse(value ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function taskFromRow(row: Record<string, unknown>): AlexTask {
  return {
    id: String(row.id),
    idempotencyKey: row.idempotency_key ? String(row.idempotency_key) : undefined,
    prompt: String(row.prompt),
    status: String(row.status) as AlexTaskStatus,
    result: row.result ? String(row.result) : undefined,
    evidence: parseEvidence(row.evidence_json as string | undefined),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at)
  };
}

function notificationFromRow(row: Record<string, unknown>): AlexNotification {
  return {
    id: String(row.id),
    severity: String(row.severity) as AlexNotificationSeverity,
    title: String(row.title),
    detail: String(row.detail),
    status: String(row.status) as AlexNotification["status"],
    createdAt: String(row.created_at)
  };
}

function learningFromRow(row: Record<string, unknown>): AlexLearningProposal {
  return {
    id: String(row.id),
    type: String(row.type) as AlexLearningType,
    title: String(row.title),
    summary: String(row.summary),
    diff: String(row.diff),
    status: String(row.status) as AlexLearningStatus,
    createdAt: String(row.created_at),
    decidedAt: row.decided_at ? String(row.decided_at) : undefined
  };
}

function auditFromRow(row: Record<string, unknown>): AlexAuditEvent {
  return {
    id: String(row.id),
    eventType: String(row.event_type),
    entityType: String(row.entity_type),
    entityId: String(row.entity_id),
    detail: String(row.detail),
    at: String(row.at)
  };
}

async function audit(eventType: string, entityType: string, entityId: string, detail: string) {
  const event: AlexAuditEvent = {
    id: id("audit"),
    eventType,
    entityType,
    entityId,
    detail,
    at: nowIso()
  };
  const db = await database();
  if (!db) {
    memoryStore().audit.unshift(event);
    return;
  }
  await db
    .prepare(
      "insert into alex_audit_events (id, event_type, entity_type, entity_id, detail, at) values (?, ?, ?, ?, ?, ?)"
    )
    .bind(event.id, event.eventType, event.entityType, event.entityId, event.detail, event.at)
    .run();
}

async function gatewayJson<T>(
  pathname: string,
  init?: { method?: "GET" | "POST"; body?: Record<string, unknown> }
) {
  const env = await runtimeEnv();
  if (!env.ALEX_HERMES_URL || !env.ALEX_HERMES_TOKEN) return undefined;
  const response = await fetch(new URL(pathname, env.ALEX_HERMES_URL), {
    method: init?.method ?? "GET",
    headers: {
      authorization: `Bearer ${env.ALEX_HERMES_TOKEN}`,
      ...(init?.body ? { "content-type": "application/json" } : {})
    },
    body: init?.body ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(5000)
  });
  if (response.status === 404) return undefined;
  if (!response.ok) throw new Error(`Alex Hermes gateway returned ${response.status}`);
  return (await response.json()) as T;
}

async function gatewayTask(prompt: string, idempotencyKey: string) {
  const env = await runtimeEnv();
  if (!env.ALEX_HERMES_URL || !env.ALEX_HERMES_TOKEN) return undefined;

  const response = await fetch(new URL("/v1/tasks", env.ALEX_HERMES_URL), {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.ALEX_HERMES_TOKEN}`,
      "content-type": "application/json",
      "idempotency-key": idempotencyKey
    },
    body: JSON.stringify({ prompt }),
    cache: "no-store"
  });
  if (!response.ok) {
    throw new Error(`Alex Hermes gateway returned ${response.status}`);
  }
  const payload = (await response.json()) as { task?: AlexTask };
  if (!payload.task?.id) throw new Error("Alex Hermes gateway returned an invalid task.");
  return payload.task;
}

async function gatewayTaskById(taskId: string) {
  const payload = await gatewayJson<{ task?: AlexTask }>(
    `/v1/tasks/${encodeURIComponent(taskId)}`
  );
  return payload?.task;
}

async function persistTaskSnapshot(task: AlexTask) {
  const db = await database();
  if (!db) {
    const store = memoryStore();
    const index = store.tasks.findIndex((item) => item.id === task.id);
    if (index >= 0) store.tasks[index] = task;
    else store.tasks.unshift(task);
    return;
  }
  await db
    .prepare(
      `insert into alex_tasks
        (id, prompt, status, result, evidence_json, idempotency_key, created_at, updated_at)
       values (?, ?, ?, ?, ?, ?, ?, ?)
       on conflict(id) do update set
         prompt = excluded.prompt,
         status = excluded.status,
         result = excluded.result,
         evidence_json = excluded.evidence_json,
         updated_at = excluded.updated_at`
    )
    .bind(
      task.id,
      task.prompt,
      task.status,
      task.result ?? null,
      JSON.stringify(task.evidence ?? []),
      task.idempotencyKey ?? task.id,
      task.createdAt,
      task.updatedAt,
    )
    .run();
}

async function persistNotificationSnapshot(notification: AlexNotification) {
  const db = await database();
  if (!db) {
    const store = memoryStore();
    const index = store.notifications.findIndex((item) => item.id === notification.id);
    if (index >= 0) store.notifications[index] = notification;
    else store.notifications.unshift(notification);
    return;
  }
  await db
    .prepare(
      `insert into alex_notifications (id, severity, title, detail, status, created_at)
       values (?, ?, ?, ?, ?, ?)
       on conflict(id) do update set
         severity = excluded.severity,
         title = excluded.title,
         detail = excluded.detail,
         status = excluded.status`
    )
    .bind(
      notification.id,
      notification.severity,
      notification.title,
      notification.detail,
      notification.status,
      notification.createdAt
    )
    .run();
}

async function persistLearningSnapshot(proposal: AlexLearningProposal) {
  const db = await database();
  if (!db) {
    const store = memoryStore();
    const index = store.learning.findIndex((item) => item.id === proposal.id);
    if (index >= 0) store.learning[index] = proposal;
    else store.learning.unshift(proposal);
    return;
  }
  await db
    .prepare(
      `insert into alex_learning_proposals
        (id, type, title, summary, diff, status, created_at, decided_at)
       values (?, ?, ?, ?, ?, ?, ?, ?)
       on conflict(id) do update set
         title = excluded.title,
         summary = excluded.summary,
         diff = excluded.diff,
         status = excluded.status,
         decided_at = excluded.decided_at`
    )
    .bind(
      proposal.id,
      proposal.type,
      proposal.title,
      proposal.summary,
      proposal.diff,
      proposal.status,
      proposal.createdAt,
      proposal.decidedAt ?? null
    )
    .run();
}

export async function getAlexConnectionStatus() {
  const env = await runtimeEnv();
  if (!env.ALEX_HERMES_URL || !env.ALEX_HERMES_TOKEN) {
    return { status: "offline" as const, label: "Hermes gateway not connected" };
  }

  try {
    const response = await fetch(new URL("/v1/health", env.ALEX_HERMES_URL), {
      headers: { authorization: `Bearer ${env.ALEX_HERMES_TOKEN}` },
      cache: "no-store",
      signal: AbortSignal.timeout(2500)
    });
    if (response.ok) return { status: "connected" as const, label: "Alex is ready" };
  } catch {
    // Return an honest offline state below.
  }
  return { status: "offline" as const, label: "Hermes gateway unavailable" };
}

export async function listAlexTasks(limit = 50) {
  try {
    const payload = await gatewayJson<{ tasks?: AlexTask[] }>("/v1/tasks");
    await Promise.all((payload?.tasks ?? []).map(persistTaskSnapshot));
  } catch {
    // The D1 index remains available when Hermes is temporarily offline.
  }
  const db = await database();
  if (!db) return memoryStore().tasks.slice(0, limit);
  const rows = await db
    .prepare("select * from alex_tasks order by updated_at desc limit ?")
    .bind(limit)
    .all<Record<string, unknown>>();
  return (rows.results ?? []).map(taskFromRow);
}

export async function getAlexTask(taskId: string) {
  const db = await database();
  const localTask = !db
    ? memoryStore().tasks.find((task) => task.id === taskId)
    : await db
        .prepare("select * from alex_tasks where id = ?")
        .bind(taskId)
        .first<Record<string, unknown>>()
        .then((row) => (row ? taskFromRow(row) : undefined));
  if (!localTask) return undefined;
  try {
    const gateway = await gatewayTaskById(taskId);
    if (gateway) {
      await persistTaskSnapshot(gateway);
      return gateway;
    }
  } catch {
    // Keep the latest indexed state when the private gateway is temporarily unavailable.
  }
  return localTask;
}

export async function createAlexTask(prompt: string, idempotencyKey: string) {
  const normalized = prompt.trim();
  if (!normalized) throw new Error("Tell Alex what to fetch.");
  if (normalized.length > 4000) throw new Error("Keep the request under 4,000 characters.");

  const db = await database();
  if (db) {
    const existing = await db
      .prepare("select * from alex_tasks where idempotency_key = ?")
      .bind(idempotencyKey)
      .first<Record<string, unknown>>();
    if (existing) return taskFromRow(existing);
  }

  const createdAt = nowIso();
  const task: AlexTask = {
    id: id("task"),
    idempotencyKey,
    prompt: normalized,
    status: "queued",
    evidence: [],
    createdAt,
    updatedAt: createdAt
  };

  try {
    const gateway = await gatewayTask(normalized, idempotencyKey);
    if (gateway) {
      task.id = gateway.id;
      task.idempotencyKey = gateway.idempotencyKey ?? idempotencyKey;
      task.status = gateway.status ?? "running";
      task.result = gateway.result;
      task.evidence = gateway.evidence ?? [];
      task.createdAt = gateway.createdAt ?? task.createdAt;
      task.updatedAt = gateway.updatedAt ?? task.updatedAt;
    } else {
      task.status = "failed";
      task.result =
        "Alex’s workspace is ready, but the private Hermes gateway has not been connected yet.";
    }
  } catch (error) {
    task.status = "failed";
    task.result = error instanceof Error ? error.message : "Alex could not reach the Hermes gateway.";
  }
  task.updatedAt = nowIso();

  if (!db) {
    const store = memoryStore();
    const existing = store.tasks.find((item) => item.id === task.id);
    if (!existing) store.tasks.unshift(task);
  } else {
    await db
      .prepare(
        `insert into alex_tasks
          (id, prompt, status, result, evidence_json, idempotency_key, created_at, updated_at)
         values (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        task.id,
        task.prompt,
        task.status,
        task.result ?? null,
        JSON.stringify(task.evidence),
        task.idempotencyKey ?? idempotencyKey,
        task.createdAt,
        task.updatedAt
      )
      .run();
  }

  await audit("task.created", "task", task.id, `Task created with status ${task.status}.`);
  return task;
}

export async function listAlexNotifications(limit = 50) {
  try {
    const payload = await gatewayJson<{ notifications?: AlexNotification[] }>("/v1/notifications");
    await Promise.all((payload?.notifications ?? []).map(persistNotificationSnapshot));
  } catch {
    // The D1 index remains available when Hermes is temporarily offline.
  }
  const db = await database();
  if (!db) return memoryStore().notifications.slice(0, limit);
  const rows = await db
    .prepare("select * from alex_notifications order by created_at desc limit ?")
    .bind(limit)
    .all<Record<string, unknown>>();
  return (rows.results ?? []).map(notificationFromRow);
}

export async function updateAlexNotification(
  notificationId: string,
  status: AlexNotification["status"]
) {
  try {
    const gateway = await gatewayJson<{ notification?: AlexNotification }>(
      `/v1/notifications/${encodeURIComponent(notificationId)}`,
      { method: "POST", body: { status } }
    );
    if (gateway?.notification) await persistNotificationSnapshot(gateway.notification);
  } catch {
    // Preserve the web-facing dismissal even if the gateway is temporarily offline.
  }
  const db = await database();
  if (!db) {
    const notification = memoryStore().notifications.find((item) => item.id === notificationId);
    if (!notification) return undefined;
    notification.status = status;
    await audit("notification.updated", "notification", notificationId, `Status changed to ${status}.`);
    return notification;
  }
  await db
    .prepare("update alex_notifications set status = ? where id = ?")
    .bind(status, notificationId)
    .run();
  const row = await db
    .prepare("select * from alex_notifications where id = ?")
    .bind(notificationId)
    .first<Record<string, unknown>>();
  if (!row) return undefined;
  await audit("notification.updated", "notification", notificationId, `Status changed to ${status}.`);
  return notificationFromRow(row);
}

export async function listAlexLearning(limit = 50) {
  try {
    const payload = await gatewayJson<{ learning?: AlexLearningProposal[] }>("/v1/learning");
    await Promise.all((payload?.learning ?? []).map(persistLearningSnapshot));
  } catch {
    // The D1 index remains available when Hermes is temporarily offline.
  }
  const db = await database();
  if (!db) return memoryStore().learning.slice(0, limit);
  const rows = await db
    .prepare("select * from alex_learning_proposals order by created_at desc limit ?")
    .bind(limit)
    .all<Record<string, unknown>>();
  return (rows.results ?? []).map(learningFromRow);
}

export async function decideAlexLearning(
  proposalId: string,
  status: Extract<AlexLearningStatus, "approved" | "rejected">,
  editedDiff?: string
) {
  let decidedAt = nowIso();
  try {
    const gateway = await gatewayJson<{ proposal?: AlexLearningProposal }>(
      `/v1/learning/${encodeURIComponent(proposalId)}`,
      { method: "POST", body: { decision: status, editedDiff } }
    );
    if (gateway?.proposal) {
      await persistLearningSnapshot(gateway.proposal);
      decidedAt = gateway.proposal.decidedAt ?? decidedAt;
    }
  } catch (error) {
    const env = await runtimeEnv();
    if (env.ALEX_HERMES_URL && env.ALEX_HERMES_TOKEN) throw error;
  }
  const db = await database();
  if (!db) {
    const proposal = memoryStore().learning.find((item) => item.id === proposalId);
    if (!proposal) return undefined;
    proposal.status = status;
    proposal.decidedAt = decidedAt;
    if (editedDiff !== undefined) proposal.diff = editedDiff;
    await audit("learning.decided", "learning", proposalId, `Proposal ${status}.`);
    return proposal;
  }
  await db
    .prepare(
      "update alex_learning_proposals set status = ?, diff = coalesce(?, diff), decided_at = ? where id = ? and status = 'pending'"
    )
    .bind(status, editedDiff ?? null, decidedAt, proposalId)
    .run();
  const row = await db
    .prepare("select * from alex_learning_proposals where id = ?")
    .bind(proposalId)
    .first<Record<string, unknown>>();
  if (!row) return undefined;
  await audit("learning.decided", "learning", proposalId, `Proposal ${status}.`);
  return learningFromRow(row);
}

export async function listAlexAudit(limit = 100) {
  const db = await database();
  if (!db) return memoryStore().audit.slice(0, limit);
  const rows = await db
    .prepare("select * from alex_audit_events order by at desc limit ?")
    .bind(limit)
    .all<Record<string, unknown>>();
  return (rows.results ?? []).map(auditFromRow);
}

export function listAlexSkills() {
  return skills;
}

export async function getAlexSnapshot() {
  const [connection, tasks, notifications, learning, auditEvents] = await Promise.all([
    getAlexConnectionStatus(),
    listAlexTasks(),
    listAlexNotifications(),
    listAlexLearning(),
    listAlexAudit()
  ]);

  return {
    connection,
    tasks,
    notifications,
    skills: listAlexSkills(),
    learning,
    audit: auditEvents
  };
}
