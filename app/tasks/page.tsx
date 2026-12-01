import { store } from '@/lib/store';
import { TaskCard } from '@/components/TaskCard';
import { NewTaskForm } from '@/components/NewTaskForm';

export const dynamic = 'force-dynamic';

export default async function TasksPage() {
  const tasks = await store.all();
  return (
    <>
      <NewTaskForm />
      {tasks.length === 0 ? (
        <p>No tasks yet. Add your first one.</p>
      ) : (
        <ul>{tasks.map((t) => <TaskCard key={t.id} task={t} />)}</ul>
      )}
    </>
  );
}
