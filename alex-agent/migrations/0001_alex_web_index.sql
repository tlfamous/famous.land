create table if not exists alex_tasks (
  id text primary key,
  prompt text not null,
  status text not null,
  result text,
  evidence_json text not null default '[]',
  idempotency_key text not null unique,
  created_at text not null,
  updated_at text not null
);

create table if not exists alex_notifications (
  id text primary key,
  severity text not null,
  title text not null,
  detail text not null,
  status text not null default 'unread',
  created_at text not null
);

create table if not exists alex_learning_proposals (
  id text primary key,
  type text not null,
  title text not null,
  summary text not null,
  diff text not null,
  status text not null default 'pending',
  created_at text not null,
  decided_at text
);

create table if not exists alex_audit_events (
  id text primary key,
  event_type text not null,
  entity_type text not null,
  entity_id text not null,
  detail text not null,
  at text not null
);

create index if not exists alex_tasks_updated_idx on alex_tasks(updated_at desc);
create index if not exists alex_notifications_created_idx on alex_notifications(created_at desc);
create index if not exists alex_learning_created_idx on alex_learning_proposals(created_at desc);
create index if not exists alex_audit_at_idx on alex_audit_events(at desc);
