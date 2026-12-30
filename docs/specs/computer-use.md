# Computer Use

An agent working in a browser while you watch – its cursor glides from field to field, the step it is on shimmers below, and Take over hands you the screen

- Slug: `computer-use`
- Section: Agents
- Public reference: https://www.affectui.com/components/computer-use
- License of the reference: Pro public docs; source not used

## When to use

- Letting people watch an agent that works in a browser or on a desktop – it clicks, types and picks, step by step
- A computer-use or browser agent product, an AI QA tool or an assistant that fills in forms on someone's behalf
- Giving people a way to step in: Take over pauses the agent, Hand back lets it carry on

## When not to use

- Several people or agents working in one document – use Agent Cursors
- An agent that only asks before risky actions, without a screen – use Approval Gates
- Correcting an agent's plan while it runs – use Agent Steering

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `agent` | `{ id?: string; name: string; color?: string }` | `{ name: "Browser agent" }` | The agent – its id sets its pixel mark, its name sits on the cursor; color tints the mark and the pointer |
| `model` | `{ name: string; logo?: ReactNode }` | – | The model it runs on, next to the agent's name, with its maker's logo in front |
| `url` | `string` | – | The page's address in the address bar |
| `steps` | `UseStep[]` | – | The steps: id, label, and optionally detail and kind (open, click, type, select, scroll, wait, check) for the icon |
| `current` | `number` | – | Index of the step running now – steps.length when all are done |
| `status` | `"running" \ | "done" \ | "failed"` |
| `cursor` | `{ x: number; y: number; click?: number }` | – | Where the pointer is, in % of the page; a new click number presses it in |
| `control` | `"agent" \ | "you"` | `"agent"` |
| `onTakeOver` | `() => void` | – | Shows Take over while the agent works |
| `onHandBack` | `() => void` | – | Shows Hand back while you have the screen |
| `children` | `ReactNode` | – | The page – a screenshot, an image or your own markup; it fills the window at 2:1 (16:10 in narrow cards) |
| `title` | `string` | `"Computer use"` | Read to screen readers as the section's name |
| `className` | `string` | – | Extra class on the outer element |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- The badge is a polite live region: screen readers hear Working, You're in control, Done or Stopped
- All steps are in a list for screen readers, each with done, in progress, paused or stopped – on screen only the current one shows
- The cursor and its name tag are decorative and hidden from screen readers
- Take over and Hand back are real buttons with a keyboard focus ring; nothing is told by color alone

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
