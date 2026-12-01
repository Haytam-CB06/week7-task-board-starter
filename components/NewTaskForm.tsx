'use client';

import { useState } from 'react';

export function NewTaskForm() {
  const [title, setTitle] = useState('');
  const [added, setAdded] = useState<string[]>([]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title) return;
    setAdded([...added, title]);
    setTitle('');
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="title">Task title</label>
      <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} />
      <label htmlFor="note">Note (optional)</label>
      <input id="note" name="note" />
      <button>Add task</button>
      <ul>{added.map((t, i) => <li key={i}>{t}</li>)}</ul>
    </form>
  );
}
