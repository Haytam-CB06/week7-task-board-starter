'use server';

import { revalidatePath } from 'next/cache';
import { taskSchema } from '@/lib/schemas';
import { store } from '@/lib/store';

export type FormState = { ok: boolean; errors: { title?: string[]; note?: string[] } };

export async function createTask(_prev: FormState, formData: FormData): Promise<FormState> {
  const note = formData.get('note') ?? undefined;
  const parsed = taskSchema.safeParse({
    title: formData.get('title'),
    note: typeof note === 'string' ? note.trim() || undefined : note,
  });
  if (!parsed.success) return { ok: false, errors: parsed.error.flatten().fieldErrors };
  await store.add(parsed.data);
  revalidatePath('/tasks');
  return { ok: true, errors: {} };
}
