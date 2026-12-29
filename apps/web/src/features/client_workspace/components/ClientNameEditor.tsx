import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Button } from '@tverderesi/tessellate/button';
import { Field } from '@tverderesi/tessellate/field';
import { Input } from '@tverderesi/tessellate/input';
import { useTranslation } from 'react-i18next';
import { CLIENT_NAME_LIMIT, clientNameSchema } from '../../../fixtures/client-names';
import { useClientWorkspace } from '../store';

export function ClientNameEditor({ name }: { name: string }) {
  const { t } = useTranslation();
  const { mutation } = useClientWorkspace();
  const [draft, setDraft] = useState<string | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const shouldRestoreFocus = useRef(false);
  const editing = draft !== null;

  useEffect(() => {
    if (editing) {
      input.current?.focus();
      input.current?.select();
    } else if (shouldRestoreFocus.current) {
      trigger.current?.focus();
      shouldRestoreFocus.current = false;
    }
  }, [editing]);

  const parsed = clientNameSchema.safeParse(draft);
  const canSave = editing && parsed.success && parsed.data !== name && !mutation.isPending;

  function finish() {
    shouldRestoreFocus.current = true;
    setDraft(null);
  }

  function cancel() {
    if (mutation.isPending) return;
    mutation.reset();
    finish();
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSave || !parsed.success) return;
    mutation.mutate(parsed.data, { onSuccess: finish });
  }

  return <section className="collection" aria-label={t('clientRename')}>
    {draft === null ? (
      <Button ref={trigger} type="button" className="task-rename-action" onClick={() => {
        mutation.reset();
        setDraft(name);
      }}>{t('clientRename')}</Button>
    ) : <form className="task-form" onSubmit={save} onKeyDown={(event) => {
      if (event.key === 'Escape' && !event.nativeEvent.isComposing) {
        event.preventDefault();
        cancel();
      }
    }}>
      <Field className="task-name-field" label={t('clientName')}
        renderControl={(props) => <Input {...props} ref={input} value={draft} required
          maxLength={CLIENT_NAME_LIMIT} readOnly={mutation.isPending}
          onChange={(event) => setDraft(event.currentTarget.value)} />} />
      <Button className="rose-action" type="submit" disabled={!canSave}>{t('saveClient')}</Button>
      <Button className="task-rename-action" type="button" disabled={mutation.isPending}
        onClick={cancel}>{t('cancel')}</Button>
      {mutation.isError && <p className="task-rename-error" role="alert">{t('clientSaveError')}</p>}
    </form>}
    <p className="local-note">{t('clientLocal')}</p>
  </section>;
}
