# Repo Map

A codebase as a treemap with coding agents working on it – every file a tile as large as its lines, each agent hopping from file to file and coloring what it edits

- Slug: `repo-map`
- Section: Agents
- Public reference: https://www.affectui.com/components/repo-map
- License of the reference: Pro public docs; source not used

## When to use

- Coding agents working on one codebase – which files each one is in, what it changed and where they get in each other's way
- A run's footprint at a glance: the map fills with each agent's color as it works
- Spotting two agents editing the same file before their changes collide

## When not to use

- What fills one agent's context window – use Context Map
- A branch's commits one after another – use Commit Trail
- Changes as lines of code – use a diff view such as Diff Timeline

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `files` | `RepoFile[]` | – | Every file – { path, lines, edits? }. The folder in its path groups it, its lines are its area; a path given twice shows once |
| `edits` | `{ agent, added?, removed? }[]` | – | Per file, oldest first – who changed it and how much. The last one's agent tints the file; the tile shows +added −removed |
| `agents` | `RepoAgent[]` | – | The agents – { id, name, color?, file?, action?, task? }. Each is its pixel mark in a color of the palette (blue when it works alone), sitting on the file it is at |
| `action` | `"edit" \ | "read"` |  |
| `title / branch` | `string` | – | The repo's name and its branch, in the bar |
| `depth` | `number` | – | How many folder levels group the files – 2 by default (src/components, src/lib …) |
| `className` | `string` | – | Extra class on the root – set the color variables on it, e.g. --ui-rpm-height |

## Keyboard

- Tab: The agents in the bar, then one stop for the map
- ← / → / ↑ / ↓: Walk the files, folder by folder – each shows its card
- Home / End: First or last file
- Enter / Space: On an agent: keeps its files clear and fades the rest
- Esc: Hides the file's card, or clears the agent you look at

## Accessibility

- Every file reads its path, its lines, who is in it and who changed what – "src/lib/session.ts, 240 lines, conflict, Auth agent and UI agent editing"
- The agents in the bar are toggle buttons (aria-pressed) that say how many files each touched
- A polite live region says when an agent moves to another file
- Focus rings show for the keyboard only (:focus-visible), inside the tiles so the map never cuts them

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
