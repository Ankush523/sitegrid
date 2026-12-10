import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AppState } from 'react-native';
import { meshStatusLabel } from '../domain/selectors';
import { HAZARD_ZONES } from '../domain/siteLayout';
import { DEMO_TASKS } from '../domain/demoSeed';
import { DEMO_TOOL_TAGS } from '../domain/demoTools';
import type {
  HandoverEntry,
  SiteDocument,
  TaskRecord,
  TaskStatus,
  ToolRecord,
  UserProfile,
} from '../domain/types';
import { emptySiteDocument } from '../domain/types';
import { SITE_DOCUMENT_ID, DataStore } from '../mesh';
import { useNearbyRoom } from '../mesh/useNearbyRoom';
import type { PanicAlert } from '../domain/panic';
import { SiteRepository } from './siteRepository';

export type SiteMesh = ReturnType<typeof useNearbyRoom>;

type SiteSessionContextValue = {
  profile: UserProfile;
  document: SiteDocument;
  mesh: SiteMesh;
  meshLabel: string;
  spaceId: string | null;
  ready: boolean;
  error: string;
  panics: PanicAlert[];
  dismissPanic: (id: string) => void;
  setWorkerPing: (floor: string, zone: string) => Promise<void>;
  updateTask: (taskId: string, record: TaskRecord) => Promise<void>;
  upsertTask: (taskId: string, status: TaskStatus, assignee: string) => Promise<void>;
  seedDemoTasks: () => Promise<void>;
  seedDemoTools: () => Promise<void>;
  checkoutTool: (tag: string) => Promise<void>;
  checkinTool: (tag: string) => Promise<void>;
  registerTool: (tag: string) => Promise<void>;
  appendHandover: (text: string) => Promise<void>;
  recordZoneEntry: (zoneId: string) => Promise<void>;
  seedDemoHazards: () => Promise<void>;
  updateTool: (tag: string, record: ToolRecord) => Promise<void>;
  sendPanic: (note: string) => Promise<void>;
  signOut: () => void;
};

const SiteSessionContext = createContext<SiteSessionContextValue | null>(null);

const FLUSH_MS = 500;

