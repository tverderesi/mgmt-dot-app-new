import { useId, type ReactNode } from 'react';
import { Button } from '@tverderesi/tessellate/button';
import { Tooltip } from '@tverderesi/tessellate/tooltip';

export function Collection({ title, count, countLabel, empty, children }: {
  title: string; count: number; countLabel: string; empty: string; children: ReactNode;
}) {
  const heading = useId();
  return (
    <section className="collection" aria-labelledby={heading}>
      <header className="collection-header"><h2 id={heading}>{title}</h2><span className="count">{countLabel}</span></header>
      {count ? <ul className="collection-items">{children}</ul> : <p>{empty}</p>}
    </section>
  );
}

export function CollectionCard({ title, subtitle, action }: {
  title: string;
  subtitle?: string;
  action?: { href: string; label: string; accessibleLabel: string; tooltip: { title: string; body: string } };
}) {
  return <li>
    <h3>{title}</h3>
    {subtitle !== undefined && <p>{subtitle}</p>}
    {action && <Tooltip {...action.tooltip}>
      <Button asChild unstyled>
        <a className="rose-action" href={action.href} aria-label={action.accessibleLabel}>{action.label}</a>
      </Button>
    </Tooltip>}
  </li>;
}
