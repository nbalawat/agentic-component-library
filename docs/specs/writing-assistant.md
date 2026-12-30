# Writing Assistant

AI chat card with a soft gradient glow, suggestions, streaming replies and live voice dictation

- Slug: `writing-assistant`
- Section: Chat
- Public reference: https://www.affectui.com/components/writing-assistant
- License of the reference: Pro public docs; source not used

## When to use

- A small AI helper inside an editor, CRM or sidebar – rewrite, shorten, translate or draft
- Landing pages that should show an assistant you can actually try, including voice input

## When not to use

- Long conversations with files, tools and model settings – use the Chat Composer or the AI Chat / Start screen
- When you can't send voice to the browser's speech service – set speech="simulate" or hide the mic

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | `"Quill"` | Assistant name on top |
| `tagline` | `string` | `"Your writing companion."` | Line under the name |
| `greeting` | `string` | `"What should we write?"` | Big line on the welcome screen |
| `suggestions` | `string[]` | – | Chips that send themselves as a message |
| `placeholder` | `string` | `"Ask anything…"` | Placeholder of the prompt field |
| `respond` | `(message) => string \ | Promise<string>` |  |
| `speech` | `"auto" \ | "simulate"` | `"auto"` |
| `dictation` | `string` | – | Sentence used for simulated dictation |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Enter: Sends what's in the prompt field
- Shift / Enter: Starts a new line – the field grows up to four lines, then scrolls
- Tab: Moves through the suggestions, the field, Send, the mic and New chat

## Accessibility

- The mic is a toggle button with aria-pressed and a label that says what it does next
- New messages are announced politely; the typing dots carry a label
- Everything works with the keyboard; dictation is optional

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
