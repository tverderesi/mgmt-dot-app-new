# mgmt.app design system

Keep the original stone and rosé-gold theme here, outside features. Use the existing
pattern, type and spacing before adding component-specific overrides. Feature
components provide their own copy, data and actions; shared components never fetch.

## Tooltip

The shared tooltip is a small app-level API over Radix, the same primitive as
the [shadcn/ui tooltip](https://ui.shadcn.com/docs/components/radix/tooltip).
`TooltipProvider` is mounted once by the app. Use a single focusable child that
forwards its ref and props. Optional `side` defaults to `top` and can flip at
viewport edges.

```tsx
<Tooltip title={t('projectTooltipTitle')} body={t('projectTooltipBody')}>
  <a href="/?project=website">{t('openProject')}</a>
</Tooltip>
```

Use it for supplementary, non-interactive text. Essential instructions must be
visible elsewhere because a tooltip isn't reliable on touch. Use a popover or an
inline disclosure for content people need to click or interact with. Hover and
keyboard focus open it; Escape and leaving the trigger/content dismiss it.
