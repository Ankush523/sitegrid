import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ForemanProfile, UserProfile, WorkerProfile } from '../domain/types';

const WORKER_KEY = 'sitegrid.auth.worker';
const FOREMAN_KEY = 'sitegrid.auth.foreman';
const ROLE_KEY = 'sitegrid.auth.role';

export const DEMO_FOREMAN_PIN = '482910';

export async function loadStoredRole(): Promise<'worker' | 'foreman' | null> {
  const role = await AsyncStorage.getItem(ROLE_KEY);
  if (role === 'worker' || role === 'foreman') return role;
  return null;
}

export async function saveRole(role: 'worker' | 'foreman'): Promise<void> {
  await AsyncStorage.setItem(ROLE_KEY, role);
}

export async function clearAuth(): Promise<void> {
  await Promise.all([
    AsyncStorage.removeItem(WORKER_KEY),
    AsyncStorage.removeItem(FOREMAN_KEY),
    AsyncStorage.removeItem(ROLE_KEY),
  ]);
}

export async function loadWorkerProfile(): Promise<WorkerProfile | null> {
  const raw = await AsyncStorage.getItem(WORKER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as WorkerProfile;
  } catch {
    return null;
  }
}

export async function saveWorkerProfile(profile: WorkerProfile): Promise<void> {
  await AsyncStorage.setItem(WORKER_KEY, JSON.stringify(profile));
}

export async function loadForemanProfile(): Promise<ForemanProfile | null> {
  const raw = await AsyncStorage.getItem(FOREMAN_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as ForemanProfile;
  } catch {
    return null;
  }
}

export async function saveForemanProfile(profile: ForemanProfile): Promise<void> {
  await AsyncStorage.setItem(FOREMAN_KEY, JSON.stringify(profile));
}

export function makeWorkerId(): string {
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `off1worker${suffix}`;
}