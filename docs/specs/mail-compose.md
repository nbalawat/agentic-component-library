# Mail Compose

An email an agent writes for you while you watch – {variables} as softly tinted pills, links with their logo and recipients picked from your contacts, ready to edit and send

- Slug: `mail-compose`
- Section: Agents
- Public reference: https://www.affectui.com/components/mail-compose
- License of the reference: Pro public docs; source not used

## When to use

- An agent drafts an email – outreach, a follow-up, a reply – and people should watch it write and then make it their own
- Templates with placeholders ({first name}, {company}) that get filled in later, shown as pills instead of raw braces
- A compose window inside a mail or CRM screen, where the agent and the model sit right next to Send

## When not to use

- A finished email to read, approve or reject – use Email Draft
- A chat message to an assistant – use Chat Composer
- Rewriting or polishing a text someone already wrote – use Writing Assistant

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `lines` | `MailSegment[][]` | – | The message, one array per line – each piece is text, { variable, tone? } or { chip, icon?, href? }; [] is an empty line |
| `subject` | `string` | – | The subject – the agent writes it first |
| `from / to` | `MailPerson / MailPerson[]` | – | { id, name, avatar?, email? } – the sender and the people it goes to at first; click one for their email |
| `contacts` | `MailPerson[]` | – | People to pick from when you click Add – listed below the email field |
| `writing` | `boolean` | – | While true the agent writes the subject and the lines in; turning it on again starts over |
| `speed` | `number` | – | Milliseconds per letter – 26 by default |
| `onWritten` | `() => void` | – | Every line is written |
| `agent` | `{ id, name, color? }` | – | The agent that writes – its pixel mark comes from the id, blue by default |
| `activity` | `string` | – | What the agent does while it writes – "Writing…" by default |
| `model / models` | `MailModel / MailModel[]` | – | { name, logo? } – the model it writes with, and the ones to pick from |
| `onModelChange` | `(model) => void` | – | Another model was picked |
| `onDraft` | `() => void` | – | Draft with AI was clicked – usually sets writing again |
| `onChange` | `({ subject, text }) => void` | – | Every edit of the subject or the text; pills come back as {name} |
| `onRecipientsChange` | `(to) => void` | – | Someone was added or removed |
| `onAttach` | `(files: File[]) => void` | – | Files picked with the paperclip |
| `onSend` | `(mail) => void` | – | { subject, text, to, model, files } – Send was clicked |
| `onDiscard` | `() => void` | – | Discard was clicked – the subject, the text and the files are emptied |
| `className` | `string` | – | An extra class on the root |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- The card is a section named "Compose email"; the message is a multi-line textbox once the agent is done, marked aria-busy while it writes
- The agent's activity is a status, so screen readers hear what it does; Send stays disabled while it writes
- People are buttons that open their card; the × to remove one shows on hover and on keyboard focus
- Add opens a dialog with a combobox: arrows move through the people, Enter adds a typed email (or several, split by commas) and closes, Escape closes and focus goes back to Add
- The model menu is a menu of radio items with arrow keys and Escape; a focus ring shows only for the keyboard

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
