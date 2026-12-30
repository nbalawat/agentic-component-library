# Project Card

A two-line project summary that quietly unfolds on hover – a progress ring with one segment per subtask, a people filter and a status picker, all linked by hover

- Slug: `project-card`
- Section: Cards
- Public reference: https://www.affectui.com/components/project-card
- License of the reference: Pro public docs; source not used

## When to use

- Boards, lists and sidebars where many projects or tasks sit next to each other and the details should be one hover away
- Anything with a short summary and a longer truth behind it – a project, a ticket, a deal, an agent run
- When opening a separate page or drawer would be too heavy for a quick look and a small edit

## When not to use

- Long content or forms – open a drawer or a page instead; this card is for a glance and a tick
- Dense tables – a row that grows on hover pushes everything below it around
- When the details must stay visible – show the open card as a static layout instead

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | – | Name of the project |
| `tasks` | `ProjectTask[]` | – | { id, label, done?, assignee? } – one ring segment and one row each; assignee is a member's name |
| `onTasksChange` | `(tasks: ProjectTask[]) => void` | – | Called with the full list after a tick. With it the card shows exactly what you pass; without it the ticks live inside the card |
| `status` | `string` | `first option` | Id of the chosen status |
| `statuses` | `ProjectOption[]` | `To do, In progress, In review, Done` | { id, label, tone? } – tone is red, amber, green, blue, violet or gray and also picks the icon; icon replaces it |
| `onStatusChange` | `(id: string) => void` | – | Called with the picked status |
| `due` | `string` | – | Ready-to-show due date, e.g. "Oct 24" – shown as "Due Oct 24" |
| `members` | `ProjectMember[]` | – | { name, avatar? } – the avatars in the head; hovering one shows only that person's subtasks. Initials on a soft color without an image |
| `action` | `{ label: string; onClick: () => void }` | – | A button on the tray of the open card, e.g. Open |
| `hint` | `ReactNode` | `"2 left" / "All done"` | The line on the tray while nothing is hovered |
| `trigger` | `"hover" \ | "click"` | `"hover"` |
| `open` | `boolean` | – | Controlled open state |
| `defaultOpen` | `boolean` | `false` | Starts open when uncontrolled |
| `onOpenChange` | `(open: boolean) => void` | – | Called when the card opens or closes |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Enter / Space: On the card: opens or closes it
- Tab: Through the status, the people, the subtasks and the action
- Space: On a subtask: ticks or unticks it. On a person: keeps or releases their filter. On the status: unfolds the options
- Esc: Closes the status options first, then the card

## Accessibility

- The head is one button with aria-expanded whose name carries the summary: title, progress, status and due date
- Subtasks are checkboxes, the people are toggle buttons, the status options are a radio group
- While the card is closed, everything inside is inert – nothing hidden can be focused or read
- Focusing a subtask or a person does what hovering does, and the line on the tray is announced politely

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
