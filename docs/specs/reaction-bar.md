# Reaction Bar

Like, comment, repost and share in one pill – icons pop and fill, counts roll in digit by digit

- Slug: `reaction-bar`
- Section: Buttons
- Public reference: https://www.affectui.com/components/reaction-bar
- License of the reference: Free public docs

## When to use

- Reactions under posts, comments or updates in a feed
- Any toggle with a public count, like saves or upvotes

## When not to use

- Actions that need a confirmation – a toggle gives none

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `reactions` | `Partial<Record<ReactionKey, { count; active? }>>` | – | Starting count and pressed state per action |
| `onReact` | `(key, state) => void` | – | Called after a toggle with the new count and state |
| `actions` | `ReactionKey[]` | `["like", "comment", "repost", "share"]` | Which actions to show, in order |
| `className` | `string` | – | Extra class on the pill |

## Keyboard

- Tab: Move between the actions
- Enter / Space: Toggle the focused action

## Accessibility

- Every action is a toggle button with aria-pressed and a label that includes its count
- The rolling digits are decorative – the label carries the number

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