export function SiteSessionProvider({
  profile,
  mesh,
  dataTick,
  panics,
  dismissPanic,
  onSignOut,
  children,
}: {
  profile: UserProfile;
  mesh: SiteMesh;
  dataTick: number;
  panics: PanicAlert[];
  dismissPanic: (id: string) => void;
  onSignOut: () => void;
  children: ReactNode;
}) {
  const [document, setDocument] = useState<SiteDocument>(emptySiteDocument);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const storeRef = useRef(new DataStore());
  const repoRef = useRef<SiteRepository | null>(null);
  const flushTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bootedSpace = useRef<string | null>(null);
  const spaceId = mesh.groupId;
  const connected = mesh.status === 'connected' || mesh.status === 'hosting';

  const scheduleFlush = useCallback(() => {
    if (!repoRef.current) return;
    if (flushTimer.current) clearTimeout(flushTimer.current);
    flushTimer.current = setTimeout(() => {
      void repoRef.current?.flush().catch(() => {});
    }, FLUSH_MS);
  }, []);

  const refresh = useCallback(async () => {
    const repo = repoRef.current;
    if (!repo) return;
    try {
      const next = await repo.load();
      setDocument(next);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, []);

  useEffect(() => {
    if (ready) void refresh();
  }, [dataTick, ready, refresh]);

  useEffect(() => {
    if (!spaceId || !connected) {
      setReady(false);
      return;
    }
    if (bootedSpace.current === spaceId) return;
    bootedSpace.current = spaceId;
    const repo = new SiteRepository(storeRef.current, spaceId);
    repoRef.current = repo;
    void (async () => {
      try {
        await repo.ensureDocument();
        await refresh();
        setReady(true);
        setError('');
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      }
    })();
  }, [spaceId, connected, refresh]);

  useEffect(() => {
    if (profile.role !== 'worker' || !ready || !repoRef.current) return;
    const workerId = profile.workerId;
    const tick = () => {
      void repoRef.current
        ?.setWorker(workerId, {
          floor: profile.floor,
          zone: profile.zone,
          lastPing: Date.now(),
        })
        .then(() => scheduleFlush())
        .catch(() => {});
    };
    tick();
    const id = setInterval(tick, 12_000);
    return () => clearInterval(id);
  }, [profile, ready, scheduleFlush]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', state => {
      if (state === 'active') void refresh();
    });
    return () => sub.remove();
  }, [refresh]);

  const recordZoneEntry = useCallback(
    async (zoneId: string) => {
      if (!repoRef.current) return;
      const worker =
        profile.role === 'worker' ? profile.workerId : profile.displayName;
      await repoRef.current.setHazard(zoneId, {
        lastEntryEvent: { at: Date.now(), worker },
      });
      scheduleFlush();
      await refresh();
    },
    [profile, refresh, scheduleFlush],
  );

  const seedDemoHazards = useCallback(async () => {
    if (!repoRef.current) return;
    for (const zone of HAZARD_ZONES) {
      await repoRef.current.setHazard(zone.id, { lastEntryEvent: null });
    }
    scheduleFlush();
    await refresh();
  }, [refresh, scheduleFlush]);

  const setWorkerPing = useCallback(
    async (floor: string, zone: string) => {
      if (profile.role !== 'worker' || !repoRef.current) return;
      await repoRef.current.setWorker(profile.workerId, {
        floor,
        zone,
        lastPing: Date.now(),
      });
      const marked = HAZARD_ZONES.find(z => z.floor === floor && z.zone === zone);
      if (marked) {
        await repoRef.current.setHazard(marked.id, {
          lastEntryEvent: { at: Date.now(), worker: profile.workerId },
        });
      }
      scheduleFlush();
      await refresh();
    },
    [profile, refresh, scheduleFlush],
  );

  const updateTask = useCallback(
    async (taskId: string, record: TaskRecord) => {
      if (!repoRef.current) return;
      await repoRef.current.setTask(taskId, record);
      scheduleFlush();
      await refresh();
    },
    [refresh, scheduleFlush],
  );

  const upsertTask = useCallback(
    async (taskId: string, status: TaskStatus, assignee: string) => {
      await updateTask(taskId, { status, assignee });
    },
    [updateTask],
  );

  const seedDemoTasks = useCallback(async () => {
    if (!repoRef.current) return;
    for (const task of DEMO_TASKS) {
      await repoRef.current.setTask(task.id, task.record);
    }
    scheduleFlush();
    await refresh();
  }, [refresh, scheduleFlush]);

  const seedDemoTools = useCallback(async () => {
    if (!repoRef.current) return;
    for (const tool of DEMO_TOOL_TAGS) {
      await repoRef.current.setTool(tool.tag, tool.record);
    }
    scheduleFlush();
    await refresh();
  }, [refresh, scheduleFlush]);

  const updateTool = useCallback(
    async (tag: string, record: ToolRecord) => {
      if (!repoRef.current) return;
      await repoRef.current.setTool(tag, record);
      scheduleFlush();
      await refresh();
    },
    [refresh, scheduleFlush],
  );

  const checkoutTool = useCallback(
    async (tag: string) => {
      if (profile.role !== 'worker' || !repoRef.current) return;
      await updateTool(tag, { holder: profile.workerId, checkedOutAt: Date.now() });
    },
    [profile, updateTool],
  );

  const checkinTool = useCallback(
    async (tag: string) => {
      if (!repoRef.current) return;
      const existing = document.tools[tag];
      if (profile.role === 'worker' && existing?.holder !== profile.workerId) return;
      await updateTool(tag, { holder: null, checkedOutAt: null });
    },
    [document.tools, profile, updateTool],
  );

  const registerTool = useCallback(
    async (tag: string) => {
      const id = tag.trim();
      if (!id) return;
      await updateTool(id, { holder: null, checkedOutAt: null });
    },
    [updateTool],
  );

  const appendHandover = useCallback(
    async (text: string) => {
      if (!repoRef.current) return;
      const entry: HandoverEntry = {
        at: Date.now(),
        author: profile.displayName,
        text: text.trim(),
      };
      if (!entry.text) return;
      await repoRef.current.appendHandover(entry);
      scheduleFlush();
      await refresh();
    },
    [profile.displayName, refresh, scheduleFlush],
  );

  const sendPanic = useCallback(
    async (note: string) => {
      const payload = {
        t: 'panic' as const,
        at: Date.now(),
        from: profile.displayName,
        note: note.trim() || 'Emergency',
      };
      if (profile.role === 'worker' && mesh.hostId) {
        await mesh.sendCritical(mesh.hostId, payload);
      } else {
        await mesh.broadcastCritical(payload);
      }
    },
    [mesh, profile.displayName, profile.role],
  );

  const meshLabel = meshStatusLabel(connected, mesh.peers.length);

  const signOut = useCallback(() => {
    void mesh.leave();
    onSignOut();
  }, [mesh, onSignOut]);

  const value = useMemo(
    () => ({
      profile,
      document,
      mesh,
      meshLabel,
      spaceId,
      ready,
      error,
      panics,
      dismissPanic,
      setWorkerPing,
      updateTask,
      upsertTask,
      seedDemoTasks,
      seedDemoTools,
      checkoutTool,
      checkinTool,
      registerTool,
      appendHandover,
      recordZoneEntry,
      seedDemoHazards,
      updateTool,
      sendPanic,
      signOut,
    }),
    [
      profile,
      document,
      mesh,
      meshLabel,
      spaceId,
      ready,
      error,
      panics,
      dismissPanic,
      setWorkerPing,
      updateTask,
      upsertTask,
      seedDemoTasks,
      seedDemoTools,
      checkoutTool,
      checkinTool,
      registerTool,
      appendHandover,
      recordZoneEntry,
      seedDemoHazards,
      updateTool,
      sendPanic,
      signOut,
    ],
  );

  return <SiteSessionContext.Provider value={value}>{children}</SiteSessionContext.Provider>;
}

export function useSiteSession(): SiteSessionContextValue {
  const ctx = useContext(SiteSessionContext);
  if (!ctx) throw new Error('useSiteSession must be used inside SiteSessionProvider');
  return ctx;
}