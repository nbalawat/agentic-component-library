# Conflict Radar

Agents on their own branches at once, and where they collide – a row per file, a column per agent, each one's way in a sentence to pick from, and Merge once all are settled

- Slug: `conflict-radar`
- Section: Agents
- Public reference: https://www.affectui.com/components/conflict-radar
- License of the reference: Pro public docs; source not used

## When to use

- Several coding agents work on their own branches of the same repo at once, and people need to see where they overlap before anything is merged
- Agents came up with different ways to solve the same thing and someone has to pick one

## When not to use

- When the agents try the same task and the best one simply wins – use Parallel Attempts
- When the timeline matters – use Agent Lanes
- For a single agent's changes – use Agent Ledger

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `agents` | `RadarAgent[]` | – | One column each: name, model or branch, a mark, and whether it's still working |
| `files` | `RadarFile[]` | – | One row each, with every agent's edit – the lines it changes, whether it's still writing, and for conflicts its way in one sentence |
| `title` | `string` | `"Parallel work"` | Heading in the bar |
| `resolved` | `Record<string, string>` | – | The agent picked per conflicting file – leave it out and the component keeps the picks itself |
| `onResolve` | `(path: string, agentId: string) => void` | – | A way was picked for a conflict |
| `onMerge` | `() => void` | – | Merge was clicked – it's only enabled once every conflict is settled and every agent is done |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Moves through Merge, the conflicting files and the ways to settle the one in focus
- Enter / Space: On a conflicting file: shows its ways below; on a way: keeps it

## Accessibility

- The grid is a table with the agents as column headers; every cell says who changed the file and whether it was kept
- Conflicts and settled files are named in text, not only by color
- The ways to settle a conflict are a radio group
- The comparison is a polite live region, so the next conflict is announced when it comes into focus

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
