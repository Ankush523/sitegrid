import type { TaskRecord } from './types';

export type DemoTask = { id: string; title: string; record: TaskRecord };

export const DEMO_TASKS: DemoTask[] = [
  { id: 'pour-b1', title: 'Pour concrete — basement slab', record: { status: 'in_progress', assignee: '' } },
  { id: 'rebar-b1', title: 'Set rebar — grid B1', record: { status: 'pending', assignee: '' } },
  { id: 'inspect-elec', title: 'Rough-in electrical inspection', record: { status: 'pending', assignee: '' } },
  { id: 'hoarding', title: 'Secure perimeter hoarding', record: { status: 'done', assignee: '' } },
];