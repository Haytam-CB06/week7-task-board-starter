import Link from 'next/link';
import { notFound } from 'next/navigation';
import { store } from '@/lib/store';

export default async function TaskPage({ params }: { params: { id: string } }) {
  if (!/^[1-9]\d*$/.test(params.id)) notFound();
  const task = await store.get(Number(params.id));
  if (!task) notFound();
  return (
    <section>
      <h2>{task.title}</h2>
      {task.note && <p>{task.note}</p>}
      <p>{task.done ? 'Done' : 'Not done yet'}</p>
      <Link href="/tasks">Back to tasks</Link>
    </section>
  );
}
