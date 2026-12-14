import { useState, type FormEvent } from 'react';
import { MgmtTaskList } from '@tverderesi/tessellate/mgmt';
import { useTranslation } from 'react-i18next';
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

  return <MgmtTaskList
    heading={t('tasks')}
    tasks={tasks.map((task) => ({ ...task, statusLabel: t(task.done ? 'taskDone' : 'taskOpen') }))}
    pending={mutation.isPending}
    onTaskToggle={(id, done) => mutation.mutate({ type: 'set-done', id, done })}
    form={{
      value: title,
      inputLabel: t('taskName'),
      submitLabel: t('addTask'),
      maxLength: 120,
      disabled: mutation.isPending || !title.trim() || tasks.length >= 100,
      onChange: setTitle,
      onSubmit: addTask,
    }}
    limitMessage={tasks.length >= 100 ? t('taskLimit') : undefined}
    error={mutation.isError ? t('taskSaveError') : undefined}
    note={t('sampleLocal')}
  />;
}
