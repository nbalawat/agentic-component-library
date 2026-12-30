# Threat Model

Where an agent's data goes, as a data-flow diagram with trust boundaries – every flow says what it carries, and personal data leaving unredacted turns red with its fix

- Slug: `threat-model`
- Section: Agents
- Public reference: https://www.affectui.com/components/threat-model
- License of the reference: Pro public docs; source not used

## When to use

- Showing where an agent's data goes – who and what it talks to, and which flows leave your cloud
- Security and privacy reviews of an agent: every flow says what it carries, whether it's encrypted and whether personal data is redacted
- Looking at one part on its own – click a card for everything that goes in and out of it
- Pointing at the risky flows – a red square with the risk and its fix, and Mark fixed once it's dealt with

## When not to use

- The steps of one run over time – use Trace Waterfall or Agent Timing
- Which MCP servers and tools an agent can reach – use Agent Graph
- Policies an agent's actions are checked against – use Guardrail Funnel

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | – | What's modelled – names the diagram for screen readers |
| `nodes` | `ThreatNode[]` | – | { id, name, detail?, kind, col, row, photo?, logo?, color?, tags? } – white cards on a grid (halves are fine), each with a small tile: kind "person" shows the photo or a letter, "agent" the agent's pixel mark in color, "service" its logo, "store" a database glyph (or a logo); detail is the line under the name; the lower row shows tags (up to three short facts like "eu-west-1" or "PCI DSS"), PII when personal data reaches it, and how many flows touch it – or its open risks in red or amber |
| `boundaries` | `ThreatBoundary[]` | – | { id, label, nodes } – trust boundaries, drawn as quiet gray areas around their nodes with the label as a tag on top. A flow between two boundaries crosses them – its card says which |
| `flows` | `ThreatFlow[]` | – | { id, from, to, label, data?, encrypted?, redacted?, risk? } – soft connectors with a port at each end and an icon on a small filled square in the middle – a lock when encrypted, a warning when it's a risk – whose label shows as a tooltip on hover or focus. data is "pii", "secret", "internal" (default) or "public"; encrypted adds a lock; risk { level: "high" |
| `trace` | `string[]` | – | Flow ids in the order a request takes them – traced one by one, again and again. Default: every flow in order |
| `pace` | `number` | – | Milliseconds per flow while tracing – default 1300 (500–4000) |
| `onResolve` | `(flowId: string) => void` | – | Called when a risk is marked fixed in its card |
| `className` | `string` | – | Extra class on the root – set the color variables on it, e.g. --ui-tm-bad |

## Keyboard

- Tab: Moves through the cards, then the flows' squares – each square shows its label as a tooltip
- Enter / Space: On a card: opens its card below it – boundary, personal data, facts and every flow in and out, each opening that flow. On a square: opens the flow's card – route, boundary, encryption, personal data, the risk with its fix and Mark fixed. Opened by keyboard, the focus moves into the card, so Tab reaches its rows and buttons next
- Esc: Closes the open card and puts the focus back on the card or square that opened it

## Accessibility

- Every flow's square is a button that reads what travels, from where to where, and its risk
- Every card is a button that reads its name, what it is, how many flows touch it and its open risks
- The info cards are dialogs labelled with the card or flow; the tracing holds while one is open
- A polite live region (not shown) says which flow is being traced and its risk
- Focus rings show for the keyboard only (:focus-visible); after Mark fixed the focus stays in the card
- Names in any script keep their own direction – the route always reads sender → receiver, also in RTL

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
