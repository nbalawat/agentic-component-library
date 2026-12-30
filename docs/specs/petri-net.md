# Petri Net

Agents working in parallel and waiting on each other, as a Petri net – tokens in places, steps that fire only when every input is ready, a person's step waiting for approval

- Slug: `petri-net`
- Section: Agents
- Public reference: https://www.affectui.com/components/petri-net
- License of the reference: Pro public docs; source not used

## When to use

- Agents working in parallel that have to wait for each other – who can start, what each step needs, where the run is stuck
- Showing why a step hasn't run yet: its card shows which inputs hold a token, and it only fires once all of them do
- Runs with a person in the loop – their step waits in amber until they approve

## When not to use

- Who does which step in order, lane by lane – use Handoff Swimlanes
- One agent's states and transitions – use Agent State Machine
- Steps over time with their duration – use Trace Waterfall or Agent Timing

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | – | The run's name, in the head |
| `places` | `PetriPlace[]` | – | { id, label, col, row, tokens?, kind? } – white circles with the button edge that hold tokens as small dark pixels. col and row place it on the grid (halves are fine); tokens are the ones it starts with; kind "end" draws the final place with a check once a token arrives |
| `transitions` | `PetriTransition[]` | – | { id, label, col, row, inputs, outputs, agent?, person? } – steps, drawn as cards: who does it on a tinted tile, the step, a progress circle with how many inputs hold a token (1/2 inputs) and its state. It fires when every input place holds a token: takes one from each, its agent works, puts one into every output. agent { id, name, color? } draws its pixel mark on a tile in its color; person { name, photo? } makes it a step that waits for approval |
| `run` | `(string \ | string[])[]` |  |
| `loop` | `boolean` | – | Start the run over when it's done – default true |
| `pace` | `number` | – | Milliseconds a step takes its tokens and gives them on – default 650; the agent works twice as long |
| `onFire` | `(transitionId: string) => void` | – | Called whenever a transition fires |
| `className` | `string` | – | Extra class on the root – set the color variables on it, e.g. --ui-pn-token |

## Keyboard

- Tab: Pause and Reset, then each step in turn
- Enter / Space: Opens the step's card – what it needs and gives, with Fire or Approve when it can fire; Esc closes it

## Accessibility

- Every step is a button that reads its name, who does it and its state – can fire, waiting for approval, working, fired or waiting for inputs
- Every place has a title with its name and how many tokens it holds
- A polite live region (not shown) says which step is working, who is awaited, and what just fired
- Focus rings show for the keyboard only (:focus-visible)

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
