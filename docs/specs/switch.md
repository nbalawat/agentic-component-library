# Switch

On or off for things that apply right away – label and second line, at the start or across a settings row, a thumb that stretches as you press it

- Slug: `switch`
- Section: Inputs
- Public reference: https://www.affectui.com/components/switch
- License of the reference: Free public docs

## When to use

- Settings that apply the moment you flip them: notifications, features, a mode
- Settings rows with the label on the left and the switch on the right – placement="end"

## When not to use

- Choices that are saved later with a form, or agreeing to something – use the Checkbox
- More than two states – use the Segmented Control or the Select

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `ReactNode` | – | Shown next to the switch; clicking it toggles |
| `description` | `ReactNode` | – | A quiet second line under the label, linked with aria-describedby |
| `placement` | `"start" \ | "end"` | `"start"` |
| `size` | `"sm" \ | "md"` | `"md"` |
| `...input props` | `ComponentProps<"input">` | – | checked, defaultChecked, onChange, name, disabled, aria-label, ref – everything goes to the real input |

## Keyboard

- Space: Turns it on or off
- Tab: Moves to the next control

## Accessibility

- A real checkbox with role="switch": screen readers say on and off, and forms send it like a checkbox
- The label is tied to it, so clicking the text toggles too; the description is linked with aria-describedby
- Without a visible label, pass aria-label
- The ring shows only under keyboard focus (:focus-visible), never after a click

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
