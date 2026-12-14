import { useState, type FormEvent } from 'react';
import { Button } from '@tverderesi/shared-ds/button';
import { useTranslation } from 'react-i18next';
import { StatusBadge } from '../../../design_system/StatusBadge';
import { useWorkspace } from '../store';

export function ProjectTasks() {
  const { t } = useTranslation();
  const { query, mutation } = useWorkspace();
  const [title, setTitle] = useState('');
  if (!query.data) return null;
  const { tasks } = query.data;
  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim() || mutation.isPending || tasks.length >= 100) return;
    mutation.mutate({ type: 'add', id: crypto.randomUUID(), title }, { onSuccess: () => setTitle('') });
  }

  return <section className="collection" aria-labelledby="tasks">
    <h2 id="tasks">{t('tasks')}</h2>
    <ul className="task-list">
      {tasks.map((task) => <li key={task.id}>
        <label><input type="checkbox" checked={task.done} disabled={mutation.isPending}
          onChange={(event) => mutation.mutate({ type: 'set-done', id: task.id, done: event.currentTarget.checked })} />
          <span>{task.title}</span>
        </label>
        <StatusBadge status={task.done ? 'complete' : 'open'}>{t(task.done ? 'taskDone' : 'taskOpen')}</StatusBadge>
      </li>)}
    </ul>
    <form className="task-form" onSubmit={addTask}>
      <label>{t('taskName')}<input value={title} required maxLength={120} onChange={(event) => setTitle(event.currentTarget.value)} /></label>
      <Button type="submit" disabled={mutation.isPending || !title.trim() || tasks.length >= 100}>{t('addTask')}</Button>
    </form>
    {tasks.length >= 100 && <p>{t('taskLimit')}</p>}
    {mutation.isError && <p role="alert">{t('taskSaveError')}</p>}
    <p className="local-note">{t('sampleLocal')}</p>
  </section>;
}
