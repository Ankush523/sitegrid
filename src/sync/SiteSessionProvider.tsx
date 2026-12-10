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
import { DEMO_TASKS } from '../domain/demoSeed';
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
  setWorkerPing: (floor: string, zone: string) => Promise<void>;
  updateTask: (taskId: string, record: TaskRecord) => Promise<void>;
  upsertTask: (taskId: string, status: TaskStatus, assignee: string) => Promise<void>;
  seedDemoTasks: () => Promise<void>;
  appendHandover: (text: string) => Promise<void>;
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
  onSignOut,
  children,
}: {
  profile: UserProfile;
  mesh: SiteMesh;
  dataTick: number;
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

  const setWorkerPing = useCallback(
    async (floor: string, zone: string) => {
      if (profile.role !== 'worker' || !repoRef.current) return;
      await repoRef.current.setWorker(profile.workerId, {
        floor,
        zone,
        lastPing: Date.now(),
      });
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

  const updateTool = useCallback(
    async (tag: string, record: ToolRecord) => {
      if (!repoRef.current) return;
      await repoRef.current.setTool(tag, record);
      scheduleFlush();
      await refresh();
    },
    [refresh, scheduleFlush],
  );

  const sendPanic = useCallback(
    async (note: string) => {
      const payload = { t: 'panic', at: Date.now(), from: profile.displayName, note };
      if (profile.role === 'worker' && mesh.hostId) {
        await mesh.send(mesh.hostId, payload);
      } else {
        await mesh.broadcast(payload);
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
      setWorkerPing,
      updateTask,
      upsertTask,
      seedDemoTasks,
      appendHandover,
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
      setWorkerPing,
      updateTask,
      upsertTask,
      seedDemoTasks,
      appendHandover,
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