# Diff Timeline

What an agent changed in a pull request, edit by edit – lines added and removed as two lines laid over each other, a diff bar per file, and every edit's diff on hover

- Slug: `diff-timeline`
- Section: Agents
- Public reference: https://www.affectui.com/components/diff-timeline
- License of the reference: Pro public docs; source not used

## When to use

- Showing what a coding agent did to a pull request – live while it works, or as a replay afterwards
- Review screens where people want to see when the big changes happened and which files they touched

## When not to use

- Hundreds of edits or files – the rows get too thin; group them by folder first
- Comparing more than one agent – this shows one run

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `agent` | `{ id: string; name: string }` | – | The agent – its id gives it its own pixel mark |
| `context` | `string` | – | Quiet text after the name, e.g. the pull request |
| `edits` | `DiffEdit[]` | – | Every edit: at (seconds), file, added, removed and optional diff lines. The scales come from all of them, so nothing rescales while the run plays |
| `elapsed` | `number` | `the last edit` | Seconds since the run started – later edits stay hidden |
| `live` | `boolean` | `false` | Still writing: the mark twinkles, the line ends glow and the status names the file |
| `duration` | `number` | `the run, rounded up to a minute` | Length of the time axis in seconds |
| `maxRows` | `number` | `7` | File rows shown before the list scrolls – the card keeps one height however many files the run touches |
| `className` | `string` | – | Extra class on the card |

## Keyboard

- Tab: Focus the chart
- ← / →: Step to the previous or next edit
- Home / End: First or last edit
- Esc: Close the edit

## Accessibility

- The chart is one focusable group, readable edit by edit with the arrow keys
- Hovering a file row marks its edits on the chart's baseline
- The open edit is a polite live region: file, time, totals and the changed lines are read out
- The status line is live too, so the file the agent is on is announced while it works

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
