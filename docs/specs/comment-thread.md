# Comment Thread

One comment with replies – an assistant reports what it did, folds open details and answers @mentions

- Slug: `comment-thread`
- Section: Chat
- Public reference: https://www.affectui.com/components/comment-thread
- License of the reference: Free public docs

## When to use

- A single conversation attached to a selection, a cell or a line of text
- Showing what an assistant did after someone asked for a change

## When not to use

- A feed of many comments – use the Comments Panel

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `messages` | `ThreadMessage[]` | – | id, author, createdAt, text – assistant replies can add a status line with folding details |
| `currentUser` | `ThreadAuthor` | – | Author of new replies |
| `assistant` | `ThreadAuthor` | – | Shown with a thinking state while an answer is on its way |
| `onReply` | `(text) => ThreadMessage \ | Promise<ThreadMessage \ | void> \ |
| `onClose` | `() => void` | – | Shows a close button |
| `title` | `string` | `"Comment"` | Heading in the gray tray |

## Keyboard

- Enter: Send the reply
- Tab: Reach the status lines to fold their details open

## Accessibility

- Status lines are buttons with aria-expanded; folded details are inert
- The thread announces new replies politely

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
