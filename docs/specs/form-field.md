# Form Field

The frame around any control – label with a required mark or Optional, a hint, an error in its place and a count, all wired up with ids and aria

- Slug: `form-field`
- Section: Inputs
- Public reference: https://www.affectui.com/components/form-field
- License of the reference: Free public docs

## When to use

- Any control that needs a label, a hint and an error but doesn't draw them itself: a plain <input> or <select>, a Number Input without its own label, a slider, a radio group, your own picker
- Forms that mix controls – every label, hint and error sits at the same distance and looks the same, whatever is inside

## When not to use

- Around a Text Field, Text Area or Select that already has its label, hint and error – pass those props to them instead
- A single checkbox or switch – their own label and description sit next to them (Checkbox, Switch)
- Grouping several fields under one heading – use a <fieldset> with a <legend>

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `ReactNode` | – | Shown above the control; a <label> tied to it, so a click focuses it |
| `hint` | `ReactNode` | – | A quiet line under the control – the error takes its place while there is one |
| `error` | `ReactNode` | – | Shows the message where the hint was and sets aria-invalid on the control; true marks it invalid without a line |
| `required` | `boolean` | `false` | A quiet * after the label and aria-required on the control; native inputs, selects and textareas also get required |
| `optional` | `boolean` | `false` | "Optional" next to the label – for forms where most fields are required |
| `counter` | `ReactNode` | – | At the end of the line under the control, e.g. "12/40" – linked with aria-describedby |
| `disabled` | `boolean` | `false` | Dims the whole field and passes disabled to the control |
| `htmlFor` | `string` | – | The control's id – by default it keeps its own id or gets one made up |
| `children` | `ReactElement \ | (field) => ReactNode` |  |
| `...div props` | `ComponentProps<"div">` | – | className, style, ref and the rest go on the wrapper |

## Keyboard

- Tab: Goes straight to the control – the label, hint and count aren't stops

## Accessibility

- The label is a real <label for>, so clicking it focuses the control and screen readers read it as the control's name
- The hint, the error and the count are linked with aria-describedby (added to any the control already has); an error sets aria-invalid and is announced politely when it appears
- A <div role="radiogroup"> or similar, which a <label> can't name, gets aria-labelledby pointing at the label; in the function form, use labelId
- The * is hidden from screen readers – aria-required says it instead
- dir="auto" on the message, so Arabic or Hebrew text reads the right way

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
