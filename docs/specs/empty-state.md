# Empty State

What a list, table or panel shows while it has nothing yet – an icon on a soft tile, a title, one line and a button for the first step, framed or bare

- Slug: `empty-state`
- Section: Feedback
- Public reference: https://www.affectui.com/components/empty-state
- License of the reference: Free public docs

## When to use

- A list, table or board that has nothing in it yet – say what will show up and offer the first step
- A search or filter that matched nothing – with a button that clears it
- A side panel or page with nothing picked – bare, without a frame

## When not to use

- While the data is still loading – show skeletons or the Thinking Loader, then the empty state only if it stays empty
- Errors or a failed load – say what went wrong in a Toaster or inline, with a retry
- A first-run checklist with several steps – use the Setup Guide

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `ReactNode` | – | Required. What's empty, e.g. "No schedules yet" |
| `text` | `ReactNode` | – | One line on what will show up here, or how to get there – balanced over two lines when it wraps |
| `action` | `ReactNode` | – | The first step, usually a small secondary Button; several sit in a row and wrap |
| `icon` | `ReactNode \ | HugeIcon` | `a file` |
| `bare` | `boolean` | `false` | Without the dashed frame – for a panel or page where it is the only content |
| `tall` | `boolean` | `false` | Fills its parent's height and centres itself in it – for a list or table area that keeps its size |
| `...div props` | `ComponentProps<"div">` | – | className, style, id, role, ref and the rest go to the outer <div> |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- Plain text and the button you pass – nothing is hidden from screen readers except the decorative icon
- When it replaces a list after a search or filter, announce the change: give a wrapper role="status" or aria-live="polite"
- The action keeps its own focus ring; the empty state itself takes no focus

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
