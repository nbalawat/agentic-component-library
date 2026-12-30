# Setup Guide

Onboarding panel with a progress bar and collapsible task groups that strike through when done

- Slug: `setup-guide`
- Section: Feedback
- Public reference: https://www.affectui.com/components/setup-guide
- License of the reference: Pro public docs; source not used

## When to use

- Onboarding with several areas, each made of a few steps that build on each other
- A floating guide in a dashboard corner that people can fold away and come back to

## When not to use

- A single short list of steps – the Progress Tracker is lighter
- Steps that can be done in any order – here each task unlocks the next

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `groups` | `SetupGroup[]` | – | Groups with an id, a title and tasks; each task has an id, a label and an optional done flag |
| `title` | `string` | `"Setup guide"` | Heading above the bar |
| `onEdit` | `() => void` | – | Shows an Edit link in the header |
| `onClose` | `() => void` | – | Shows a close button in the header |
| `onChange` | `(done: string[]) => void` | – | Called with the ids of all finished tasks |
| `className` | `string` | – | Extra class on the panel |

## Keyboard

- Tab: Move between groups, tasks and header buttons
- Enter / Space: Open or close a group, tick or untick a task

## Accessibility

- Group headers are buttons with aria-expanded, the closed panels are inert
- Tasks that are not unlocked yet are disabled; finished ones are pressed toggle buttons
- The bar is a progressbar with its percentage as value

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
