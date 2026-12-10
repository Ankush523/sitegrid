export type PanicPayload = {
  t: 'panic';
  at: number;
  from: string;
  note: string;
};

export type PanicAlert = PanicPayload & { id: string; peerId: string };

export function isPanicPayload(data: unknown): data is PanicPayload {
  if (!data || typeof data !== 'object') return false;
  const p = data as Record<string, unknown>;
  return p.t === 'panic' && typeof p.at === 'number' && typeof p.from === 'string';
}