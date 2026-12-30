# Spinner

A small turning arc for work that runs right now – a faint ring in the text color, any size, inside a button or a status row, announced only when it has a label

- Slug: `spinner`
- Section: Feedback
- Public reference: https://www.affectui.com/components/spinner
- License of the reference: Free public docs

## When to use

- Something that works right now and ends on its own: a run, a check, a connect, a save
- In place of a button's icon while its action runs – the button keeps its width
- As the status icon of a row that is still running, next to rows that show a check

## When not to use

- A whole area waiting for its data – use the Skeleton, so the page keeps its shape
- An agent thinking or writing – use the Thinking Loader or the agent's own pixel mark
- Work with a known length – show its progress, like the Progress Tracker

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `size` | `number` | `14` | Width and height in px |
| `label` | `string` | – | Announced as a status (role="status" with aria-label). Leave it out when text next to it already says what happens – then it is hidden from screen readers |
| `className` | `string` | – | Extra classes – color it with color, it draws in currentColor |
| `...svg props` | `ComponentProps<"svg">` | – | style, ref, data-* – everything goes to the <svg> |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- With label: role="status" and aria-label, so screen readers say what is loading
- Without label: aria-hidden – the text next to it ("Running", "Connecting") carries the meaning, nothing is read twice
- Drawn in currentColor, so it always has the contrast of the text around it

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
