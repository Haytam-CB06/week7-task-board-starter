'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { Task } from '@/lib/schemas';

export function TaskCard({ task }: { task: Task }) {
  const [open, setOpen] = useState(false);
  return (
    <li className="card">
      <Link href={`/tasks/${task.id}`}>{task.title}</Link>
      {task.done ? ' (done)' : ''}
      {task.note && (
        <>
          {' '}
          <button onClick={() => setOpen(!open)}>{open ? 'Hide note' : 'Show note'}</button>
          {open && <p>{task.note}</p>}
        </>
      )}
    </li>
  );
}
