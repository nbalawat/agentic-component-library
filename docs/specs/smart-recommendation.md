# Smart Recommendation

Suggestion card with a confidence signal, alternatives to switch to and accept with undo

- Slug: `smart-recommendation`
- Section: Cards
- Public reference: https://www.affectui.com/components/smart-recommendation
- License of the reference: Free public docs

## When to use

- Suggesting the next step an app or assistant thinks is best – with a way out
- Settings people rarely change but should get a nudge on, like sync modes or plans

## When not to use

- Choices without a clear favorite – show them side by side instead

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `options` | `Recommendation[]` | – | The first is recommended, the rest are alternatives – id, label, reason and signal (0–3) |
| `onAccept` | `(option) => void` | – | Called when an option is accepted |
| `onUndo` | `(option) => void` | – | Called when an accept is undone |
| `defaultOpen` | `boolean` | `true` | Starts with the reason visible |
| `title` | `string` | `"Smart recommendation"` | Heading of the card |

## Keyboard

- Enter / Space: Fold the card, open alternatives or accept
- Escape: Close the alternatives

## Accessibility

- The heading is a button with aria-expanded; alternatives are a menu of radio items
- The signal is written out in words next to the bars

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
