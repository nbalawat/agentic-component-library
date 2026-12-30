# Stepper Form

A multi-step flow for onboarding and setup – steps that fill and check off, sliding steps, a card that morphs to each step, inline validation and a success state

- Slug: `stepper-form`
- Section: Inputs
- Public reference: https://www.affectui.com/components/stepper-form
- License of the reference: Pro public docs; source not used

## When to use

- Onboarding, checkout or setup wizards where one long form would feel like too much at once
- Flows whose later steps depend on earlier answers, ending in a review before anything is created

## When not to use

- Two or three fields – a single form is faster
- Settings people jump around in freely – use tabs or sections instead

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `steps` | `Step<V>[]` | – | { id, title, heading?, description?, render(ctx), validate?(values) } – render gets values, setValues, errors, goTo and next; validate returns messages by field name |
| `initialValues` | `V` | – | Values shared by all steps, so Back and Edit keep what was entered |
| `onComplete` | `(values: V) => void \ | Promise<void>` |  |
| `initialStep` | `number` | `0` | Index of the first step shown |
| `step` | `number` | – | Controlled step index; pair with onStepChange |
| `onStepChange` | `(step: number) => void` | – | Called whenever the step changes |
| `submitLabel` | `string` | `"Finish"` | Label of the button on the last step |
| `submittingLabel` | `string` | `"Creating…"` | Label while onComplete runs |
| `success` | `(values: V, reset: () => void) => ReactNode` | – | Replaces the steps once done – StepperSuccess gives the popping check, a heading and a line |
| `className` | `string` | – | Extra class on the root |
| `StepperField` | `{ name, label, hint?, optional?, children }` | – | Label, control and inline message for the field name in validate; the control shakes when Continue finds a problem |
| `StepperInput` | `InputHTMLAttributes & { prefix? }` | – | A text field wired to its StepperField; prefix shows fixed text like "acme.app/" |
| `StepperTags` | `{ value, onChange, validate?, max?, placeholder? }` | – | Entries as chips – emails by default; Enter, comma or a pasted list add, × or Backspace remove |
| `StepperChoices` | `{ value, onChange, options, label }` | – | Selectable cards { value, title, aside?, description?, badge? } as a radio group with a gliding ring |
| `StepperReview` | `{ rows, onEdit? }` | – | A summary { label, value, step? } – rows with a step get an Edit link (pass goTo) |

## Keyboard

- ↵: Continues (in a chip field: adds the typed entry first, Continue when it's empty)
- Tab: Moves through the fields, then Back and Continue
- ← / →: In the plan cards: moves and selects; ↵ picks and continues
- , / ⌫: In a chip field: comma adds, Backspace in the empty field removes the last chip

## Accessibility

- The steps are an ordered list with aria-current="step"; finished steps are buttons that jump back
- On narrow screens the list stays for screen readers while the compact "Step 2 of 4" text shows on screen
- The new step's first field (or its heading) gets the focus; after a failed Continue the first invalid field does
- Fields carry aria-invalid and point to their message with aria-describedby; "Step 2 of 4: Team" and errors are announced in a polite live region
- Continue looks dimmed while the step isn't valid but still answers, so keyboard and screen reader users hear what's missing

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
