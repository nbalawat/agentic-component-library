# Approval Card

An agent asks before it acts – risk badge, preview, Approve and Deny with shortcuts, a pausing countdown, and a smooth morph into a resolved row

- Slug: `approval-card`
- Section: Agents
- Public reference: https://www.affectui.com/components/approval-card
- License of the reference: Pro public docs; source not used

## When to use

- An agent is about to do something hard to undo – send email, delete files, spend money, deploy – and a person should say yes first
- Human-in-the-loop tool calls in a chat or an agent run log, one card per pending call
- Requests that should expire on their own when nobody answers

## When not to use

- Many pending requests at once that people triage in bulk – use Decision Inbox
- Harmless, reversible actions – just do them and offer undo
- Destructive actions the user triggered themselves – a regular confirm dialog fits better

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | – | The action, e.g. "Send campaign email" – also the card's accessible name |
| `description` | `ReactNode` | – | One line of context below the title; truncates |
| `risk` | `"low" \ | "medium" \ | "high"` |
| `icon` | `ReactNode` | `shield` | Icon in the 32px header tile; SVGs get a 16px stroke style |
| `details` | `{ label: string; value: ReactNode }[]` | – | Key-value rows in the preview panel |
| `preview` | `ReactNode` | – | Custom content above the details, e.g. recipients or a diff – children work the same |
| `children` | `ReactNode` | – | Used as the preview when preview isn't set |
| `status` | `"pending" \ | "approved" \ | "denied"` |
| `defaultStatus` | `"pending" \ | "approved" \ | "denied"` |
| `onApprove` | `({ always }) => void \ | Promise` |  |
| `onDeny` | `({ reason: "user" \ | "timeout" }) => void` |  |
| `onEdit` | `() => void` | – | Shows an Edit button before Deny |
| `expiresIn` | `number` | – | Seconds until the request expires; shown as quiet "Expires in 0:42" text in the tray next to the buttons, amber in the last 10 seconds, paused while hovered or focused |
| `onExpire` | `() => void` | – | Called when the countdown runs out, right before onDeny({ reason: "timeout" }) |
| `allowAlways` | `boolean` | `true` | Show the "Always allow this action" checkbox |
| `alwaysLabel` | `string` | `"Always allow this action"` | Label of the checkbox |
| `approveLabel` | `string` | `"Approve"` | Primary button label |
| `denyLabel` | `string` | `"Deny"` | Quiet button label |
| `editLabel` | `string` | `"Edit"` | Edit button label |
| `shortcuts` | `boolean` | `true` | Show the ⌘↵ / Esc hints on the buttons – the shortcuts work either way |
| `label` | `ReactNode` | – | Small label on the gray tray above the card, e.g. "Step 4 · gmail.send" |
| `actions` | `"tray" \ | "card"` | `"tray"` |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- ⌘ / Enter: Approve while focus is anywhere in the card (Ctrl+Enter on Windows and Linux)
- Escape: Deny while focus is in the card
- Tab: Moves through the checkbox, Edit, Deny and Approve

## Accessibility

- role="group" named by the title and described by the description and the countdown
- Real buttons with aria-keyshortcuts; the kbd hints are aria-hidden
- The decision is announced through a polite live region ("Approved: Send campaign email")
- The countdown has a full text description ("Expires in 24 seconds unless approved…") linked via aria-describedby; the visible clock is aria-hidden so it isn't read every second, and it pauses while the card is hovered or focused
- While an approval is processing the card is aria-busy and the buttons are aria-disabled, so focus is never lost
- After a decision focus moves to the resolved row (tabIndex -1) if it was inside the card

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
