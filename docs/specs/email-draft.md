# Email Draft

Agent-written email for review – switch recipient and tone, edit inline, remove the attachment, send or discard with undo

- Slug: `email-draft`
- Section: Cards
- Public reference: https://www.affectui.com/components/email-draft
- License of the reference: Free public docs

## When to use

- Human-in-the-loop flows where an agent drafts an email and someone approves it – renewals, reminders, follow-ups
- Inboxes or task lists of pending outreach, one card per record

## When not to use

- Writing long emails from scratch – use a full editor
- Messages that go out without review – then a simple activity row is enough

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `reference` | `string` | `"SUB-1182"` | Reference of the record the email is about |
| `account` | `string` | `"Northwind Logistics"` | Account or company under the reference |
| `amount` | `string` | `"$8,900"` | Amount on the right |
| `status` | `string` | `"Renews in 5 days"` | Status chip next to the reference |
| `agent` | `string` | `"Renewal agent"` | Who wrote the draft, shown in the footer |
| `contacts` | `DraftContact[]` | – | People the email can go to – the first is preselected |
| `attachment` | `string \ | null` |  |
| `tones` | `DraftTone[]` | – | Text variants { id, label, body(contact) } – Friendly, Short and Formal by default |
| `link` | `{ label, href }` | – | Link appended to the email text |
| `onSend` | `({ to, body, attachment }) => void` | – | Called after Send with the final email |
| `onDiscard` | `() => void` | – | Called when the draft is discarded |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- ⌘ / Enter: Sends the email while editing
- Esc: Leaves editing, or closes the recipient menu

## Accessibility

- The recipient is a button that opens a listbox; tones are toggle buttons with aria-pressed
- The text is a plain paragraph; clicking it or the pencil swaps in a labelled text field
- Sent and discarded states are announced as a status with an Undo button

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
