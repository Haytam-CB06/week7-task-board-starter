'use client';

import { useEffect, useRef } from 'react';
import { useFormState } from 'react-dom';
import { createTask, type FormState } from '@/app/tasks/actions';
import { SubmitButton } from './SubmitButton';

const initialState: FormState = { ok: false, errors: {} };

export function NewTaskForm() {
  const form = useRef<HTMLFormElement>(null);
  const [state, formAction] = useFormState(createTask, initialState);

  useEffect(() => {
    if (state.ok) form.current?.reset();
  }, [state]);

  return (
    <form ref={form} action={formAction}>
      <label htmlFor="title">Task title</label>
      <input id="title" name="title" aria-describedby="title-error" />
      <p id="title-error" role="status" aria-live="polite" className="error">
        {state.errors.title?.[0]}
      </p>
      <label htmlFor="note">Note (optional)</label>
      <input id="note" name="note" aria-describedby="note-error" />
      <p id="note-error" role="status" aria-live="polite" className="error">
        {state.errors.note?.[0]}
      </p>
      <SubmitButton />
    </form>
  );
}
