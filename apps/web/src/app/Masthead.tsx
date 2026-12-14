import type { ComponentProps } from 'react';
import { Select } from '@tverderesi/tessellate/select';

type Option = { value: string; label: string; lang?: string };

function LabeledSelect({ label, options, value, onChange }: {
  label: string; options: readonly Option[]; value: string | undefined; onChange: (value: string) => void;
}) {
  return <label>{label} <Select value={value} onChange={(event) => onChange(event.currentTarget.value)}>
    {options.map((option) => <option key={option.value} value={option.value} lang={option.lang}>{option.label}</option>)}
  </Select></label>;
}

export function Masthead({ skipLabel, wordmark, language, appearance }: {
  skipLabel: string; wordmark: { label: string; href: string; logoSrc: string };
  language: ComponentProps<typeof LabeledSelect>; appearance: ComponentProps<typeof LabeledSelect>;
}) {
  return <>
    <a className="skip" href="#main">{skipLabel}</a>
    <header className="masthead">
      <a className="wordmark" href={wordmark.href}>
        <img src={wordmark.logoSrc} alt="" width="26" height="26" />{wordmark.label}
      </a>
      <div className="settings"><LabeledSelect {...language} /><LabeledSelect {...appearance} /></div>
    </header>
  </>;
}
