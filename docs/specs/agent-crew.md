# Agent Crew

A lead and its sub-agents as one live tree of cards – each card shows what the agent does right now, its context and tools, with handoffs running along the connectors

- Slug: `agent-crew`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-crew
- License of the reference: Pro public docs; source not used

## When to use

- A multi-agent run where every agent should stay in view – who works right now, who rests, who hands what to whom
- A dashboard or side panel that shows, per agent, what it's doing, how full its context is and what it was handed last
- Watching several projects' crews from one place – switch between them and step in where an agent needs you

## When not to use

- Agents that come and go, with cost, time and approvals per card – use Agent Tree
- One agent's steps – use Agent Trail
- A full conversation between agents – use Collaboration Stream

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `root` | `CrewAgent` | – | The lead – its children sit side by side below it, their children hang under them as smaller cards |
| `CrewAgent.status` | `"active" \ | "idle" \ | "paused" \ |
| `CrewAgent.activity` | `string` | – | One line – what it's doing, or resting, what it did last |
| `CrewAgent.context / contextLimit` | `number / number` | – | How full its context window is (0–1), as a thin bar in the agent's color – orange from 80%, red from 95% – and its size in tokens for "136k / 200k" |
| `CrewAgent.model / tools / last` | `string / { logo, name }[] / { from, text }` | – | The model under its name, the tools as small tiles (by name in the details) and the last thing it was handed |
| `CrewAgent.task / modelLogo / started / ended / cost` | `string / ReactNode / number / number / number` | – | In the details a click opens, as wide as the card: what it was asked, its model with the maker's logo, its usage (time – counting while it works – cost and tokens), its tools by name and the last thing it was handed |
| `CrewAgent.logo` | `ReactNode` | – | A mark instead of its pixel pattern |
| `handoffs` | `{ id, from, to, label? }[]` | – | Each new id runs a light along the connectors – through the agents between them – and the card it reaches lights up: a Gradient Floor in that agent's color rises from the edge it came in by and fades. The ones there on mount don't run |
| `title` | `string` | – | The header's name, with how many agents work, need you and how many there are |
| `projects / project / onProjectChange` | `{ id, name, working?, needsYou? }[] / string / (id) => void` | – | A project switcher takes the title's place, top left – each project with how many of its agents work or need you. Pass the chosen project's crew as root: its cards rise in and the connectors draw themselves |
| `onSteer` | `(agent, action, message?) => void` | – | Adds steering to the details: Message (a short instruction) always, Pause and Stop while it works, Resume when paused, Approve / Decline when it needs you, Retry when it failed – update the agent from your data |
| `onSelect` | `(agent) => void` | – | A click or Enter on a card – its details open as well |
| `formatCost` | `(amount) => string` | `dollars` | Formats the cost in the details – "$0.52", "<$0.01" |
| `className` | `string` | – | Extra class on the root – set the color variables on it |

## Keyboard

- Tab: Moves into the crew – one stop for all cards – then to the project switcher
- ← / → / ↑ / ↓: Walks the cards
- Home / End: The lead, the last card
- Enter / Space: Opens or closes the card's details
- Esc: Closes the message field, then the details – focus goes back to the card
- ↑ / ↓ / Enter: In the project switcher: picks a project; Esc closes it

## Accessibility

- A tree; every card is named with its status, activity and context – "Coder: Working, Editing cart.ts, context 38%" – and says it opens a dialog
- The details are a dialog named after the agent; its close button, the steering buttons and the message field are reachable by Tab
- The project switcher is a button with a listbox; the current project is marked as selected
- A polite live region reads each handoff and each steering action – "Lead handed to Coder: Guard empty carts", "Paused Coder"
- Focus rings show for the keyboard only, in light and dark; the message field firms its edge instead of a ring

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
