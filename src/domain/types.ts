export type TaskStatus = 'pending' | 'in_progress' | 'done';

export type WorkerRecord = {
  floor: string;
  zone: string;
  lastPing: number;
};

export type TaskRecord = {
  status: TaskStatus;
  assignee: string;
};

export type HandoverEntry = {
  at: number;
  author: string;
  text: string;
};

export type ToolRecord = {
  holder: string | null;
  checkedOutAt: number | null;
};

export type HazardEntryEvent = {
  at: number;
  worker: string;
};

export type HazardRecord = {
  lastEntryEvent: HazardEntryEvent | null;
};

export type SiteDocument = {
  workers: Record<string, WorkerRecord>;
  tasks: Record<string, TaskRecord>;
  handover: HandoverEntry[];
  tools: Record<string, ToolRecord>;
  hazards: Record<string, HazardRecord>;
};

export const emptySiteDocument = (): SiteDocument => ({
  workers: {},
  tasks: {},
  handover: [],
  tools: {},
  hazards: {},
});

export type UserRole = 'worker' | 'foreman';

export type WorkerProfile = {
  role: 'worker';
  displayName: string;
  workerId: string;
  floor: string;
  zone: string;
};

export type ForemanProfile = {
  role: 'foreman';
  displayName: string;
  sitePin: string;
};

export type UserProfile = WorkerProfile | ForemanProfile;