import type { ReactNode } from 'react';

export function WorkspaceBanner({ children }: { children: ReactNode }) {
  return <div className="workspace-banner"><div>{children}</div></div>;
}
