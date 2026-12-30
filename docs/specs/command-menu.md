# Command Menu

Search and run anything from one field – tool actions with logos and ⌘1–⌘5, everyday commands with icons

- Slug: `command-menu`
- Section: Navigation
- Public reference: https://www.affectui.com/components/command-menu
- License of the reference: Pro public docs; source not used

## When to use

- A ⌘K menu that runs actions across the tools your product connects to
- Power users who want to reach any page or action without the mouse

## When not to use

- The only way to reach something – keep the main navigation visible as well
- Fewer than five actions – buttons are easier to discover

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `groups` | `CommandGroup[]` | `Suggestions, Share, General, Go to` | Each { id, label, commands: { id, label, hint?, logo? |
| `placeholder` | `string` | `"Type a command or search…"` | Text in the empty field |
| `onRun` | `(id: string, query?: string) => void` | – | Called when a command runs; the assistant fallback sends "ask" and the typed text |
| `onClose` | `() => void` | – | Runs on Esc in an empty field – close your dialog here |
| `autoFocus` | `boolean` | – | Focus the field when the menu appears |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- ↑ / ↓: Move row by row through all sections
- ↵: Run the highlighted command
- Tab: Jump to the next section (Shift Tab goes back)
- ⌘ / 1–5: Run a suggestion straight away (Ctrl on Windows)
- Esc: Clear the field, then close
- ⌘ / K: Focus the field from anywhere

## Accessibility

- The field is a combobox that controls the list; the highlighted command is the active option
- Groups are labelled, shortcut keys are hidden from screen readers
- What just ran is announced in a polite live region

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
