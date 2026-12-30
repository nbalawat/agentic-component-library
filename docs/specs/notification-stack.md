# Notification Stack

Notice cards stacked behind each other – dismiss the front one to reveal the next

- Slug: `notification-stack`
- Section: Feedback
- Public reference: https://www.affectui.com/components/notification-stack
- License of the reference: Free public docs

## When to use

- A few announcements or notices in a corner of an app – releases, maintenance, invites
- Toast-style messages that stay until someone dismisses them

## When not to use

- Messages that need an answer before people continue – use a dialog
- Many notifications at once – past three or four, use an inbox or activity list

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `notices` | `Notice[]` | – | id, badge, title, text, action ({ label, href, onClick, external }) and pattern |
| `onDismiss` | `(notice: Notice) => void` | – | Called when a notice is dismissed with its close button |
| `className` | `string` | – | Extra class on the stack |

## Keyboard

- Tab: Move through the front card's buttons
- Enter / Space: Run the action or dismiss the notice

## Accessibility

- The stack is a labelled region; each card is an article named by its title
- Only the front card is read out and focusable; the next one takes its place after a dismiss

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
