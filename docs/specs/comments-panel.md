# Comments Panel

Comment feed with filters, runnable /edit commands, resolve and a composer

- Slug: `comments-panel`
- Section: Chat
- Public reference: https://www.affectui.com/components/comments-panel
- License of the reference: Pro public docs; source not used

## When to use

- A comments sidebar next to a document, design or record
- Collaboration with an assistant that can apply edits people suggest with /edit

## When not to use

- Long discussions with nested replies – use the Comment Thread for one conversation

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `comments` | `PanelComment[]` | – | id, author ({ name, avatar }), createdAt and text – text starting with /edit becomes a runnable edit |
| `currentUser` | `CommentAuthor` | – | Author of new comments |
| `onRunEdit` | `(comment) => Promise<void> \ | void` |  |
| `onAdd` | `(comment) => void` | – | Called with every new comment |
| `onClose` | `() => void` | – | Shows a close button |
| `title` | `string` | `"Comments"` | Heading in the gray tray |

## Keyboard

- Tab: Move through tabs, sort, comments and the composer
- Enter: Send the comment in the composer

## Accessibility

- Filters are tabs, sorting is a menu of radio items, resolve is a toggle button
- Times are real time elements; the list announces new comments politely

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
