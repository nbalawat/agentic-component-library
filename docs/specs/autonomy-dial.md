# Autonomy Dial

How much an agent may do on its own – a three-stop dial, and its real actions gliding between “Runs on its own” and “Asks you first”, with a lock for what always asks

- Slug: `autonomy-dial`
- Section: Agents
- Public reference: https://www.affectui.com/components/autonomy-dial
- License of the reference: Pro public docs; source not used

## When to use

- Settings of an agent product: how much the agent may do without asking
- Onboarding of a new agent, where people decide how much to trust it before the first run
- Anywhere a permission level is abstract – the list shows what the level actually means

## When not to use

- One decision before one action – use Approval Card
- Turning integrations on and off – use Integration Settings
- Many independent permissions with no levels – a plain list of switches is clearer

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `actions` | `AgentAction[]` | – | The agent's actions: { id, label, detail?, risk: "safe" |
| `level` | `0 \ | 1 \ | 2` |
| `defaultLevel` | `0 \ | 1 \ | 2` |
| `onLevelChange` | `(level: AutonomyLevel) => void` | – | Another level was picked |
| `pinned` | `string[]` | – | Controlled ids of actions that always ask, whatever the level |
| `defaultPinned` | `string[]` | `[]` | Starting locks when uncontrolled |
| `onPinnedChange` | `(pinned: string[]) => void` | – | A lock was set or removed |
| `title` | `string` | `"Agent permissions"` | Heading, e.g. the agent's name |
| `subtitle` | `string` | `"What it may do without asking you"` | Line under the heading |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- ← / →: Picks the previous or next level (also ↑ ↓)
- Tab: Moves from the levels to the locks of the actions
- Space: Sets or removes the focused lock

## Accessibility

- The levels are a radio group labelled "Autonomy", described by a sentence on what the chosen level means
- Both groups are labelled sections; every lock is a toggle button with aria-pressed and a label naming its action
- Every change is announced politely: the level and how many actions run on their own or ask first

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
