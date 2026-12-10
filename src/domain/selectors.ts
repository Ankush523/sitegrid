import type { SiteDocument, WorkerRecord } from './types';

const zoneOrder = (zone: string): number => {
  const match = zone.match(/(\d+)/);
  return match ? Number(match[1]) : zone.charCodeAt(0) || 0;
};

function zoneDistance(a: string, b: string): number {
  if (!a || !b) return 999;
  if (a === b) return 0;
  const na = zoneOrder(a);
  const nb = zoneOrder(b);
  if (!Number.isNaN(na) && !Number.isNaN(nb)) return Math.abs(na - nb);
  return a[0] === b[0] ? 1 : 2;
}

export function tasksForWorker(doc: SiteDocument, workerId: string) {
  return Object.entries(doc.tasks).filter(([, t]) => t.assignee === workerId);
}

export function toolsHeldBy(doc: SiteDocument, workerId: string) {
  return Object.entries(doc.tools).filter(([, t]) => t.holder === workerId);
}

export function workersOnFloor(doc: SiteDocument, floor: string) {
  return Object.entries(doc.workers).filter(([, w]) => w.floor === floor);
}

/** Five nearest coworkers on the same floor (excludes self). */
export function nearestWorkers(
  doc: SiteDocument,
  selfId: string,
  floor: string,
  zone: string,
  limit = 5,
): Array<{ id: string; record: WorkerRecord; distance: number }> {
  return Object.entries(doc.workers)
    .filter(([id, w]) => id !== selfId && w.floor === floor)
    .map(([id, record]) => ({
      id,
      record,
      distance: zoneDistance(zone, record.zone),
    }))
    .sort((a, b) => a.distance - b.distance || b.record.lastPing - a.record.lastPing)
    .slice(0, limit);
}

export function hazardsForFloor(doc: SiteDocument, floor: string) {
  const f = floor.trim();
  return Object.entries(doc.hazards).filter(([zoneId]) => zoneId.startsWith(`${f}-`) || zoneId.includes(f));
}

export function meshStatusLabel(connected: boolean, peerCount: number): string {
  if (!connected) return 'Offline — not in mesh';
  if (peerCount === 0) return 'Mesh — waiting for peers';
  return `Mesh — ${peerCount} peer${peerCount === 1 ? '' : 's'}`;
}