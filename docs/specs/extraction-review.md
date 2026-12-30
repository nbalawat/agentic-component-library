# Extraction Review

Checking what an agent pulled out of documents – every field shows where it came from, and a wrong lookup becomes a failure case the agent learns from

- Slug: `extraction-review`
- Section: Agents
- Public reference: https://www.affectui.com/components/extraction-review
- License of the reference: Pro public docs; source not used

## When to use

- Letting people check what an agent pulled out of emails, chats or contracts before it goes anywhere
- Showing where every value came from – the words in the input, or the system the agent looked it up in and the call it made
- Turning a wrong value into a failure case with a lesson, so the agent doesn't make the same mistake twice

## When not to use

- Only showing the extraction, without checking it – use Source Map
- Approving an agent's actions before they run – use Approval Gates
- Scoring a model against a test set – use an eval view

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `docs` | `ReviewDoc[]` | – | Source Map's documents – { id, title, text, fields, source?, meta?, short? }; short names the tab |
| `docs[].fields[].from` | `FieldOrigin` | – | { source, logo?, call?, record? } – where the agent looked a value up that isn't in the text |
| `model` | `{ id, name, subtitle? }` | – | The agent that reads them – its pixel mark comes from id |
| `cases` | `FailureCase[]` | – | { id, field, source, wrong, right?, reason, lesson, logo?, avoided? } – failure cases saved before |
| `reasons` | `{ label, lesson(field, source) }[]` | – | What can go wrong – Wrong record, Out of date and Misread by default |
| `onSaveCase` | `(case, doc) => void` | – | Called when a failure case is saved – send it to the agent's memory |
| `initialDoc` | `string` | – | The document open at first – the first by default |
| `initialField` | `string` | – | The field open at first – by default the selection follows the fields as they fill |
| `className` | `string` | – | An extra class on the root |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- The documents are buttons in a list, the open one marked as current
- Each field is a pressed-state button named with its value and where it came from; the card beside it is announced as it changes
- Mark as wrong opens a form with a labelled input and the reasons as a radio group; Escape closes it and focus goes back to Mark as wrong; once saved, back to the field in the map
- The failure cases are a list you can reach with Tab and scroll; each row's lesson is in its title
- A focus ring shows only for the keyboard – the right-value input only firms up its edge

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
