# Toaster

Calm toasts from anywhere – a stack that fans out on hover, promise toasts that morph from spinner to check, swipe to dismiss

- Slug: `toaster`
- Section: Feedback
- Public reference: https://www.affectui.com/components/toaster
- License of the reference: Pro public docs; source not used

## When to use

- Short confirmations after an action – saved, copied, sent, moved to trash (with Undo)
- Background work people started and want to hear back from – uploads, syncs, exports (toast.promise)
- Errors that don't block the page, e.g. a sync that failed and can be retried later

## When not to use

- Errors in a form – show them next to the field
- Anything people must read or decide on – use a dialog or an inline banner
- Long-running progress with details – a progress panel or tracker fits better

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `position` | `"top-left" \ | "top-center" \ | "top-right" \ |
| `inline` | `boolean` | `false` | Positions the stack inside the nearest positioned ancestor instead of the viewport |
| `id` | `string` | – | Only shows toasts sent with { toaster: id } – for a second, separate stack |
| `duration` | `number` | `4000` | Default time on screen in ms; each toast can override it, Infinity keeps it open |
| `visibleToasts` | `number` | `3` | Toasts visible at once; older ones wait (with a paused timer) until there's room |
| `expand` | `boolean` | `false` | Always shows the stack fanned out instead of on hover and focus |
| `offset` | `number` | `24 (20 inline)` | Distance from the edges in px; phones always use 12px gutters |
| `gap` | `number` | `10` | Space between toasts when fanned out, in px |
| `hotkey` | `string \ | null` | `"F8"` |
| `hairline` | `boolean` | `true` | A 1px line along the bottom that runs down with the timer and stops when it pauses |
| `closeButton` | `boolean` | `true` | Small close button on hover and focus – always visible on touch screens |
| `label` | `string` | `"Notifications"` | Name of the region for screen readers (the hotkey is added) |
| `className` | `string` | – | Extra class on the region |
| `toast(title, options?)` | `(ReactNode, ToastOptions) => ToastId` | – | Shows a plain toast; also toast.success, toast.error, toast.info and toast.loading. Returns the id |
| `toast.promise(promise, messages, options?)` | `<T>(Promise<T> \ | () => Promise<T>, { loading, success, error }) => Promise<T>` |  |
| `toast.dismiss(id?)` | `(ToastId?) => void` | – | Closes one toast, or all of them without an id |
| `ToastOptions` | `{ id?, description?, action?: { label, onClick }, duration?, icon?, toaster?, onDismiss? }` | – | Pass an existing id to update that toast in place (the timer restarts, the text crossfades). action.onClick closes the toast unless it calls event.preventDefault() |

## Keyboard

- F8: Moves focus to the newest toast and fans the stack out
- Tab: Goes from toast to toast, through their action and close buttons
- Esc: Closes the focused toast (or the newest) and moves focus to the next one; focus returns where it was after the last

## Accessibility

- The stack is a labelled region ("Notifications (F8)"); every toast is focusable
- New and updated toasts are read out in a polite status region – errors in an alert region, so they come first
- The timer pauses while the pointer or keyboard focus is in the stack and while the tab is hidden, so nothing vanishes mid-read
- Swiping is never the only way out: there's Esc and a named close button
- Icons are decorative; color is limited to the success and error icons, the text says what happened

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
