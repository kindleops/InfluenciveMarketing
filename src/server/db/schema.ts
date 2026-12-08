/**
 * Schema migrations. Append only: never edit a shipped migration, add a new
 * one. Every statement is valid in both SQLite and Postgres.
 *
 * One source of truth per concept:
 *   companies      a prospect becomes a client by status, never by copying
 *   activities     the single timeline and audit trail for every record
 *   events         the outbox every automation runs from
 */
export const MIGRATIONS: { id: string; sql: string }[] = [
  {
    id: "0001_operating_system",
    sql: `
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('staff','client')),
  staff_role TEXT CHECK (staff_role IS NULL OR staff_role IN ('founder','executive','operator','sales','engineer','designer')),
  password_hash TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','invited','disabled')),
  created_at TEXT NOT NULL,
  last_login_at TEXT
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  last_seen_at TEXT NOT NULL,
  ip_hash TEXT,
  user_agent TEXT
);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);

CREATE TABLE IF NOT EXISTS companies (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  website TEXT,
  domain TEXT,
  industry TEXT,
  business_model TEXT,
  size_band TEXT,
  status TEXT NOT NULL DEFAULT 'prospect' CHECK (status IN ('prospect','client','former','disqualified')),
  timezone TEXT NOT NULL DEFAULT 'America/New_York',
  currency TEXT NOT NULL DEFAULT 'USD',
  is_test INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS companies_domain ON companies(domain);

CREATE TABLE IF NOT EXISTS memberships (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('owner','admin','member','viewer')),
  title TEXT,
  created_at TEXT NOT NULL,
  PRIMARY KEY (user_id, company_id)
);
CREATE INDEX IF NOT EXISTS memberships_company ON memberships(company_id);

CREATE TABLE IF NOT EXISTS contacts (
  id TEXT PRIMARY KEY,
  company_id TEXT REFERENCES companies(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  role_title TEXT,
  phone TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS contacts_email ON contacts(email);
CREATE INDEX IF NOT EXISTS contacts_company ON contacts(company_id);

CREATE TABLE IF NOT EXISTS inquiries (
  id TEXT PRIMARY KEY,
  received_at TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('received','linked','duplicate')),
  fingerprint TEXT NOT NULL,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  company_name TEXT NOT NULL,
  payload TEXT NOT NULL,
  context TEXT,
  attribution TEXT,
  opportunity_id TEXT,
  duplicate_of TEXT,
  delivery TEXT,
  ip_hash TEXT
);
CREATE INDEX IF NOT EXISTS inquiries_fingerprint ON inquiries(fingerprint);
CREATE INDEX IF NOT EXISTS inquiries_email ON inquiries(email);

CREATE TABLE IF NOT EXISTS opportunities (
  id TEXT PRIMARY KEY,
  ref TEXT NOT NULL UNIQUE,
  company_id TEXT NOT NULL REFERENCES companies(id),
  contact_id TEXT REFERENCES contacts(id),
  title TEXT NOT NULL,
  stage TEXT NOT NULL,
  engagement_type TEXT NOT NULL,
  owner_id TEXT REFERENCES users(id),
  source TEXT NOT NULL,
  source_detail TEXT,
  needs TEXT,
  systems TEXT,
  problem TEXT,
  timeline TEXT,
  scope_band TEXT,
  size_band TEXT,
  value_low BIGINT,
  value_high BIGINT,
  value_basis TEXT,
  next_action TEXT,
  next_action_due TEXT,
  lost_reason TEXT,
  is_test INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  stage_changed_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS opportunities_stage ON opportunities(stage);
CREATE INDEX IF NOT EXISTS opportunities_company ON opportunities(company_id);

CREATE TABLE IF NOT EXISTS activities (
  id TEXT PRIMARY KEY,
  at TEXT NOT NULL,
  actor_kind TEXT NOT NULL CHECK (actor_kind IN ('user','system','client','workforce')),
  actor_id TEXT,
  actor_label TEXT NOT NULL,
  kind TEXT NOT NULL,
  summary TEXT NOT NULL,
  detail TEXT,
  company_id TEXT,
  opportunity_id TEXT,
  project_id TEXT,
  entity_kind TEXT,
  entity_id TEXT,
  visibility TEXT NOT NULL DEFAULT 'internal' CHECK (visibility IN ('internal','client')),
  correlation_id TEXT
);
CREATE INDEX IF NOT EXISTS activities_opportunity ON activities(opportunity_id, at);
CREATE INDEX IF NOT EXISTS activities_company ON activities(company_id, at);
CREATE INDEX IF NOT EXISTS activities_project ON activities(project_id, at);

CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  detail TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','done','cancelled')),
  assignee_id TEXT REFERENCES users(id),
  due_at TEXT,
  company_id TEXT,
  opportunity_id TEXT,
  project_id TEXT,
  source TEXT NOT NULL DEFAULT 'operator',
  created_by TEXT,
  created_at TEXT NOT NULL,
  completed_at TEXT
);
CREATE INDEX IF NOT EXISTS tasks_open ON tasks(status, due_at);

CREATE TABLE IF NOT EXISTS qualifications (
  id TEXT PRIMARY KEY,
  opportunity_id TEXT NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
  version INTEGER NOT NULL,
  method TEXT NOT NULL,
  result TEXT NOT NULL,
  created_by TEXT,
  created_at TEXT NOT NULL,
  UNIQUE (opportunity_id, version)
);

CREATE TABLE IF NOT EXISTS audits (
  id TEXT PRIMARY KEY,
  opportunity_id TEXT REFERENCES opportunities(id) ON DELETE CASCADE,
  company_id TEXT REFERENCES companies(id),
  url TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('queued','running','completed','failed','blocked')),
  method TEXT NOT NULL,
  requested_by TEXT,
  requested_at TEXT NOT NULL,
  completed_at TEXT,
  summary TEXT,
  result TEXT,
  error TEXT
);
CREATE INDEX IF NOT EXISTS audits_opportunity ON audits(opportunity_id);

CREATE TABLE IF NOT EXISTS blueprints (
  id TEXT PRIMARY KEY,
  opportunity_id TEXT REFERENCES opportunities(id) ON DELETE CASCADE,
  inquiry_id TEXT,
  source TEXT NOT NULL,
  title TEXT NOT NULL,
  data TEXT NOT NULL,
  created_by TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS blueprints_opportunity ON blueprints(opportunity_id);

CREATE TABLE IF NOT EXISTS proposals (
  id TEXT PRIMARY KEY,
  ref TEXT NOT NULL UNIQUE,
  opportunity_id TEXT NOT NULL REFERENCES opportunities(id),
  company_id TEXT NOT NULL REFERENCES companies(id),
  title TEXT NOT NULL,
  module TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('draft','in_review','approved','shared','viewed','changes_requested','accepted','declined','expired','withdrawn')),
  current_version INTEGER NOT NULL DEFAULT 1,
  approved_version INTEGER,
  approved_by TEXT,
  approved_at TEXT,
  share_hash TEXT UNIQUE,
  shared_at TEXT,
  expires_at TEXT,
  first_viewed_at TEXT,
  accepted_at TEXT,
  acceptance TEXT,
  created_by TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS proposals_opportunity ON proposals(opportunity_id);

CREATE TABLE IF NOT EXISTS proposal_versions (
  id TEXT PRIMARY KEY,
  proposal_id TEXT NOT NULL REFERENCES proposals(id) ON DELETE CASCADE,
  version INTEGER NOT NULL,
  content TEXT NOT NULL,
  note TEXT,
  created_by TEXT,
  created_at TEXT NOT NULL,
  UNIQUE (proposal_id, version)
);

CREATE TABLE IF NOT EXISTS agreements (
  id TEXT PRIMARY KEY,
  ref TEXT NOT NULL UNIQUE,
  opportunity_id TEXT NOT NULL REFERENCES opportunities(id),
  proposal_id TEXT REFERENCES proposals(id),
  company_id TEXT NOT NULL REFERENCES companies(id),
  kind TEXT NOT NULL CHECK (kind IN ('sow','msa','nda','change_order','recurring')),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('draft','ready','out_for_signature','executed','void')),
  provider TEXT NOT NULL,
  signers TEXT,
  executed_at TEXT,
  executed_by TEXT,
  evidence TEXT,
  created_by TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS agreements_opportunity ON agreements(opportunity_id);

CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  ref TEXT NOT NULL UNIQUE,
  company_id TEXT NOT NULL REFERENCES companies(id),
  opportunity_id TEXT REFERENCES opportunities(id),
  agreement_id TEXT UNIQUE REFERENCES agreements(id),
  name TEXT NOT NULL,
  template TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('onboarding','active','paused','delivered','closed')),
  health TEXT NOT NULL DEFAULT 'on_track' CHECK (health IN ('on_track','at_risk','blocked')),
  lead_id TEXT REFERENCES users(id),
  started_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS projects_company ON projects(company_id);

CREATE TABLE IF NOT EXISTS milestones (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  position INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','active','done')),
  due_at TEXT,
  completed_at TEXT
);
CREATE INDEX IF NOT EXISTS milestones_project ON milestones(project_id, position);

CREATE TABLE IF NOT EXISTS deliverables (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  milestone_id TEXT REFERENCES milestones(id),
  title TEXT NOT NULL,
  description TEXT,
  link TEXT,
  status TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('planned','in_progress','submitted','approved','changes_requested')),
  submitted_at TEXT,
  submitted_by TEXT,
  decided_at TEXT,
  decided_by TEXT,
  decision_note TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS deliverables_project ON deliverables(project_id);

CREATE TABLE IF NOT EXISTS onboarding_items (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL REFERENCES companies(id),
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  key TEXT NOT NULL,
  label TEXT NOT NULL,
  detail TEXT,
  owner TEXT NOT NULL CHECK (owner IN ('client','studio')),
  status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo','done','not_needed')),
  value TEXT,
  prefilled INTEGER NOT NULL DEFAULT 0,
  position INTEGER NOT NULL,
  completed_at TEXT,
  completed_by TEXT,
  UNIQUE (project_id, key)
);

CREATE TABLE IF NOT EXISTS invitations (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT,
  role TEXT NOT NULL CHECK (role IN ('owner','admin','member','viewer')),
  created_by TEXT,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  accepted_at TEXT,
  user_id TEXT
);

CREATE TABLE IF NOT EXISTS threads (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  project_id TEXT REFERENCES projects(id) ON DELETE CASCADE,
  subject TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','resolved')),
  ref_kind TEXT,
  ref_id TEXT,
  ref_label TEXT,
  created_by TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS threads_company ON threads(company_id, updated_at);

CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  thread_id TEXT NOT NULL REFERENCES threads(id) ON DELETE CASCADE,
  author_id TEXT,
  author_side TEXT NOT NULL CHECK (author_side IN ('studio','client','system')),
  body TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS messages_thread ON messages(thread_id, created_at);

CREATE TABLE IF NOT EXISTS thread_reads (
  thread_id TEXT NOT NULL REFERENCES threads(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  read_at TEXT NOT NULL,
  PRIMARY KEY (thread_id, user_id)
);

CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  href TEXT,
  created_at TEXT NOT NULL,
  read_at TEXT
);
CREATE INDEX IF NOT EXISTS notifications_user ON notifications(user_id, created_at);

CREATE TABLE IF NOT EXISTS communications (
  id TEXT PRIMARY KEY,
  channel TEXT NOT NULL CHECK (channel IN ('email','portal','webhook')),
  purpose TEXT NOT NULL,
  to_address TEXT,
  subject TEXT,
  body TEXT,
  status TEXT NOT NULL CHECK (status IN ('drafted','sent','failed','blocked','skipped')),
  provider TEXT,
  provider_ref TEXT,
  decision TEXT,
  error TEXT,
  company_id TEXT,
  opportunity_id TEXT,
  project_id TEXT,
  correlation_id TEXT,
  created_by TEXT,
  created_at TEXT NOT NULL,
  sent_at TEXT
);

CREATE TABLE IF NOT EXISTS invoices (
  id TEXT PRIMARY KEY,
  number TEXT NOT NULL UNIQUE,
  company_id TEXT NOT NULL REFERENCES companies(id),
  project_id TEXT REFERENCES projects(id),
  agreement_id TEXT REFERENCES agreements(id),
  description TEXT NOT NULL,
  amount_cents BIGINT NOT NULL,
  currency TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('draft','issued','paid','void')),
  provider TEXT NOT NULL DEFAULT 'manual',
  issued_at TEXT,
  due_at TEXT,
  paid_at TEXT,
  created_by TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS invoices_company ON invoices(company_id);

CREATE TABLE IF NOT EXISTS assignments (
  id TEXT PRIMARY KEY,
  idempotency_key TEXT NOT NULL UNIQUE,
  adapter TEXT NOT NULL,
  capability TEXT NOT NULL,
  title TEXT NOT NULL,
  brief TEXT,
  status TEXT NOT NULL CHECK (status IN ('queued','accepted','in_progress','blocked','completed','failed','cancelled')),
  external_id TEXT,
  result TEXT,
  company_id TEXT,
  opportunity_id TEXT,
  project_id TEXT,
  created_by TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  idempotency_key TEXT NOT NULL UNIQUE,
  correlation_id TEXT NOT NULL,
  payload TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending','processing','done','failed','dead')),
  attempts INTEGER NOT NULL DEFAULT 0,
  next_attempt_at TEXT NOT NULL,
  locked_until TEXT,
  last_error TEXT,
  actor_id TEXT,
  created_at TEXT NOT NULL,
  processed_at TEXT
);
CREATE INDEX IF NOT EXISTS events_due ON events(status, next_attempt_at);

CREATE TABLE IF NOT EXISTS executions (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  handler TEXT NOT NULL,
  attempt INTEGER NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('ok','failed','skipped')),
  detail TEXT,
  error TEXT,
  started_at TEXT NOT NULL,
  finished_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS executions_event ON executions(event_id);

CREATE TABLE IF NOT EXISTS authority_requests (
  id TEXT PRIMARY KEY,
  action TEXT NOT NULL,
  subject_kind TEXT NOT NULL,
  subject_id TEXT NOT NULL,
  summary TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending','approved','denied','withdrawn')),
  requested_by TEXT,
  requested_at TEXT NOT NULL,
  decided_by TEXT,
  decided_at TEXT,
  note TEXT
);

CREATE TABLE IF NOT EXISTS policy_overrides (
  action TEXT PRIMARY KEY,
  mode TEXT NOT NULL,
  approver_roles TEXT NOT NULL,
  updated_by TEXT,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS rate_limits (
  key TEXT PRIMARY KEY,
  window_start TEXT NOT NULL,
  count INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS counters (
  name TEXT PRIMARY KEY,
  value INTEGER NOT NULL
);
`,
  },
  {
    id: "0002_proposal_shared_version",
    // A share link serves the version that was shared, not whatever was approved later.
    sql: `ALTER TABLE proposals ADD COLUMN shared_version INTEGER;`,
  },
];
