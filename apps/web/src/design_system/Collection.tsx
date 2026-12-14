import { useId, type ReactNode } from 'react';

export function Collection({ title, count, empty, children }: {
  title: string; count: number; empty: string; children: ReactNode;
}) {
  const heading = useId();
  return (
    <section className="collection" aria-labelledby={heading}>
      <header className="collection-header"><h2 id={heading}>{title}</h2><span className="count">{count.toLocaleString(document.documentElement.lang)}</span></header>
      {count ? <ul className="collection-items">{children}</ul> : <p>{empty}</p>}
    </section>
  );
}
