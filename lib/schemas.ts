import { z } from 'zod';

export const taskSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(80, 'Title is too long'),
  note: z.string().trim().min(1, 'Note cannot be empty').max(200, 'Note is too long').optional(),
});

export type Task = { id: number; title: string; note?: string; done: boolean };
