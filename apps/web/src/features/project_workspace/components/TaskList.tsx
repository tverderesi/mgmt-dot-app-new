import { useId, type FormEventHandler, type ReactNode } from 'react';
import { Button } from '@tverderesi/tessellate/button';

function StatusBadge({ complete, children }: { complete: boolean; children: ReactNode }) {
  return <span className="status-badge" data-status={complete ? 'complete' : 'open'}>{children}</span>;
}

export function TaskList({ heading, tasks, pending, onTaskToggle, form, limitMessage, error, note }: {
  heading: string;
  tasks: readonly { id: string; title: string; done: boolean; statusLabel: string }[];
  pending: boolean;
  onTaskToggle: (id: string, done: boolean) => void;
  form: {
    value: string; inputLabel: string; submitLabel: string; maxLength: number; disabled: boolean;
    onChange: (value: string) => void; onSubmit: FormEventHandler<HTMLFormElement>;
  };
  limitMessage?: string; error?: string; note: string;
}) {
  const headingId = useId();
  return <section className="collection" aria-labelledby={headingId}>
    <h2 id={headingId}>{heading}</h2>
    <ul className="task-list">
      {tasks.map((task) => <li key={task.id}>
        <label><input type="checkbox" checked={task.done} disabled={pending}
          onChange={(event) => onTaskToggle(task.id, event.currentTarget.checked)} />
          <span>{task.title}</span>
        </label>
        <StatusBadge complete={task.done}>{task.statusLabel}</StatusBadge>
      </li>)}
    </ul>
    <form className="task-form" onSubmit={form.onSubmit}>
      <label>{form.inputLabel}<input value={form.value} required maxLength={form.maxLength} onChange={(event) => form.onChange(event.currentTarget.value)} /></label>
      <Button type="submit" disabled={form.disabled}>{form.submitLabel}</Button>
    </form>
    {limitMessage && <p>{limitMessage}</p>}
    {error && <p role="alert">{error}</p>}
    <p className="local-note">{note}</p>
  </section>;
}
