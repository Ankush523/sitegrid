import type { DataValue } from '../mesh/sdk';
import type {
  HandoverEntry,
  HazardRecord,
  SiteDocument,
  TaskRecord,
  ToolRecord,
  WorkerRecord,
} from './types';
import { emptySiteDocument } from './types';

export function jsonText(value: unknown): DataValue {
  return { kind: 'text', value: JSON.stringify(value) };
}

export function parseJsonText<T>(raw: DataValue | null | undefined, fallback: T): T {
  if (!raw || raw.kind !== 'text') return fallback;
  try {
    return JSON.parse(raw.value) as T;
  } catch {
    return fallback;
  }
}

function parseMap<T>(node: unknown, fallback: T): Record<string, T> {
  if (!node || typeof node !== 'object') return {};
  const obj = node as Record<string, unknown>;
  const bucket =
    (obj.entries as Record<string, DataValue> | undefined) ??
    (obj.data as Record<string, DataValue> | undefined) ??
    (obj.map as Record<string, DataValue> | undefined);
  if (bucket && typeof bucket === 'object') {
    const out: Record<string, T> = {};
    for (const [key, val] of Object.entries(bucket)) {
      out[key] = parseJsonText<T>(val as DataValue, fallback);
    }
    return out;
  }
  const direct: Record<string, T> = {};
  for (const [key, val] of Object.entries(obj)) {
    if (key === 'kind' || key === 'type') continue;
    if (val && typeof val === 'object' && 'kind' in (val as object)) {
      direct[key] = parseJsonText<T>(val as DataValue, fallback);
    }
  }
  return direct;
}

function parseList<T>(node: unknown, fallback: T): T[] {
  if (!node || typeof node !== 'object') return [];
  const obj = node as Record<string, unknown>;
  const items =
    (obj.items as DataValue[] | undefined) ??
    (obj.list as DataValue[] | undefined) ??
    (obj.data as DataValue[] | undefined);
  if (Array.isArray(items)) {
    return items.map(item => parseJsonText<T>(item, fallback));
  }
  return [];
}

/** Tolerant parser for `docJson('site')` across SDK layout variants. */
export function parseSiteDocument(raw: unknown): SiteDocument {
  if (!raw || typeof raw !== 'object') return emptySiteDocument();
  const root = raw as Record<string, unknown>;
  const collections = (root.collections as Record<string, unknown> | undefined) ?? root;

  const workerFallback: WorkerRecord = { floor: '', zone: '', lastPing: 0 };
  const taskFallback: TaskRecord = { status: 'pending', assignee: '' };
  const toolFallback: ToolRecord = { holder: null, checkedOutAt: null };
  const hazardFallback: HazardRecord = { lastEntryEvent: null };
  const handoverFallback: HandoverEntry = { at: 0, author: '', text: '' };

  return {
    workers: parseMap<WorkerRecord>(collections.workers, workerFallback),
    tasks: parseMap<TaskRecord>(collections.tasks, taskFallback),
    handover: parseList<HandoverEntry>(collections.handover, handoverFallback),
    tools: parseMap<ToolRecord>(collections.tools, toolFallback),
    hazards: parseMap<HazardRecord>(collections.hazards, hazardFallback),
  };
}