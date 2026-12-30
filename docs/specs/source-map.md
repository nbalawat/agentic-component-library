# Source Map

What a model pulled out of a document, with a line from every typed field to the words it came from – and "Not in input" where it would otherwise have to guess

- Slug: `source-map`
- Section: Agents
- Public reference: https://www.affectui.com/components/source-map
- License of the reference: Pro public docs; source not used

## When to use

- Showing what a model pulled out of an email, a chat or a contract, and where in the text each value stands
- Extraction people have to trust – invoices, orders, contracts – where every value should point back to its words
- Making "no guessing" visible: a field the text doesn't hold says Not in input instead of a made-up value

## When not to use

- Showing how a decision turns into an action, with rules in between – use Decision Loop
- Sending requests to the agents that handle them – use Agent Router
- Citing sources under an answer in a chat – use a citations or sources list

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `docs` | `SourceDoc[]` | – | { id, title, text, fields, source?, meta? } – shown one after another |
| `docs[].fields` | `SourceField[]` | – | { id, label, type, value?, quote?, from?, flag? } – a quote that isn't in the text, or none, shows Not in input – unless from says where the agent looked it up |
| `docs[].fields[].from` | `FieldOrigin` | – | { source, logo?, call?, record? } – the system the agent looked the value up in, the call it made and what came back |
| `docs[].fields[].flag` | `{ fixed? }` | – | Marked wrong by a person – the value is struck through, the right one shows beside it |
| `model` | `{ id, name, subtitle? }` | – | The model that reads them – its pixel mark comes from id |
| `autoPlay` | `boolean` | – | Fills the fields and moves on to the next document by itself – on by default; reduced motion shows them all |
| `selected` | `string \ | null` |  |
| `onSelect` | `(field, doc) => void` | – | A click on a field – makes the fields buttons you can pick |
| `onFill` | `(count, doc) => void` | – | Each time a field fills – how many are there now, so a panel beside it can follow along |
| `className` | `string` | – | An extra class on the root |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- Each field is a button named with its key, its value and where it came from – "due_date: 2026-12-15, from the input", "account_id: ACME-0042, looked up in CRM" – or "not in input"
- With onSelect the fields are pressed buttons – the picked one says so
- Focusing a field lights its words and its line like pointing at it, and a long text scrolls them into view
- A long document's text is a scroll area of its own you can reach with Tab
- Pause stops the loop; paused, Previous and Next step through the documents
- Once a document is read it's announced – "Invoice INV-20418: 5 of 6 fields found in the input"
- A focus ring shows only for the keyboard

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
