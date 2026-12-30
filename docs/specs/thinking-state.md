# Thinking State

AI working panel with a live timer, searched sources and thinking steps that appear one by one

- Slug: `thinking-state`
- Section: Chat
- Public reference: https://www.affectui.com/components/thinking-state
- License of the reference: Pro public docs; source not used

## When to use

- Showing what an AI assistant is doing while it works: searching, reading, drafting
- Long-running tasks where a visible trail of steps builds trust and keeps people waiting patiently

## When not to use

- Short waits under a second – a simple spinner or shimmer is enough
- Exact progress you can measure – use a progress bar with a percentage

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `steps` | `ThinkingStep[]` | – | Searches and thinking steps, revealed in order. Sources can link out (href) and show a tooltip; moreSources hide behind a “+N more” chip |
| `doneLabel` | `string` | `"Finished thinking"` | Label of the final row |
| `stepMs` | `number` | `1300` | Pause between two steps, in ms |
| `loop` | `boolean` | `false` | Starts over a few seconds after finishing |
| `onDone` | `(seconds: number) => void` | – | Called once all steps are done |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Enter / Space: Collapse or expand the steps (on the header), or show more sources
- Tab: Move through the source links – each shows its tooltip on focus

## Accessibility

- The header is a button with aria-expanded, so the steps can be collapsed
- New steps are announced politely through an aria-live list

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
