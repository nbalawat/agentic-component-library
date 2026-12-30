# Integration Picker

Integrations page of a command menu – search, a list of services and the picked one with its connection on two tiles

- Slug: `integration-picker`
- Section: Navigation
- Public reference: https://www.affectui.com/components/integration-picker
- License of the reference: Pro public docs; source not used

## When to use

- The integrations step of a command menu or settings dialog
- Letting people find a service quickly and switch it on without leaving what they're doing

## When not to use

- A full marketplace with categories and many details per app – use a page instead
- Two or three integrations – a simple list with switches is enough

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `integrations` | `Integration[]` | `10 sample services` | Each { id, name, domain, category, description, features, path + color or icon, connected } |
| `appName` | `string` | `"affectUI"` | Your product's name in the title, e.g. “affectUI + Linear” |
| `appIcon` | `ReactNode` | `the affectUI mark` | Your product's mark on the black tile |
| `defaultSelected` | `string` | `the first item` | Id of the integration that is picked first |
| `onToggle` | `(id: string, connected: boolean) => void` | – | Called when an integration is switched on or off |
| `onExplore` | `(id: string) => void` | – | Called by “Explore integration” |
| `onBack` | `() => void` | – | Shows the back button and runs on ← in an empty search |
| `onClose` | `() => void` | – | Runs on Esc in an empty search |
| `labels` | `{ title?; search?; explore?; connect?; disconnect? }` | – | The words, for pickers that aren't about integrations – e.g. { title: "Tools", search: "Search tools" } to connect tools to an agent |
| `action` | `"explore" \ | "connect"` | `"explore"` |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- ↑ / ↓: Move through the list
- ↵: Switch the picked integration on or off
- Esc: Clear the search, then close
- ←: Back to the parent page when the search is empty
- ⌘ / /: Jump into the search from anywhere (Ctrl / on Windows)

## Accessibility

- The search is a combobox that controls the list; the picked row is announced as the active option
- The connection switch is a real switch with a label that says what it will do
- Details update in a polite live region when the pick changes

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
