# Skeleton

Gray shapes in the exact size of the content they stand in for – a soft sheen sweeping across all of them, and a Loading wrapper that fades in late so fast loads never flash

- Slug: `skeleton`
- Section: Feedback
- Public reference: https://www.affectui.com/components/skeleton
- License of the reference: Free public docs

## When to use

- A list, table, card or panel waiting for its data – the page keeps its shape, nothing jumps when the data lands
- Text, avatars, badges and buttons whose size you know: give each skeleton the size of what it replaces
- Wrap the skeletons of one area in Loading – one status for screen readers, and nothing flashes when the data is quick

## When not to use

- A single action that runs – use the Spinner, in the button or the row
- An agent thinking or writing an answer – use the Thinking Loader
- Data that never came – show an empty state with a first step, not skeletons forever

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `Skeleton · width` | `number \ | string` | `"100%"` |
| `Skeleton · height` | `number \ | string` | `12` |
| `Skeleton · radius` | `number \ | string` | `6px (--aui-radius-sm)` |
| `Skeleton · line` | `boolean \ | number \ | string` |
| `Skeleton · ...span props` | `ComponentProps<"span">` | – | className, style, ref – with line they go to the line box |
| `Loading · label` | `string` | `"Loading"` | What loads, for screen readers – "Loading runs" |
| `Loading · className` | `string` | – | The real layout's class, so the grid or list is the same one the data fills |
| `Loading · ...div props` | `ComponentProps<"div">` | – | style, ref, data-* – everything goes to the wrapper |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- Skeletons are aria-hidden – a screen reader hears nothing of the gray shapes
- Loading is role="status" with aria-busy and a label, so it says once what is loading
- Swap Loading for the real content when the data lands; the status goes with it

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
