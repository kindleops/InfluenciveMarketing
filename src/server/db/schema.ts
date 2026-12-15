/**
 * Schema migrations. Append only: never edit a shipped migration, add a new
 * one. `sql` is valid in both SQLite and Postgres; a migration that cannot be
 * portable carries `sqlite` and `postgres` instead, and a SQLite table
 * rebuild sets `sqliteForeignKeysOff` (see `migrate` in ./index.ts).
 *
 * One source of truth per concept:
 *   companies      a prospect becomes a client by status, never by copying
 *   activities     the single timeline and audit trail for every record
 *   events         the outbox every automation runs from
 */
export type Migration = { id: string; sql?: string; sqlite?: string; postgres?: string; sqliteForeignKeysOff?: boolean };

export const MIGRATIONS: Migration[] = [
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
  {
    id: "0003_production_intelligence",
    // Phase IV: account recovery and MFA, explicit test classification on
    // every commercial record, private files, AI run ledger, service catalog,
    // actionable notifications, verified webhooks, project risk/scope.
    sql: `
ALTER TABLE users ADD COLUMN mfa_secret TEXT;
ALTER TABLE users ADD COLUMN mfa_enabled_at TEXT;
ALTER TABLE users ADD COLUMN mfa_recovery TEXT;
ALTER TABLE users ADD COLUMN password_changed_at TEXT;
ALTER TABLE sessions ADD COLUMN mfa_at TEXT;

CREATE TABLE IF NOT EXISTS password_resets (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  used_at TEXT,
  ip_hash TEXT
);
CREATE INDEX IF NOT EXISTS password_resets_user ON password_resets(user_id);

ALTER TABLE invitations ADD COLUMN token_hash TEXT;
ALTER TABLE invitations ADD COLUMN revoked_at TEXT;

ALTER TABLE inquiries ADD COLUMN is_test INTEGER NOT NULL DEFAULT 0;
ALTER TABLE proposals ADD COLUMN is_test INTEGER NOT NULL DEFAULT 0;
ALTER TABLE agreements ADD COLUMN is_test INTEGER NOT NULL DEFAULT 0;
ALTER TABLE projects ADD COLUMN is_test INTEGER NOT NULL DEFAULT 0;
ALTER TABLE invoices ADD COLUMN is_test INTEGER NOT NULL DEFAULT 0;
ALTER TABLE communications ADD COLUMN is_test INTEGER NOT NULL DEFAULT 0;
ALTER TABLE assignments ADD COLUMN is_test INTEGER NOT NULL DEFAULT 0;
ALTER TABLE events ADD COLUMN is_test INTEGER NOT NULL DEFAULT 0;
UPDATE proposals SET is_test = 1 WHERE company_id IN (SELECT id FROM companies WHERE is_test = 1);
UPDATE agreements SET is_test = 1 WHERE company_id IN (SELECT id FROM companies WHERE is_test = 1);
UPDATE projects SET is_test = 1 WHERE company_id IN (SELECT id FROM companies WHERE is_test = 1);
UPDATE invoices SET is_test = 1 WHERE company_id IN (SELECT id FROM companies WHERE is_test = 1);
UPDATE communications SET is_test = 1 WHERE company_id IN (SELECT id FROM companies WHERE is_test = 1);
UPDATE assignments SET is_test = 1 WHERE company_id IN (SELECT id FROM companies WHERE is_test = 1);
UPDATE inquiries SET is_test = 1 WHERE opportunity_id IN (SELECT id FROM opportunities WHERE is_test = 1);

ALTER TABLE communications ADD COLUMN delivery_state TEXT;
ALTER TABLE communications ADD COLUMN delivery_at TEXT;
ALTER TABLE communications ADD COLUMN template TEXT;

ALTER TABLE invoices ADD COLUMN provider_ref TEXT;
ALTER TABLE invoices ADD COLUMN payment_url TEXT;
ALTER TABLE invoices ADD COLUMN amount_paid_cents BIGINT NOT NULL DEFAULT 0;
ALTER TABLE invoices ADD COLUMN amount_refunded_cents BIGINT NOT NULL DEFAULT 0;
ALTER TABLE invoices ADD COLUMN kind TEXT NOT NULL DEFAULT 'one_time';
ALTER TABLE invoices ADD COLUMN payment_state TEXT;
ALTER TABLE companies ADD COLUMN billing_ref TEXT;

ALTER TABLE milestones ADD COLUMN workstream TEXT;
ALTER TABLE milestones ADD COLUMN depends_on TEXT;
ALTER TABLE milestones ADD COLUMN description TEXT;
ALTER TABLE tasks ADD COLUMN milestone_id TEXT;
ALTER TABLE tasks ADD COLUMN workstream TEXT;
ALTER TABLE deliverables ADD COLUMN review_state TEXT;
ALTER TABLE deliverables ADD COLUMN assignment_id TEXT;
ALTER TABLE assignments ADD COLUMN origin_event_id TEXT;
ALTER TABLE assignments ADD COLUMN assignee TEXT;
ALTER TABLE assignments ADD COLUMN error TEXT;
ALTER TABLE assignments ADD COLUMN completed_at TEXT;

CREATE TABLE IF NOT EXISTS project_risks (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  detail TEXT,
  severity TEXT NOT NULL CHECK (severity IN ('low','medium','high','critical')),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','mitigated','closed')),
  owner_id TEXT,
  mitigation TEXT,
  created_by TEXT,
  created_at TEXT NOT NULL,
  resolved_at TEXT
);
CREATE INDEX IF NOT EXISTS project_risks_project ON project_risks(project_id, status);

CREATE TABLE IF NOT EXISTS change_requests (
  id TEXT PRIMARY KEY,
  ref TEXT NOT NULL UNIQUE,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  detail TEXT,
  impact TEXT,
  amount_cents BIGINT,
  status TEXT NOT NULL DEFAULT 'proposed' CHECK (status IN ('proposed','approved','rejected','withdrawn')),
  requested_by TEXT,
  requested_side TEXT NOT NULL DEFAULT 'studio' CHECK (requested_side IN ('studio','client')),
  decided_by TEXT,
  decided_at TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS change_requests_project ON change_requests(project_id, status);

CREATE TABLE IF NOT EXISTS files (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  project_id TEXT REFERENCES projects(id) ON DELETE SET NULL,
  deliverable_id TEXT,
  onboarding_item_id TEXT,
  category TEXT NOT NULL,
  name TEXT NOT NULL,
  content_type TEXT NOT NULL,
  size_bytes BIGINT NOT NULL,
  sha256 TEXT NOT NULL,
  storage TEXT NOT NULL,
  storage_key TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('quarantined','available','rejected','deleted')),
  scan TEXT,
  visibility TEXT NOT NULL DEFAULT 'shared' CHECK (visibility IN ('shared','internal')),
  uploaded_by TEXT,
  uploaded_side TEXT NOT NULL CHECK (uploaded_side IN ('studio','client')),
  is_test INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  deleted_at TEXT,
  deleted_by TEXT
);
CREATE INDEX IF NOT EXISTS files_company ON files(company_id, created_at);
CREATE INDEX IF NOT EXISTS files_project ON files(project_id);

CREATE TABLE IF NOT EXISTS file_blobs (
  file_id TEXT PRIMARY KEY REFERENCES files(id) ON DELETE CASCADE,
  data TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS ai_runs (
  id TEXT PRIMARY KEY,
  task TEXT NOT NULL,
  prompt_version TEXT NOT NULL,
  provider TEXT NOT NULL,
  model TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('ok','invalid_output','failed','refused','budget_blocked','unavailable')),
  input_tokens INTEGER NOT NULL DEFAULT 0,
  output_tokens INTEGER NOT NULL DEFAULT 0,
  cost_micros BIGINT NOT NULL DEFAULT 0,
  latency_ms INTEGER,
  attempts INTEGER NOT NULL DEFAULT 1,
  input_digest TEXT,
  output TEXT,
  error TEXT,
  company_id TEXT,
  opportunity_id TEXT,
  project_id TEXT,
  subject_kind TEXT,
  subject_id TEXT,
  is_test INTEGER NOT NULL DEFAULT 0,
  created_by TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS ai_runs_created ON ai_runs(created_at);
CREATE INDEX IF NOT EXISTS ai_runs_opportunity ON ai_runs(opportunity_id);

CREATE TABLE IF NOT EXISTS briefs (
  id TEXT PRIMARY KEY,
  opportunity_id TEXT NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  version INTEGER NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('ai','rules','edited')),
  run_id TEXT,
  data TEXT NOT NULL,
  created_by TEXT,
  created_at TEXT NOT NULL,
  UNIQUE (opportunity_id, kind, version)
);

CREATE TABLE IF NOT EXISTS services (
  id TEXT PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  pillar TEXT NOT NULL CHECK (pillar IN ('build','automate','grow')),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  engagement_type TEXT NOT NULL,
  deliverables TEXT,
  discovery TEXT,
  dependencies TEXT,
  boundaries TEXT,
  pricing_method TEXT NOT NULL,
  cost_notes TEXT,
  template TEXT,
  approval TEXT,
  price_low_cents BIGINT,
  price_high_cents BIGINT,
  pricing_status TEXT NOT NULL DEFAULT 'unapproved' CHECK (pricing_status IN ('unapproved','approved')),
  approved_by TEXT,
  approved_at TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  position INTEGER NOT NULL DEFAULT 0,
  updated_by TEXT,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS commercial_policies (
  key TEXT PRIMARY KEY,
  config TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'unapproved' CHECK (status IN ('unapproved','approved')),
  approved_by TEXT,
  approved_at TEXT,
  updated_by TEXT,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS proposal_comments (
  id TEXT PRIMARY KEY,
  proposal_id TEXT NOT NULL REFERENCES proposals(id) ON DELETE CASCADE,
  version INTEGER NOT NULL,
  section TEXT,
  author_id TEXT,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL,
  resolved_at TEXT,
  resolved_by TEXT
);
CREATE INDEX IF NOT EXISTS proposal_comments_proposal ON proposal_comments(proposal_id, created_at);

ALTER TABLE notifications ADD COLUMN category TEXT NOT NULL DEFAULT 'info';
ALTER TABLE notifications ADD COLUMN priority INTEGER NOT NULL DEFAULT 0;
ALTER TABLE notifications ADD COLUMN dedupe_key TEXT;
ALTER TABLE notifications ADD COLUMN occurrences INTEGER NOT NULL DEFAULT 1;
ALTER TABLE notifications ADD COLUMN updated_at TEXT;
ALTER TABLE notifications ADD COLUMN entity_kind TEXT;
ALTER TABLE notifications ADD COLUMN entity_id TEXT;
ALTER TABLE notifications ADD COLUMN reason TEXT;
ALTER TABLE notifications ADD COLUMN action TEXT;
ALTER TABLE notifications ADD COLUMN responsible TEXT;
ALTER TABLE notifications ADD COLUMN resolved_at TEXT;
ALTER TABLE notifications ADD COLUMN is_test INTEGER NOT NULL DEFAULT 0;
CREATE INDEX IF NOT EXISTS notifications_dedupe ON notifications(user_id, dedupe_key);

CREATE TABLE IF NOT EXISTS notification_prefs (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('all','actionable','off')),
  updated_at TEXT NOT NULL,
  PRIMARY KEY (user_id, category)
);

CREATE TABLE IF NOT EXISTS webhook_events (
  id TEXT PRIMARY KEY,
  provider TEXT NOT NULL,
  external_id TEXT NOT NULL,
  type TEXT NOT NULL,
  received_at TEXT NOT NULL,
  signed_at TEXT,
  status TEXT NOT NULL CHECK (status IN ('processed','ignored','failed')),
  detail TEXT,
  UNIQUE (provider, external_id)
);

CREATE TABLE IF NOT EXISTS integration_checks (
  integration TEXT PRIMARY KEY,
  status TEXT NOT NULL,
  detail TEXT,
  checked_at TEXT NOT NULL,
  checked_by TEXT
);

CREATE TABLE IF NOT EXISTS saved_views (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  scope TEXT NOT NULL,
  name TEXT NOT NULL,
  query TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS saved_views_user ON saved_views(user_id, scope);

CREATE TABLE IF NOT EXISTS recent_records (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  record_id TEXT NOT NULL,
  label TEXT NOT NULL,
  href TEXT NOT NULL,
  viewed_at TEXT NOT NULL,
  PRIMARY KEY (user_id, kind, record_id)
);

CREATE INDEX IF NOT EXISTS opportunities_updated ON opportunities(updated_at);
CREATE INDEX IF NOT EXISTS proposals_status ON proposals(status);
CREATE INDEX IF NOT EXISTS agreements_status ON agreements(status);
CREATE INDEX IF NOT EXISTS projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS deliverables_status ON deliverables(status);
CREATE INDEX IF NOT EXISTS onboarding_project ON onboarding_items(project_id, position);
CREATE INDEX IF NOT EXISTS invoices_status ON invoices(status);
CREATE INDEX IF NOT EXISTS tasks_assignee ON tasks(assignee_id, status);
CREATE INDEX IF NOT EXISTS tasks_project ON tasks(project_id);
CREATE INDEX IF NOT EXISTS communications_created ON communications(created_at);
CREATE INDEX IF NOT EXISTS communications_ref ON communications(provider_ref);
CREATE INDEX IF NOT EXISTS assignments_project ON assignments(project_id);
CREATE INDEX IF NOT EXISTS events_type ON events(type, created_at);
CREATE INDEX IF NOT EXISTS authority_pending ON authority_requests(status);
`,
  },
  {
    id: "0004_list_indexes",
    // Indexes for the Phase IV list, filter and timeline queries (measured
    // with the 5,000-company performance dataset).
    sql: `
CREATE INDEX IF NOT EXISTS activities_entity ON activities(entity_kind, entity_id, at);
CREATE INDEX IF NOT EXISTS opportunities_owner ON opportunities(owner_id);
CREATE INDEX IF NOT EXISTS opportunities_engagement ON opportunities(engagement_type);
CREATE INDEX IF NOT EXISTS opportunities_source ON opportunities(source);
CREATE INDEX IF NOT EXISTS opportunities_stage_changed ON opportunities(stage_changed_at);
CREATE INDEX IF NOT EXISTS opportunities_contact ON opportunities(contact_id);
CREATE INDEX IF NOT EXISTS tasks_opportunity ON tasks(opportunity_id);
CREATE INDEX IF NOT EXISTS communications_opportunity ON communications(opportunity_id);
CREATE INDEX IF NOT EXISTS communications_to ON communications(to_address);
CREATE INDEX IF NOT EXISTS proposals_company ON proposals(company_id);
CREATE INDEX IF NOT EXISTS agreements_company ON agreements(company_id);
CREATE INDEX IF NOT EXISTS inquiries_opportunity ON inquiries(opportunity_id);
CREATE INDEX IF NOT EXISTS milestones_status ON milestones(project_id, status);
CREATE INDEX IF NOT EXISTS files_status ON files(status);
`,
  },
  {
    id: "0005_commercial_architecture",
    // Engagement classification bands, deliverability verification, staged
    // agent authority and a cost ledger. Nothing here is approved by default;
    // amounts exist only once a person enters them.
    sql: `
CREATE TABLE IF NOT EXISTS engagement_bands (
  key TEXT PRIMARY KEY,
  min_cents BIGINT,
  max_cents BIGINT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'unapproved' CHECK (status IN ('unapproved','approved')),
  approved_by TEXT,
  approved_at TEXT,
  updated_by TEXT,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS register_status (
  key TEXT PRIMARY KEY,
  deliverability TEXT NOT NULL CHECK (deliverability IN ('ready','conditional','arrangement','not_ready')),
  note TEXT,
  verified_by TEXT,
  verified_at TEXT,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS authority_grants (
  role TEXT PRIMARY KEY,
  level INTEGER NOT NULL DEFAULT 0 CHECK (level BETWEEN 0 AND 4),
  status TEXT NOT NULL DEFAULT 'specified' CHECK (status IN ('specified','verified','approved','active','suspended')),
  limits TEXT,
  verification TEXT,
  verified_by TEXT,
  verified_at TEXT,
  monitoring TEXT,
  approved_by TEXT,
  approved_at TEXT,
  suspended_reason TEXT,
  updated_by TEXT,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS commercial_costs (
  id TEXT PRIMARY KEY,
  incurred_on TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('acquisition','delivery','contractor','inference','infrastructure','software')),
  channel TEXT,
  company_id TEXT,
  project_id TEXT,
  amount_cents BIGINT NOT NULL CHECK (amount_cents >= 0),
  note TEXT,
  is_test INTEGER NOT NULL DEFAULT 0,
  created_by TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS commercial_costs_on ON commercial_costs(incurred_on);
CREATE TABLE IF NOT EXISTS commercial_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_by TEXT,
  updated_at TEXT NOT NULL
);
`,
  },
  {
    id: "0006_billing_schedules",
    // Phase X: milestone billing schedules and recurring billing plans drawn
    // from executed agreements, credit notes, and the signature provider's
    // own reference on an agreement. Amounts exist only once a person enters
    // them (in a proposal line or a plan); nothing here is priced.
    sql: `
CREATE TABLE IF NOT EXISTS billing_plans (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL REFERENCES companies(id),
  project_id TEXT REFERENCES projects(id),
  agreement_id TEXT UNIQUE REFERENCES agreements(id),
  label TEXT NOT NULL,
  amount_cents BIGINT NOT NULL CHECK (amount_cents > 0),
  currency TEXT NOT NULL,
  cadence TEXT NOT NULL CHECK (cadence IN ('monthly','quarterly','annual')),
  anchor_day INTEGER NOT NULL CHECK (anchor_day BETWEEN 1 AND 28),
  next_invoice_on TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','paused','cancelled')),
  revision INTEGER NOT NULL DEFAULT 1,
  is_test INTEGER NOT NULL DEFAULT 0,
  created_by TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  ended_at TEXT
);
CREATE INDEX IF NOT EXISTS billing_plans_company ON billing_plans(company_id, status);

CREATE TABLE IF NOT EXISTS billing_schedule_items (
  id TEXT PRIMARY KEY,
  agreement_id TEXT NOT NULL REFERENCES agreements(id),
  company_id TEXT NOT NULL REFERENCES companies(id),
  project_id TEXT REFERENCES projects(id),
  milestone_id TEXT REFERENCES milestones(id),
  position INTEGER NOT NULL,
  label TEXT NOT NULL,
  amount_cents BIGINT,
  currency TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled','invoiced','cancelled')),
  invoice_id TEXT,
  is_test INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (agreement_id, position)
);
CREATE INDEX IF NOT EXISTS billing_schedule_milestone ON billing_schedule_items(milestone_id);

CREATE TABLE IF NOT EXISTS credit_notes (
  id TEXT PRIMARY KEY,
  number TEXT NOT NULL UNIQUE,
  invoice_id TEXT NOT NULL REFERENCES invoices(id),
  company_id TEXT NOT NULL REFERENCES companies(id),
  amount_cents BIGINT NOT NULL CHECK (amount_cents > 0),
  currency TEXT NOT NULL,
  reason TEXT NOT NULL,
  provider TEXT NOT NULL DEFAULT 'manual',
  provider_ref TEXT,
  is_test INTEGER NOT NULL DEFAULT 0,
  created_by TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS credit_notes_invoice ON credit_notes(invoice_id);

ALTER TABLE invoices ADD COLUMN plan_id TEXT;
ALTER TABLE invoices ADD COLUMN period TEXT;
ALTER TABLE invoices ADD COLUMN schedule_item_id TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS invoices_plan_period ON invoices(plan_id, period) WHERE plan_id IS NOT NULL AND status <> 'void';
CREATE INDEX IF NOT EXISTS invoices_provider_ref ON invoices(provider_ref);

ALTER TABLE agreements ADD COLUMN provider_ref TEXT;
CREATE INDEX IF NOT EXISTS agreements_provider_ref ON agreements(provider_ref);
`,
  },
  {
    id: "0007_invoice_payment_methods",
    // Which payment pathways an issued invoice offers: bank_transfer, stripe
    // or both (payments/bank-transfer.ts). Set when the invoice is issued;
    // NULL on invoices issued before this, which keep their old behaviour.
    // The bank details themselves are configuration, never stored here.
    sql: `
ALTER TABLE invoices ADD COLUMN payment_methods TEXT;
`,
  },
  {
    id: "0008_proposal_delivery_cost",
    // The margin check on proposals (commercial/margin.ts): an optional
    // estimated delivery cost in whole cents, entered by a person, and a
    // founder's recorded margin exception. The exception holds the total and
    // cost it was recorded against; it stops counting when either changes.
    // The margin policy values live in commercial_settings, unset by default.
    sql: `
ALTER TABLE proposals ADD COLUMN delivery_cost_cents BIGINT;
ALTER TABLE proposals ADD COLUMN margin_exception_reason TEXT;
ALTER TABLE proposals ADD COLUMN margin_exception_by TEXT;
ALTER TABLE proposals ADD COLUMN margin_exception_at TEXT;
ALTER TABLE proposals ADD COLUMN margin_exception_total_cents BIGINT;
ALTER TABLE proposals ADD COLUMN margin_exception_cost_cents BIGINT;
`,
  },
  {
    id: "0009_founder_decisions",
    // The founder decisions register (commercial/decisions.ts). One row per
    // catalogue key holds the current status; founder_decision_events is the
    // append-only audit (no code path updates or deletes it). Desk imports are
    // events too: "pending:<status>" proposals, resolved by a later event
    // whose ref names them (one resolution per proposal, by unique index).
    // Recording a decision activates nothing.
    sql: `
CREATE TABLE IF NOT EXISTS founder_decisions (
  key TEXT PRIMARY KEY,
  status TEXT NOT NULL CHECK (status IN ('unrecorded','approved','approved_in_principle','changes_requested','deferred','rejected')),
  note TEXT,
  decided_by TEXT,
  decided_at TEXT,
  source TEXT NOT NULL CHECK (source IN ('workspace','desk_import')),
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS founder_decision_events (
  id TEXT PRIMARY KEY,
  key TEXT NOT NULL,
  from_status TEXT,
  to_status TEXT NOT NULL,
  note TEXT,
  actor TEXT,
  source TEXT NOT NULL CHECK (source IN ('workspace','desk_import')),
  ref TEXT,
  detail TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS founder_decision_events_key ON founder_decision_events(key, created_at);
CREATE UNIQUE INDEX IF NOT EXISTS founder_decision_events_ref ON founder_decision_events(ref) WHERE ref IS NOT NULL;
`,
  },
  {
    id: "0010_customer_identity",
    // Phase II commerce design §3.1, Labs doc 40 §1: a third kind of user,
    // `customer`, who signs up alone and owns a self-serve organisation of one.
    // users.kind's CHECK is widened: SQLite rebuilds the table (twelve-step
    // procedure, foreign keys off for this migration only, foreign_key_check
    // before commit); Postgres swaps the constraint. users has no explicit
    // indexes: its primary key and UNIQUE(email) are recreated with the table.
    // companies.origin keeps self-serve organisations out of CRM lists and
    // counts. email_tokens holds verification and email-change tokens as
    // SHA-256 hashes only, single use (consumed_at), one live token per user
    // and purpose (partial unique index).
    sqliteForeignKeysOff: true,
    sqlite: `
CREATE TABLE users_new (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('staff','client','customer')),
  staff_role TEXT CHECK (staff_role IS NULL OR staff_role IN ('founder','executive','operator','sales','engineer','designer')),
  password_hash TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','invited','disabled')),
  created_at TEXT NOT NULL,
  last_login_at TEXT,
  mfa_secret TEXT,
  mfa_enabled_at TEXT,
  mfa_recovery TEXT,
  password_changed_at TEXT,
  email_verified_at TEXT,
  signup_source TEXT,
  signup_detail TEXT
);
INSERT INTO users_new (id, email, name, kind, staff_role, password_hash, status, created_at, last_login_at, mfa_secret, mfa_enabled_at, mfa_recovery, password_changed_at)
  SELECT id, email, name, kind, staff_role, password_hash, status, created_at, last_login_at, mfa_secret, mfa_enabled_at, mfa_recovery, password_changed_at FROM users;
DROP TABLE users;
ALTER TABLE users_new RENAME TO users;

ALTER TABLE companies ADD COLUMN origin TEXT NOT NULL DEFAULT 'crm' CHECK (origin IN ('crm','self_serve'));

CREATE TABLE IF NOT EXISTS email_tokens (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  purpose TEXT NOT NULL CHECK (purpose IN ('verify_email','change_email')),
  token_hash TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  consumed_at TEXT,
  ip_hash TEXT
);
CREATE INDEX IF NOT EXISTS email_tokens_user ON email_tokens(user_id, purpose);
CREATE UNIQUE INDEX IF NOT EXISTS email_tokens_live ON email_tokens(user_id, purpose) WHERE consumed_at IS NULL;
`,
    postgres: `
DO $$
DECLARE r record;
BEGIN
  -- The constraint is users_kind_check when created by 0001; drop whatever
  -- CHECK constrains kind, whatever its name, so the wider one is the only one.
  FOR r IN SELECT conname FROM pg_constraint WHERE conrelid = 'users'::regclass AND contype = 'c' AND pg_get_constraintdef(oid) ~ '\\mkind\\M' LOOP
    EXECUTE format('ALTER TABLE users DROP CONSTRAINT %I', r.conname);
  END LOOP;
END $$;
ALTER TABLE users ADD CONSTRAINT users_kind_check CHECK (kind IN ('staff','client','customer'));
ALTER TABLE users ADD COLUMN email_verified_at TEXT;
ALTER TABLE users ADD COLUMN signup_source TEXT;
ALTER TABLE users ADD COLUMN signup_detail TEXT;

ALTER TABLE companies ADD COLUMN origin TEXT NOT NULL DEFAULT 'crm' CHECK (origin IN ('crm','self_serve'));

CREATE TABLE IF NOT EXISTS email_tokens (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  purpose TEXT NOT NULL CHECK (purpose IN ('verify_email','change_email')),
  token_hash TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  consumed_at TEXT,
  ip_hash TEXT
);
CREATE INDEX IF NOT EXISTS email_tokens_user ON email_tokens(user_id, purpose);
CREATE UNIQUE INDEX IF NOT EXISTS email_tokens_live ON email_tokens(user_id, purpose) WHERE consumed_at IS NULL;
`,
  },
  {
    id: "0011_consent_and_suppression",
    // Phase II commerce design §3.7, Labs doc 40 §1: one consent ledger for
    // every brand (purpose 'marketing', scope = brand), double opt-in
    // (confirmed_at), the wording's version and hash, method, source and
    // evidence (hashes only); and one suppression list. Hard bounces and
    // complaints suppress 'all'; an unsubscribe suppresses its own scope.
    // Marketing sending stays off behind three locks (src/server/consent.ts).
    sql: `
CREATE TABLE IF NOT EXISTS consents (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  contact_id TEXT REFERENCES contacts(id) ON DELETE SET NULL,
  purpose TEXT NOT NULL CHECK (purpose IN ('marketing')),
  scope TEXT NOT NULL CHECK (scope IN ('labs','studio','intelligence','marketplace','academy','consulting')),
  status TEXT NOT NULL CHECK (status IN ('pending','granted','withdrawn')),
  wording_version TEXT NOT NULL,
  wording_hash TEXT NOT NULL,
  method TEXT NOT NULL CHECK (method IN ('form','account','staff')),
  source TEXT,
  evidence TEXT,
  requested_at TEXT NOT NULL,
  confirmed_at TEXT,
  withdrawn_at TEXT,
  withdrawn_via TEXT
);
CREATE INDEX IF NOT EXISTS consents_email ON consents(email, purpose, scope);
CREATE INDEX IF NOT EXISTS consents_user ON consents(user_id);

CREATE TABLE IF NOT EXISTS suppressions (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  scope TEXT NOT NULL CHECK (scope IN ('all','labs','studio','intelligence','marketplace','academy','consulting')),
  reason TEXT NOT NULL CHECK (reason IN ('unsubscribe','hard_bounce','complaint','manual')),
  source TEXT,
  created_at TEXT NOT NULL,
  UNIQUE (email, scope)
);
`,
  },
];
