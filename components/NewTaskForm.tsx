'use client';

import { useFormState } from 'react-dom';
import { createTask, type FormState } from '@/app/tasks/actions';

const initialState: FormState = { ok: false, errors: {} };

export function NewTaskForm() {
  const [state, formAction] = useFormState(createTask, initialState);

  return (
    <form action={formAction}>
      <label htmlFor="title">Task title</label>
      <input id="title" name="title" />
      <p className="error">{state.errors.title?.[0]}</p>
      <label htmlFor="note">Note (optional)</label>
      <input id="note" name="note" />
      <p className="error">{state.errors.note?.[0]}</p>
      <button>Add task</button>
    </form>
  );
}
