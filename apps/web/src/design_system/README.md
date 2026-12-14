# mgmt.app design system

Base the design system on the four flat fills from the original Burle Marx-inspired
`public/pattern.svg`. Keep the artwork unchanged. Components consume semantic roles
from `theme.css`, never a feature-local brand hex or raw anchor.

| Brand anchor | Exact SVG fill | Main roles |
| --- | --- | --- |
| Coral | `#ff6f5c` | Primary actions and progress |
| Slate blue | `#70798c` | Focus, borders, and outlined status cues |
| Sand | `#dad2bc` | Light surfaces and warm dark-mode text |
| Charcoal | `#252323` | Text, dark surfaces, and shadows |

Light and dark use tints or shades of the same four colors for legibility.
Status labels remain visible; color is never the only signal. Keep feature
data, copy and actions out of shared components.

## Shared app views

The dashboard, project workspace, and masthead render through
`@tverderesi/tessellate/mgmt` and scoped `styles/mgmt.css`. The app still supplies
labels, semantic tokens, routes, original SVG artwork, and actions. The package
cannot read the catalog or change tasks; it renders the app's inputs and returns
user intent through callbacks.

## Tooltip

The app consumes Button and Tooltip from [Tessellate](https://github.com/tverderesi/tessellate).
The pinned npm tarball in `apps/web/vendor` works with frozen installs while no
registry release is available. Only neutral component CSS is imported; this app
sets the `--ds-*` theme contract from its four brand anchors.
The shared tooltip wraps Radix, the same primitive as the
[shadcn/ui tooltip](https://ui.shadcn.com/docs/components/radix/tooltip).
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
