import { Button } from '@tverderesi/tessellate/button';
import type { ReactNode } from 'react';

export function WorkspaceBanner({ children }: { children: ReactNode }) {
  return <div className="workspace-banner"><div>{children}</div></div>;
}

export function WorkspaceState({ state, message, retry }: {
  state: 'pending' | 'error' | 'not-found';
  message: string;
  retry?: { label: string; disabled?: boolean; onClick: () => void };
}) {
  if (state === 'pending') return <p role="status">{message}</p>;
  if (state === 'not-found') return <h1>{message}</h1>;
  return retry
    ? <div role="alert"><p>{message}</p><Button unstyled type="button" disabled={retry.disabled} onClick={retry.onClick}>{retry.label}</Button></div>
    : <p role="alert">{message}</p>;
}
