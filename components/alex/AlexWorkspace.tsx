"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Bell,
  Brain,
  CheckCircle,
  ClockCounterClockwise,
  Compass,
  ListChecks,
  MagnifyingGlass,
  PaperPlaneTilt,
  ShieldCheck,
  Sparkle,
  X
} from "@phosphor-icons/react";
import { AdminSignOutButton } from "@/components/AdminSignOutButton";
import type {
  AlexAuditEvent,
  AlexLearningProposal,
  AlexNotification,
  AlexSkill,
  AlexTask
} from "@/lib/alex";
import styles from "./alex.module.css";

type AlexSnapshot = {
  connection: { status: "connected" | "offline"; label: string };
  tasks: AlexTask[];
  notifications: AlexNotification[];
  skills: AlexSkill[];
  learning: AlexLearningProposal[];
  audit: AlexAuditEvent[];
};

type Section = "home" | "tasks" | "notifications" | "skills" | "learning" | "activity";

const sections: Array<{
  id: Section;
  label: string;
  icon: typeof Compass;
}> = [
  { id: "home", label: "Home", icon: Compass },
  { id: "tasks", label: "Tasks", icon: ListChecks },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "skills", label: "Skills", icon: ShieldCheck },
  { id: "learning", label: "Learning", icon: Brain },
  { id: "activity", label: "Activity", icon: ClockCounterClockwise }
];

function relativeTime(value: string) {
  const time = new Date(value).getTime();
  if (!Number.isFinite(time)) return "";
  const seconds = Math.max(0, Math.round((Date.now() - time) / 1000));
  if (seconds < 60) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(time);
}

function statusLabel(status: AlexTask["status"]) {
  return status.replaceAll("_", " ");
}

async function api(path: string, options: RequestInit = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      ...(options.body ? { "content-type": "application/json" } : {}),
      ...options.headers
    }
  });
  const body = (await response.json().catch(() => null)) as
    | ({ ok?: boolean } & Record<string, unknown>)
    | null;
  if (!response.ok) {
    const error = body?.error as { message?: string } | undefined;
    throw new Error(error?.message || "Alex could not complete that request.");
  }
  return body ?? {};
}

