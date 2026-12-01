import type { Task } from './schemas';

// In-memory store. It lives on globalThis so it survives hot reloads, but not a server restart.
const g = globalThis as unknown as { __tasks?: Task[]; __nextId?: number };
g.__tasks ??= [
  { id: 1, title: 'Read Chapter 7', note: 'Boundaries, the smoke test, the five-step method', done: false },
  { id: 2, title: 'Run the smoke test', done: true },
  { id: 3, title: 'Fix a bug', done: false },
];
g.__nextId ??= 4;

export const store = {
  all: async (): Promise<Task[]> => [...g.__tasks!],
  get: async (id: number): Promise<Task | undefined> => g.__tasks!.find((t) => t.id === id),
  add: async (data: { title: string; note?: string }): Promise<Task> => {
    const task: Task = { id: g.__nextId!++, done: false, ...data };
    g.__tasks!.push(task);
    return task;
  },
};
