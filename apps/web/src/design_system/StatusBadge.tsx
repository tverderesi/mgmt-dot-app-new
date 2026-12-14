import type { ReactNode } from 'react';

// Port of the archived outlined Badge primitive; translated labels belong to the feature.
export function StatusBadge({ status, children }: { status: 'open' | 'complete'; children: ReactNode }) {
  return <span className="status-badge" data-status={status}>{children}</span>;
}