export function AlexWorkspace({ initialData }: { initialData: AlexSnapshot }) {
  const [section, setSection] = useState<Section>("home");
  const [prompt, setPrompt] = useState("");
  const [tasks, setTasks] = useState(initialData.tasks);
  const [notifications, setNotifications] = useState(initialData.notifications);
  const [learning, setLearning] = useState(initialData.learning);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const unreadCount = notifications.filter((item) => item.status === "unread").length;
  const filteredTasks = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return tasks;
    return tasks.filter(
      (task) =>
        task.prompt.toLowerCase().includes(needle) ||
        task.result?.toLowerCase().includes(needle)
    );
  }, [query, tasks]);

  const createTask = async (event: React.FormEvent) => {
    event.preventDefault();
    const value = prompt.trim();
    if (!value || busy) return;
    setBusy(true);
    setMessage("");
    try {
      const result = await api("/api/alex/tasks", {
        method: "POST",
        headers: { "idempotency-key": crypto.randomUUID() },
        body: JSON.stringify({ prompt: value })
      });
      const task = result.task as AlexTask;
      setTasks((current) => [task, ...current.filter((item) => item.id !== task.id)]);
      setPrompt("");
      setMessage(
        task.status === "failed"
          ? task.result || "Alex could not start that task."
          : "Alex has the task."
      );
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Alex could not start that task.");
    } finally {
      setBusy(false);
    }
  };

  const updateNotification = async (
    notification: AlexNotification,
    status: AlexNotification["status"]
  ) => {
    const result = await api(`/api/alex/notifications/${encodeURIComponent(notification.id)}`, {
      method: "POST",
      body: JSON.stringify({ status })
    });
    const updated = result.notification as AlexNotification;
    setNotifications((current) =>
      current.map((item) => (item.id === updated.id ? updated : item))
    );
  };

  const decideLearning = async (
    proposal: AlexLearningProposal,
    decision: "approved" | "rejected"
  ) => {
    const result = await api(`/api/alex/learning/${encodeURIComponent(proposal.id)}`, {
      method: "POST",
      body: JSON.stringify({ decision })
    });
    const updated = result.proposal as AlexLearningProposal;
    setLearning((current) =>
      current.map((item) => (item.id === updated.id ? updated : item))
    );
  };

  return (
    <div className={`alex-app ${styles.app}`}>
      <aside className={styles.sidebar}>
        <Link className={styles.identity} href="/alex" aria-label="Alex home">
          <Image
            src="/alex/alex-attentive-square.png"
            alt=""
            width={52}
            height={52}
            priority
          />
          <span>
            <strong>Alex</strong>
            <small>Personal agent</small>
          </span>
        </Link>
        <nav aria-label="Alex workspace">
          {sections.map((item) => {
            const Icon = item.icon;
            return (
              <button
                className={section === item.id ? styles.activeNav : undefined}
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
              >
                <Icon size={19} weight={section === item.id ? "fill" : "regular"} />
                <span>{item.label}</span>
                {item.id === "notifications" && unreadCount > 0 ? (
                  <small>{unreadCount}</small>
                ) : null}
              </button>
            );
          })}
        </nav>
        <div className={styles.sidebarFooter}>
          <Link href="https://admin.famous.land">All projects</Link>
          <AdminSignOutButton className={styles.signOut} />
        </div>
      </aside>

      <main className={styles.main}>
        <header className={styles.topbar}>
          <div>
            <span
              className={`${styles.connectionDot} ${
                initialData.connection.status === "connected"
                  ? styles.connected
                  : styles.offline
              }`}
            />
            {initialData.connection.label}
          </div>
          <button
            className={styles.mobileBell}
            type="button"
            onClick={() => setSection("notifications")}
            aria-label={`${unreadCount} unread notifications`}
          >
            <Bell size={21} />
            {unreadCount ? <span>{unreadCount}</span> : null}
          </button>
        </header>

        <div className={styles.content}>
          {section === "home" ? (
            <>
              <section className={styles.hero}>
                <div className={styles.heroCopy}>
                  <p className={styles.eyebrow}>Good to see you, Tod</p>
                  <h1>What should I fetch?</h1>
                  <p>
                    Give Alex a task. He’ll show his work, bark when something needs
                    attention, and ask before important actions.
                  </p>
                  <form className={styles.composer} onSubmit={createTask}>
                    <textarea
                      aria-label="What should Alex fetch?"
                      placeholder="Find, organize, check, or follow up on something…"
                      value={prompt}
                      onChange={(event) => setPrompt(event.target.value)}
                      rows={3}
                    />
                    <button type="submit" disabled={!prompt.trim() || busy}>
                      <PaperPlaneTilt size={19} weight="fill" />
                      {busy ? "Fetching…" : "Fetch"}
                    </button>
                  </form>
                  {message ? <p className={styles.formMessage}>{message}</p> : null}
                </div>
                <Image
                  className={styles.heroAlex}
                  src="/alex/alex-attentive-square.png"
                  alt="Alex, an attentive black-and-white Border Collie"
                  width={510}
                  height={510}
                  priority
                />
              </section>

              <section className={styles.homeGrid}>
                <div className={styles.sectionBlock}>
                  <div className={styles.sectionHeading}>
                    <div>
                      <p className={styles.eyebrow}>Recent work</p>
                      <h2>Tasks</h2>
                    </div>
                    <button type="button" onClick={() => setSection("tasks")}>
                      View all
                    </button>
                  </div>
                  <TaskList tasks={tasks.slice(0, 3)} />
                </div>
                <div className={styles.sectionBlock}>
                  <div className={styles.sectionHeading}>
                    <div>
                      <p className={styles.eyebrow}>Barks</p>
                      <h2>Needs attention</h2>
                    </div>
                    <button type="button" onClick={() => setSection("notifications")}>
                      View all
                    </button>
                  </div>
                  <NotificationList
                    notifications={notifications
                      .filter((item) => item.status !== "dismissed")
                      .slice(0, 3)}
                    onUpdate={updateNotification}
                  />
                </div>
              </section>
            </>
          ) : null}

          {section === "tasks" ? (
            <section className={styles.workspaceSection}>
              <SectionTitle
                eyebrow="Verified work"
                title="Tasks"
                copy="Every request keeps its outcome and completion evidence."
              />
              <label className={styles.search}>
                <MagnifyingGlass size={18} />
                <input
                  type="search"
                  placeholder="Search tasks"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </label>
              <TaskList tasks={filteredTasks} expanded />
            </section>
          ) : null}

          {section === "notifications" ? (
            <section className={styles.workspaceSection}>
              <SectionTitle
                eyebrow="Barks"
                title="Notifications"
                copy="Quiet updates stay quiet. Urgent items earn a clear bark."
              />
              <NotificationList
                notifications={notifications.filter((item) => item.status !== "dismissed")}
                onUpdate={updateNotification}
                expanded
              />
            </section>
          ) : null}

          {section === "skills" ? (
            <section className={styles.workspaceSection}>
              <SectionTitle
                eyebrow="Trusted procedures"
                title="Skills"
                copy="Approved skills are read-only to Alex and change only through review."
              />
              <div className={styles.skillGrid}>
                {initialData.skills.map((skill) => (
                  <article className={styles.skill} key={skill.id}>
                    <div>
                      <ShieldCheck size={22} weight="duotone" />
                      <span>{skill.health === "ready" ? "Ready" : "Review"}</span>
                    </div>
                    <h3>{skill.name}</h3>
                    <p>{skill.description}</p>
                    <footer>
                      <span>v{skill.version}</span>
                      <span>Approved</span>
                    </footer>
                  </article>
                ))}
              </div>
            </section>
          ) : null}

          {section === "learning" ? (
            <section className={styles.workspaceSection}>
              <SectionTitle
                eyebrow="Supervised improvement"
                title="Learning"
                copy="Facts can be corrected. Procedures stay staged until you approve them."
              />
              {learning.length ? (
                <div className={styles.learningList}>
                  {learning.map((proposal) => (
                    <article key={proposal.id}>
                      <div>
                        <span>{proposal.type.replaceAll("_", " ")}</span>
                        <small>{proposal.status}</small>
                      </div>
                      <h3>{proposal.title}</h3>
                      <p>{proposal.summary}</p>
                      <pre>{proposal.diff}</pre>
                      {proposal.status === "pending" ? (
                        <footer>
                          <button
                            type="button"
                            onClick={() => decideLearning(proposal, "approved")}
                          >
                            <CheckCircle size={18} />
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => decideLearning(proposal, "rejected")}
                          >
                            <X size={18} />
                            Reject
                          </button>
                        </footer>
                      ) : null}
                    </article>
                  ))}
                </div>
              ) : (
                <EmptyState
                  image="/alex/alex-learning-square.png"
                  title="Nothing waiting for review"
                  copy="Alex will place proposed memories and skill changes here."
                />
              )}
            </section>
          ) : null}

          {section === "activity" ? (
            <section className={styles.workspaceSection}>
              <SectionTitle
                eyebrow="Audit trail"
                title="Activity"
                copy="Task, alert, memory, and skill decisions remain visible."
              />
              <div className={styles.timeline}>
                {initialData.audit.map((event) => (
                  <article key={event.id}>
                    <Sparkle size={17} />
                    <div>
                      <h3>{event.eventType.replaceAll(".", " ")}</h3>
                      <p>{event.detail}</p>
                    </div>
                    <time>{relativeTime(event.at)}</time>
                  </article>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </main>
    </div>
  );
}

function SectionTitle({
  eyebrow,
  title,
  copy
}: {
  eyebrow: string;
  title: string;
  copy: string;
}) {
  return (
    <header className={styles.pageTitle}>
      <p className={styles.eyebrow}>{eyebrow}</p>
      <h1>{title}</h1>
      <p>{copy}</p>
    </header>
  );
}

function TaskList({ tasks, expanded = false }: { tasks: AlexTask[]; expanded?: boolean }) {
  if (!tasks.length) {
    return (
      <EmptyState
        image="/alex/alex-fetching-square.png"
        title="No tasks yet"
        copy="Give Alex something to fetch from the Home view."
      />
    );
  }
  return (
    <div className={styles.taskList}>
      {tasks.map((task) => (
        <article key={task.id}>
          <div className={styles.taskStatus}>
            <span data-status={task.status} />
            {statusLabel(task.status)}
          </div>
          <h3>{task.prompt}</h3>
          {task.result ? <p>{task.result}</p> : null}
          {expanded && task.evidence.length ? (
            <ul>
              {task.evidence.map((evidence) => (
                <li key={evidence}>{evidence}</li>
              ))}
            </ul>
          ) : null}
          <time>{relativeTime(task.updatedAt)}</time>
        </article>
      ))}
    </div>
  );
}

function NotificationList({
  notifications,
  onUpdate,
  expanded = false
}: {
  notifications: AlexNotification[];
  onUpdate: (
    notification: AlexNotification,
    status: AlexNotification["status"]
  ) => Promise<void>;
  expanded?: boolean;
}) {
  if (!notifications.length) {
    return (
      <EmptyState
        image="/alex/alex-alerting-square.png"
        title="All quiet"
        copy="Alex has nothing that needs your attention."
      />
    );
  }
  return (
    <div className={styles.notificationList}>
      {notifications.map((notification) => (
        <article
          className={notification.status === "unread" ? styles.unread : undefined}
          key={notification.id}
        >
          <span
            className={styles.severity}
            data-severity={notification.severity}
            aria-label={notification.severity.replaceAll("_", " ")}
          />
          <div>
            <h3>{notification.title}</h3>
            <p>{notification.detail}</p>
            {expanded ? <time>{relativeTime(notification.createdAt)}</time> : null}
          </div>
          <button
            type="button"
            aria-label={`Dismiss ${notification.title}`}
            onClick={() => onUpdate(notification, "dismissed")}
          >
            <X size={17} />
          </button>
        </article>
      ))}
    </div>
  );
}

function EmptyState({
  image,
  title,
  copy
}: {
  image: string;
  title: string;
  copy: string;
}) {
  return (
    <div className={styles.emptyState}>
      <Image src={image} alt="" width={104} height={104} />
      <div>
        <h3>{title}</h3>
        <p>{copy}</p>
      </div>
    </div>
  );
}
