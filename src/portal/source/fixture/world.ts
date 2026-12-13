import type {
  ActivityEvent,
  AnalyticsReport,
  Approval,
  Billing,
  Campaign,
  Client,
  ClientTask,
  ClientUser,
  ContentItem,
  DateRange,
  CreativeAsset,
  Deliverable,
  Experiment,
  Insight,
  Integration,
  MessageThread,
  MetricKey,
  Notification,
  NotificationPrefs,
  OnboardingStep,
  Opportunity,
  Workstream,
} from "../../model";
import type { CampaignFigures, CampaignShare, ChannelSpec, Day } from "./metrics";

/** Figures derived from the daily results for the default window (the last 30 complete days). */
export interface Figures {
  range: DateRange;
  /** The account report for that window: what Overview and Analytics show. */
  report: AnalyticsReport;
  /** Each campaign's figures for that window (whole flight once finished). */
  campaigns: Record<string, CampaignFigures>;
}

/** Everything the fixture source knows about one client. */
export interface World {
  client: Client;
  users: ClientUser[];
  sessionUserId: string;
  /** null = no analytics connected yet. */
  specs: ChannelSpec[] | null;
  days: Day[];
  paidChannels: string[];
  /** Each campaign's slice of the channel results; campaigns not listed report no results. */
  campaignShares: Record<string, CampaignShare>;
  targets: Partial<Record<MetricKey, number>>;
  workstreams: Workstream[];
  tasks: ClientTask[];
  campaigns: Campaign[];
  content: ContentItem[];
  creative: CreativeAsset[];
  approvals: Approval[];
  threads: MessageThread[];
  deliverables: Deliverable[];
  opportunities: Opportunity[];
  experiments: Experiment[];
  insights: Insight[];
  activity: ActivityEvent[];
  notifications: Notification[];
  billing: Billing | null;
  integrations: Integration[];
  onboarding: OnboardingStep[];
  prefs: NotificationPrefs;
  /** Rewrites copy that quotes derived figures, so it always matches them. */
  narrate?: (f: Figures) => void;
}
