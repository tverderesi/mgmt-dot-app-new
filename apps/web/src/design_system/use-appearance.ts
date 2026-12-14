import { useEffect, useState } from 'react';

export const modes = ['system', 'light', 'dark'] as const;
type Appearance = typeof modes[number];

function initialAppearance(): Appearance {
  try {
    const value = localStorage.getItem('vite-ui-theme');
    return modes.find((mode) => mode === value) ?? 'dark';
  } catch { return 'dark'; }
}

export function useAppearance() {
  const [appearance, setAppearance] = useState(initialAppearance);
  useEffect(() => {
    const system = matchMedia('(prefers-color-scheme: dark)');
    const apply = () => document.documentElement.classList.toggle('dark', appearance === 'dark' || (appearance === 'system' && system.matches));
    apply();
    if (appearance === 'system') system.addEventListener('change', apply);
    try { localStorage.setItem('vite-ui-theme', appearance); } catch { /* Optional persistence */ }
    return () => system.removeEventListener('change', apply);
  }, [appearance]);
  return { appearance, setAppearance };
}
