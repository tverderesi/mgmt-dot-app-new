import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { TASK_TITLE_LIMIT, taskTitleSchema, type Task } from '../entities/project';
import { useWorkspace } from '../store';
import { TaskList } from './TaskList';

export function ProjectTasks() {
  const { t } = useTranslation();
  const { query, mutation, fixture, needsRefresh, refresh } = useWorkspace();
  const [title, setTitle] = useState('');
  const [editing, setEditing] = useState<{ id: string; original: string; draft: string } | null>(null);
  const returnFocus = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    if (!editing && returnFocus.current) {
      returnFocus.current.focus();
      returnFocus.current = null;
    }
  }, [editing]);

  if (!query.data) return null;
  const { tasks } = query.data;
  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (editing || !title.trim() || mutation.isPending || tasks.length >= 100) return;
    mutation.mutate({ type: 'add', id: crypto.randomUUID(), title }, { onSuccess: () => setTitle('') });
  }

  function startRename(task: Task, trigger: HTMLButtonElement) {
    if (editing || mutation.isPending) return;
    returnFocus.current = trigger;
    mutation.reset();
    setEditing({ id: task.id, original: task.title, draft: task.title });
  }
  function cancelRename() {
    if (mutation.isPending) return;
    mutation.reset();
    setEditing(null);
  }
  const parsedDraft = taskTitleSchema.safeParse(editing?.draft);
  const canRename = Boolean(editing && parsedDraft.success && parsedDraft.data !== editing.original && !mutation.isPending && !needsRefresh);

  function renameTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing || !canRename || !parsedDraft.success) return;
    mutation.mutate({ type: 'rename', id: editing.id, title: parsedDraft.data }, { onSuccess: () => setEditing(null) });
  }

  return <TaskList
    heading={t('tasks')}
    tasks={tasks.map((task) => ({ ...task, statusLabel: t(task.done ? 'taskDone' : 'taskOpen') }))}
    pending={mutation.isPending || needsRefresh}
    editLabel={t('taskRename')}
    onStartRename={startRename}
    editor={editing ? {
      id: editing.id,
      value: editing.draft,
      inputLabel: t('taskName'),
      saveLabel: t('saveTask'),
      cancelLabel: t('cancel'),
      canRename,
      error: mutation.isError && !needsRefresh ? t('taskSaveError') : undefined,
      onChange: (draft) => setEditing((current) => current ? { ...current, draft } : current),
      onSubmit: renameTask,
      onCancel: cancelRename,
    } : undefined}
    onTaskToggle={(id, done) => mutation.mutate({ type: 'set-done', id, done })}
    form={{
      value: title,
      inputLabel: t('taskName'),
      submitLabel: t('addTask'),
      maxLength: TASK_TITLE_LIMIT,
      disabled: Boolean(editing) || needsRefresh || mutation.isPending || !title.trim() || tasks.length >= 100,
      onChange: setTitle,
      onSubmit: addTask,
    }}
    limitMessage={tasks.length >= 100 ? t('taskLimit') : undefined}
    error={!editing && mutation.isError ? t('taskSaveError') : undefined}
    conflict={needsRefresh ? { message: t(query.isError ? 'projectError' : 'taskConflict'), pending: query.isFetching, label: t('taskRefresh'), onRefresh: () => void refresh() } : undefined}
    note={t(fixture ? 'sampleGraphql' : 'sampleLocal')}
  />;
}
