import { useEffect, useId, useRef, type FormEventHandler, type ReactNode } from 'react';
import { Button } from '@tverderesi/tessellate/button';
import { Checkbox } from '@tverderesi/tessellate/checkbox';
import { Field } from '@tverderesi/tessellate/field';
import { Input } from '@tverderesi/tessellate/input';

import { TASK_TITLE_LIMIT, type Task } from '../entities/project';

function StatusBadge({ complete, children }: { complete: boolean; children: ReactNode }) {
  return <span className="status-badge" data-status={complete ? 'complete' : 'open'}>{children}</span>;
}

type TaskEditor = {
  id: string; value: string; inputLabel: string; saveLabel: string; cancelLabel: string;
  canRename: boolean; error?: string; onChange: (value: string) => void;
  onSubmit: FormEventHandler<HTMLFormElement>; onCancel: () => void;
};

function TaskTitleEditor({ editor, pending }: { editor: TaskEditor; pending: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { input.current?.focus(); input.current?.select(); }, []);
  return <form className="task-form task-rename-form" onSubmit={editor.onSubmit}
    onKeyDown={(event) => {
      if (event.key === 'Escape' && !event.nativeEvent.isComposing) {
        event.preventDefault();
        editor.onCancel();
      }
    }}>
    <Field className="task-name-field" label={editor.inputLabel}
      renderControl={(props) => <Input {...props} ref={input} value={editor.value} required
        readOnly={pending} maxLength={TASK_TITLE_LIMIT}
        onChange={(event) => editor.onChange(event.currentTarget.value)} />} />
    <Button className="rose-action" type="submit" disabled={!editor.canRename}>{editor.saveLabel}</Button>
    <Button className="task-rename-action" type="button" disabled={pending} onClick={editor.onCancel}>
      {editor.cancelLabel}
    </Button>
    {editor.error && <p className="task-rename-error" role="alert">{editor.error}</p>}
  </form>;
}

export function TaskList({ heading, tasks, pending, editLabel, onStartRename, editor, onTaskToggle, form, limitMessage, error, conflict, note }: {
  heading: string;
  tasks: readonly (Task & { statusLabel: string })[];
  pending: boolean;
  editLabel: string;
  onStartRename: (task: Task, trigger: HTMLButtonElement) => void;
  editor?: TaskEditor;
  onTaskToggle: (id: string, done: boolean) => void;
  form: {
    value: string; inputLabel: string; submitLabel: string; maxLength: number; disabled: boolean;
    onChange: (value: string) => void; onSubmit: FormEventHandler<HTMLFormElement>;
  };
  limitMessage?: string; error?: string; note: string;
  conflict?: { message: string; label: string; pending: boolean; onRefresh: () => void };
}) {
  const headingId = useId();
  return <section className="collection" aria-labelledby={headingId}>
    <h2 id={headingId}>{heading}</h2>
    <ul className="task-list">
      {tasks.map((task) => <li key={task.id}>
        <label><Checkbox checked={task.done} disabled={pending || Boolean(editor)}
          onChange={(event) => onTaskToggle(task.id, event.currentTarget.checked)} />
          <span>{task.title}</span>
        </label>
        <div className="task-row-actions">
          <StatusBadge complete={task.done}>{task.statusLabel}</StatusBadge>
          <Button className="task-rename-action" type="button" disabled={pending || Boolean(editor)}
            aria-label={`${editLabel}: ${task.title}`} onClick={(event) => onStartRename(task, event.currentTarget)}>
            {editLabel}
          </Button>
        </div>
        {editor?.id === task.id && <TaskTitleEditor editor={editor} pending={pending} />}
      </li>)}
    </ul>
    <form className="task-form" onSubmit={form.onSubmit}>
      <Field className="task-name-field" label={form.inputLabel}
        renderControl={(props) => <Input {...props} value={form.value} required maxLength={form.maxLength}
          onChange={(event) => form.onChange(event.currentTarget.value)} />} />
      <Button type="submit" disabled={form.disabled}>{form.submitLabel}</Button>
    </form>
    {limitMessage && <p>{limitMessage}</p>}
    {conflict ? <p role="status">{conflict.message}{' '}
      <Button type="button" className="task-rename-action" disabled={conflict.pending} onClick={conflict.onRefresh}>{conflict.label}</Button>
    </p> : error && <p role="alert">{error}</p>}
    <p className="local-note">{note}</p>
  </section>;
}
