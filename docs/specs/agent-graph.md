# Agent Graph

Agents and the tools they call as a living network – a pulse along the link for every call and its answer, and agents that turn amber when they need you

- Slug: `agent-graph`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-graph
- License of the reference: Pro public docs; source not used

## When to use

- A live overview of a multi-agent system: which agents run, which tools and data sources they call, and how busy each link is
- Spotting at a glance who waits for you, which call failed and where the traffic (and the cost) goes
- A hero or status view next to a log or a chat – click a node to see what it does and its latest calls

## When not to use

- Who started whom, with status and cost per sub-agent – use Agent Tree
- When things happened, in time order – use Agent Lanes
- One agent's single tool call in detail – use Tool Call Card
- Graphs with dozens of agents – the orbits are made for a handful of agents and up to a dozen tools

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `nodes` | `GraphNode[]` | – | { id, name, kind, short?, icon?, detail?, status?, doing?, cost?, lead? } – every agent, tool and user; pass the whole list each time, ids keep nodes in place and new ids grow in |
| `kind` | `"agent" \ | "tool" \ | "user"` |
| `status` | `"idle" \ | "working" \ | "waiting" \ |
| `short` | `string` | – | Per node – a shorter label for narrow containers, e.g. "Search" |
| `icon` | `ReactNode` | – | Per node – a logo or mark; defaults to the initials (a person for the user) |
| `detail / doing` | `string` | – | Per node – the model or what a tool is (under the agent's name and in its card), and what it is doing right now (in its card) |
| `cost` | `number` | – | Per node – what it has cost so far; the bar sums all nodes |
| `lead` | `boolean` | `first agent` | Per node – the agent in the middle |
| `calls` | `GraphCall[]` | `[]` | { id, from, to, at, status?, label?, ms? } – recent calls, newest last. A new id sends a pulse from → to; when its status turns "ok" the answer travels back as a hollow dot, "error" comes back red and flashes the link. Calls also create the links they need |
| `edges` | `[string, string][]` | `[]` | Links that are always there, even before their first call |
| `now` | `number` | `Date.now()` | The clock for calls per minute and link heat – without it the graph ticks every second |
| `heatWindow` | `number` | `20000` | How far back (ms) calls count towards a link's thickness – the busiest link is about 4px, a quiet one 1.25px |
| `onSelect` | `(node: GraphNode \ | null) => void` |  |
| `height` | `number` | `fits the width` | Fixed height of the graph in px – by default 0.6 × the width (360–520px) when wide, 1.2 × when narrow |
| `formatCost` | `(amount: number) => string` | `dollars, e.g. "$0.42"` | Formats every cost |
| `title` | `string` | `"Agent graph"` | Heading of the bar |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Moves between the nodes (and the "needs you" / "failed" chips); a focused node lights up its neighbourhood
- Enter / Space: Opens or closes the focused node's card
- Esc: Closes the card and returns focus to its node

## Accessibility

- Every node is a button labelled with its name, kind, status, what it does and its calls in the last minute; aria-expanded tells whether its card is open
- The card is a dialog; its close button takes focus, Esc closes it
- A visually hidden list gives the same picture as text: every node, its status, whom it called how often in the last minute and its cost
- "needs you" and "failed" chips sit in a polite live region, so a waiting or failed agent is announced
- Status is never color alone: waiting and failed agents get a badge (clock, exclamation mark) and a text line under the name

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
