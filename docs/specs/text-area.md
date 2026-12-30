# Text Area

The multi-line twin of the Text Field – grows with the text, a character count, a button for more room and ⌘ Enter to send

- Slug: `text-area`
- Section: Inputs
- Public reference: https://www.affectui.com/components/text-area
- License of the reference: Free public docs

## When to use

- Anything longer than a line in a form: descriptions, notes, bios, feedback, instructions or context for an assistant
- Settings and creation dialogs next to Text Fields – same label, hint, error and focus, so a form reads as one

## When not to use

- A single line – names, emails, URLs – use the Text Field
- Writing to an assistant or a person with send, attachments or a model picker – use the Chat Composer

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `ReactNode` | – | Shown above the field; clicking it focuses the textarea |
| `hint` | `ReactNode` | – | A quiet line under the field – the error takes its place while there is one |
| `error` | `ReactNode` | – | Marks the field invalid (red edge and a faint red fill, aria-invalid) and shows the message where the hint was |
| `optional` | `boolean` | `false` | Adds "Optional" next to the label |
| `counter` | `boolean` | `false` | Shows "120/2,000" under the field, red once a prefilled value is over the limit; needs maxLength |
| `minRows` | `number` | `3` | Height when empty, in lines |
| `maxRows` | `number` | `10` | It grows with the text up to this many lines, then scrolls inside |
| `expandable` | `boolean` | `false` | A small button in the top corner that gives the field more room – and back |
| `expandedRows` | `number` | `16` | Lines while expanded |
| `expanded` | `boolean` | – | Controls the expanded state from outside; pair with onExpandedChange |
| `onExpandedChange` | `(expanded: boolean) => void` | – | Called when the button gives more or less room |
| `onSubmitShortcut` | `(value: string) => void` | – | ⌘/Ctrl+Enter – save or send without reaching for the mouse; Enter alone still makes a new line |
| `inputClassName` | `string` | – | Extra class on the textarea itself, e.g. a monospace font for prompts |
| `className` | `string` | – | Extra class on the wrapper |
| `...textarea props` | `ComponentProps<"textarea">` | – | Everything else – value, defaultValue, onChange, name, placeholder, required, disabled, readOnly, maxLength, ref – goes to the textarea |

## Keyboard

- Enter: A new line
- ⌘ / Enter: Calls onSubmitShortcut (Ctrl+Enter on Windows and Linux)
- Tab: Moves on to the More room button, then out of the field

## Accessibility

- A real <textarea> with a <label> tied to it – works with forms, autofill and screen readers
- The hint, the error and the count are linked with aria-describedby; an error sets aria-invalid and is announced politely
- The More room button reports its state with aria-pressed and points at the field with aria-controls; the shortcut is listed in aria-keyshortcuts
- Without a label, a text placeholder becomes the field's accessible name – better still, pass aria-label

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
