# Text Field

One input for every form – label, hint and error in place, prefix and suffix, clear, show-password and copy buttons, a character count

- Slug: `text-field`
- Section: Inputs
- Public reference: https://www.affectui.com/components/text-field
- License of the reference: Free public docs

## When to use

- Every single-line field in a form: names, emails, URLs, amounts, search, passwords, API keys
- Settings pages, sign-up and onboarding – one field everywhere, so all your screens look and behave the same

## When not to use

- Longer text over several lines – use a textarea
- Picking from a fixed list – use Combobox or a select
- Short verification codes – OTP Input reads and pastes them better

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `ReactNode` | – | Shown above the field; clicking it focuses the input |
| `hint` | `ReactNode` | – | A quiet line under the field – the error takes its place while there is one |
| `error` | `ReactNode` | – | Marks the field invalid (red edge and a faint red fill, aria-invalid) and shows the message where the hint was |
| `prefix` | `ReactNode` | – | Text or a 16px icon inside the field before the value – e.g. "https://" or a search icon |
| `suffix` | `ReactNode` | – | Text or an icon after the value – e.g. ".acme.app", "USD" or "%" |
| `size` | `"sm" \ | "md" \ | "lg"` |
| `optional` | `boolean` | `false` | Adds "Optional" next to the label |
| `clearable` | `boolean` | `false` | A small × (and Esc) that empties the field while it has a value; onChange fires as if the user had deleted the text |
| `copyable` | `boolean` | `false` | A copy button that turns into a green check – pair it with readOnly for keys, links and IDs |
| `counter` | `boolean` | `false` | Shows "12/40" under the field, red once a prefilled value is over the limit; needs maxLength |
| `type` | `string` | `"text"` | Any input type – "password" adds a show/hide button, "search" drops the browser's own × |
| `onClear` | `() => void` | – | Called after the × emptied the field |
| `inputClassName` | `string` | – | Extra class on the input itself, e.g. a monospace font |
| `className` | `string` | – | Extra class on the wrapper |
| `...input props` | `ComponentProps<"input">` | – | Everything else – value, defaultValue, onChange, name, placeholder, required, disabled, readOnly, maxLength, autoComplete, ref – goes to the input |

## Keyboard

- Tab: Moves into the field, then to its show-password or copy button – the × stays out of the way, Esc does its job
- Esc: Empties a clearable field and keeps the caret in it
- Enter / Space: On a button: shows or hides the password, or copies

## Accessibility

- A real <input> with a <label> tied to it – works with forms, autofill, password managers and screen readers
- The hint and the error are linked with aria-describedby; an error sets aria-invalid and is announced politely when it appears
- Clear, show password and copy are labelled buttons; the reveal button reports its state with aria-pressed and "Copied" is announced
- Without a label, a text placeholder becomes the field's accessible name – better still, pass aria-label
- Focus darkens the edge a step – no ring, the caret shows where you are; the buttons get a clear outline under keyboard focus. Need a stronger focus edge? Override --ui-tf(c)-edge-focus / --ui-tfc-shadow-focus
- dir="auto" on the value and the message, so Arabic or Hebrew text reads the right way in any form; prefix, suffix and buttons follow the page direction

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
