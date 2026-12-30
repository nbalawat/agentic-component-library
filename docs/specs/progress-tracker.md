# Progress Tracker

Onboarding checklist with an animated progress bar, ticks that draw themselves and auto play

- Slug: `progress-tracker`
- Section: Feedback
- Public reference: https://www.affectui.com/components/progress-tracker
- License of the reference: Free public docs

## When to use

- Onboarding checklists that guide new users through their first steps
- Any short list of tasks where progress should feel rewarding

## When not to use

- Long task lists – past roughly eight steps the card gets hard to scan
- Long step labels – each step stays on one line and cuts off with an ellipsis
- Steps that must happen in a fixed order – use a stepper that locks the next step

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `steps` | `ProgressStep[]` | – | Each step has an id, a label, an optional done flag and icon |
| `title` | `string` | `"Getting started"` | Heading above the bar |
| `autoPlay` | `boolean` | `false` | Ticks the open steps one by one and starts over – stops when someone clicks or types |
| `interval` | `number` | `2200` | Pause between two automatic steps, in ms |
| `onChange` | `(steps: ProgressStep[]) => void` | – | Called with every step and its state |
| `className` | `string` | – | Extra class on the card |

## Keyboard

- Tab: Move between the steps
- Space / Enter: Tick or untick the focused step

## Accessibility

- Each step is a checkbox with aria-checked; the bar is a progressbar with the count as text
- Any click or key press stops the automatic play, so it never fights the user

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
