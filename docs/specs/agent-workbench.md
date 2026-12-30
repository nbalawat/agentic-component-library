# Agent Workbench

One agent at work: the person who asked, the agent with a work area, the files it was given and its tools as cards, joined by soft connectors with a light on the one in use

- Slug: `agent-workbench`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-workbench
- License of the reference: Pro public docs; source not used

## When to use

- Showing one agent at work on one request: who asked, what it reads, which tools it calls and what it does right now
- An assistant that works across a person's apps – mail, calendar, files – where people should see what it touches
- A live view next to a chat, or a still picture of how an agent is wired up

## When not to use

- Many agents handing work to each other – use Agent Crew or Agent Tree
- What an agent remembers and every tool it can reach – use Memory Graph
- Each tool call with its input and output – use Agent Tool Calls

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `user` | `{ name, message, photo?, avatar? }` | – | Who asked, on the left – their photo URL shown round beside the name (avatar takes your own node instead), and their message; without a photo, or if it doesn't load, the person's full mark |
| `agent` | `{ id, name, subtitle?, details? }` | – | The agent in the middle – its pixel mark from its id, twinkling while it works; click it and its info card opens below with details, what it does now, its steps and the tools it used |
| `tools` | `WorkbenchTool[]` | – | Its tools below as cards – logo, name, what each may do and where, and what it did last; up to four, with more the last spot sums up the rest ("+3 more tools") |
| `WorkbenchTool.scope / last / when` | `string / string / string` | – | "Read & send · ryan@lumen.co", its last action and when – while it's called, what it does now shows instead |
| `WorkbenchTool.details / WorkbenchFile.details` | `{ label, value }[]` | – | Lines in the info card that opens below a tool or a file when it's clicked – a tool's card also lists what it did for this request |
| `files` | `WorkbenchFile[]` | – | What it was given, on the right under a macOS folder – name, logo and a short meta like "48 KB"; up to four, then "+N more"; a file without a logo gets a plain page |
| `steps` | `WorkbenchStep[]` | – | What it did and does, oldest first – the last three show in its work area, newest on top |
| `WorkbenchStep.at / running` | `string / boolean` | – | Where it reaches – a tool id, "files" or "user" – and whether it still runs; the running step's line carries the light |
| `reading` | `string` | – | The id of the file it reads right now – lit up in the list |
| `done` | `boolean` | – | Finished – the status says Done and nothing runs |
| `title` | `string` | – | The section's accessible name |
| `className` | `string` | – | Extra class on the root – set the color variables on it |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- The work area is a list with a polite live region – each new step is read as it comes in
- Every card is plain text and logos marked decorative; the connectors and their dots are hidden from screen readers
- Status is said in words – Working, Done, Calling, Used, Ready – never by color alone
- The agent, every tool and every file is a button with its name and "details" – Enter or Space opens its info card, aria-expanded says it's open
- One info card at a time; clicking it again, clicking outside or Esc closes it, and Esc puts focus back on the button
- A focus ring shows only for the keyboard

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
