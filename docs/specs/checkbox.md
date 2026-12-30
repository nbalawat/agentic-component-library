# Checkbox

A real checkbox with a label and a second line, a some-of-them state for Select all, an error and a card row – the check draws itself

- Slug: `checkbox`
- Section: Inputs
- Public reference: https://www.affectui.com/components/checkbox
- License of the reference: Free public docs

## When to use

- Yes or no choices that are saved with a form: agreeing to terms, picking several items of a list, opting in
- Select all over a list – the some-of-them state shows a dash while only part of it is picked

## When not to use

- A setting that applies the moment you flip it – use the Switch
- One choice out of several – use radio buttons, the Segmented Control or the Select

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `ReactNode` | – | Shown next to the box; clicking it toggles |
| `description` | `ReactNode` | – | A quiet second line under the label, linked with aria-describedby |
| `indeterminate` | `boolean` | `false` | Some of them – a dash instead of the check; set it on a Select all whose list is partly picked |
| `error` | `ReactNode` | – | Marks it invalid (red edge, aria-invalid) and shows the message under it |
| `variant` | `"plain" \ | "card"` | `"plain"` |
| `...input props` | `ComponentProps<"input">` | – | checked, defaultChecked, onChange, name, value, required, disabled, ref – everything goes to the real checkbox |

## Keyboard

- Space: Toggles it
- Tab: Moves to the next checkbox – each one is its own stop, as with native checkboxes

## Accessibility

- A real <input type="checkbox"> inside its <label>: forms, screen readers and the some-of-them state (mixed) work as with any checkbox
- The description and the error are linked with aria-describedby; an error sets aria-invalid and is announced politely
- Group related ones in a <fieldset> with a <legend>, so the question is read with each choice
- The ring shows only under keyboard focus (:focus-visible), never after a click

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
