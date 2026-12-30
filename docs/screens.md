# Screens

Owned React 18 compositions of the 69 screens listed on the public Affect UI docs. Affect UI is a behavior reference only. These screens take plain data props. They do not fetch or own a run.

Frozen from:

- https://www.affectui.com/llms.txt
- https://www.affectui.com/llms-full.txt
- Sidebar of https://www.affectui.com/components/agent-tree

Count: **69**.

## Public-doc gaps

- Every public screen page listed in `llms.txt` returned HTTP 200 during this freeze.
- Pro source, registry JSON, and usage snippets stay gated. Specs come from public pages and `llms-full.txt`.
- Reference screens require React 19. This library stays on React 18.
- `llms-full.txt` omits a Keyboard section for: AI Chat / Agents, AI Chat / Run, AI Chat / Start, Analytics, App Shell Flat, App Shell Floating, App Shell Island, CRM, Evals, Folders / Detail, Folders / Overview, Integrations, Onboarding, Onboarding / Brand, Onboarding / Ready, Onboarding / Tone, Onboarding / Website, Settings / Billing, Settings / General, Settings / Models, Settings / Notifications, Settings / Preferences, Settings / Privacy, Settings / Profile, Settings / Security, Settings / Teams.
- Live Pro previews were not used as source. Owned screens match the public name, summary, props, and accessibility notes.

## Frozen list

1. [Accounts / Database](#accounts-database) — `accounts-database`
2. [Agent / Activity](#agent-activity) — `agent-activity`
3. [Agent / Agents](#agents) — `agents`
4. [Agent / Coordination](#agent-coordination) — `agent-coordination`
5. [Agent / Decisions](#decisions) — `decisions`
6. [Agent / Executions](#agent-executions) — `agent-executions`
7. [Agent / Guardrails](#agent-guardrails) — `agent-guardrails`
8. [Agent / HQ](#agent-hq) — `agent-hq`
9. [Agent / Inbox](#inbox) — `inbox`
10. [Agent / Inbox Board](#agent-inbox-board) — `agent-inbox-board`
11. [Agent / Investigation](#agent-investigation) — `agent-investigation`
12. [Agent / Memory](#agent-memory) — `agent-memory`
13. [Agent / Model Usage](#agent-analytics) — `agent-analytics`
14. [Agent / Orchestration](#agent-orchestration) — `agent-orchestration`
15. [Agent / Permissions](#agent-permissions) — `agent-permissions`
16. [Agent / Releases](#agent-releases) — `agent-releases`
17. [Agent / Roadmap](#agents-roadmap) — `agents-roadmap`
18. [Agent / Run Detail](#agent-run-detail) — `agent-run-detail`
19. [Agent / Schedules](#agent-schedules) — `agent-schedules`
20. [Agent / Skills](#agent-skills) — `agent-skills`
21. [Agent / Step Inspector](#agent-step-inspector) — `agent-step-inspector`
22. [Agent / Tasks](#agent-tasks) — `agent-tasks`
23. [Agent / Thread](#agent-thread) — `agent-thread`
24. [Agent / Tool Calls](#agent-tool-calls) — `agent-tool-calls`
25. [Agent / Usage](#agent-usage) — `agent-usage`
26. [Agent / Workload](#agent-workload) — `agent-workload`
27. [Agent Run / Handoffs](#agent-handoffs) — `agent-handoffs`
28. [AI Chat / Agent Run](#ai-chat-agents) — `ai-chat-agents`
29. [AI Chat / Agents](#agent-chat) — `agent-chat`
30. [AI Chat / Double Sidebar](#agent-chat-rail) — `agent-chat-rail`
31. [AI Chat / Fix Connection](#ai-chat-connection) — `ai-chat-connection`
32. [AI Chat / Overview](#assistant-overview) — `assistant-overview`
33. [AI Chat / Progress](#agent-chat-progress) — `agent-chat-progress`
34. [AI Chat / Revenue Analyst](#ai-chat-revenue) — `ai-chat-revenue`
35. [AI Chat / Run](#agent-run) — `agent-run`
36. [AI Chat / Spend Planner](#ai-chat-spend) — `ai-chat-spend`
37. [AI Chat / Start](#assistant-home) — `assistant-home`
38. [AI Chat / Workflow Builder](#ai-chat-workflow) — `ai-chat-workflow`
39. [AI Search / Prompt Explorer](#prompt-explorer) — `prompt-explorer`
40. [AI Search / Regions](#brand-regions) — `brand-regions`
41. [Analytics](#analytics) — `analytics`
42. [App Shell Flat](#app-shell-flat) — `app-shell-flat`
43. [App Shell Floating](#app-shell-floating) — `app-shell-floating`
44. [App Shell Inset](#app-shell) — `app-shell`
45. [App Shell Island](#app-shell-island) — `app-shell-island`
46. [CRM](#crm) — `crm`
47. [Evals](#evals) — `evals`
48. [Folders / Detail](#folder) — `folder`
49. [Folders / Overview](#files) — `files`
50. [Integrations](#integrations) — `integrations`
51. [Kanban Board](#kanban) — `kanban`
52. [Mail / Inbox](#mail-inbox) — `mail-inbox`
53. [Onboarding](#onboarding) — `onboarding`
54. [Onboarding / Brand](#onboarding-brand) — `onboarding-brand`
55. [Onboarding / Ready](#onboarding-ready) — `onboarding-ready`
56. [Onboarding / Tone](#onboarding-tone) — `onboarding-tone`
57. [Onboarding / Website](#onboarding-website) — `onboarding-website`
58. [Pull Requests / List](#pull-requests) — `pull-requests`
59. [Schedule](#schedule) — `schedule`
60. [Settings / Billing](#settings-subscription) — `settings-subscription`
61. [Settings / General](#settings-general) — `settings-general`
62. [Settings / Models](#settings-models) — `settings-models`
63. [Settings / Notifications](#settings-notifications) — `settings-notifications`
64. [Settings / Preferences](#settings-preferences) — `settings-preferences`
65. [Settings / Privacy](#settings-privacy) — `settings-privacy`
66. [Settings / Profile](#settings-profile) — `settings-profile`
67. [Settings / Security](#settings-security) — `settings-security`
68. [Settings / Teams](#settings-members) — `settings-members`
69. [Workflow Builder](#workflow-builder) — `workflow-builder`

## Accounts / Database

<a id="accounts-database"></a>

The companies a research agent tracks, as an airy table – each with its mark, the signal the agent found, how its team grew and how well it fits you

- Slug: `accounts-database`
- Export: `AccountsDatabaseScreen`
- Public reference: https://www.affectui.com/screens/accounts-database
- Data: plain props; the parent owns fetching and the run.

### Purpose

- A database of companies, people or deals that an agent keeps filling – what it found, when, and what to look at first
- Tables that should read easily rather than pack in data: tall rows, a mark per entry, one coloured tag, a fit ring, a hairline between rows

### Props

`accounts`, `onOpen`, `loading`, `empty`, `workspace`, `onNavigate`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Tab: To the company and Filter, the column heads, the table (one stop for all rows), then Previous and Next page
- ↑ / ↓: In the table: the row above or below
- Home / End: In the table: the first or last row on the page
- Enter / Space: On a row: open the account in a tab of its own in the work area
- Enter: On a column head: sort by it – again to turn the order round
- Enter / Space: Open the menu in focus

### Accessibility

- A real table with column headers; the sorted column carries aria-sort; the fit ring reads out as "Fit 92 of 100"
- The company menu shows each company with its mark; Filter says what it's set to
- Rows open each account in a tab of its own in the App Shell's work area; with every tab closed it shows an empty state, and its button folds it away
- Names take their direction from their text (dir="auto"); a name cut short shows in full on hover
- The pager is a nav named Pages; the range is read out as it changes, and the arrows are named Previous and Next page
- The rows are a single Tab stop with arrow keys inside, so a page of 50 rows doesn't take 50 presses to get past
- Messy data stays readable: duplicate ids, a missing name or mark (its first letter stands in), unknown signals (a gray tag), missing numbers (a dash) and fit scores outside 0–100
- Rings show for the keyboard only

## Agent / Activity

<a id="agent-activity"></a>

What your agent did – every step as a sentence with its app's logo, who let it, grouped by day, and Undo while it can still be taken back

- Slug: `agent-activity`
- Export: `AgentActivityScreen`
- Public reference: https://www.affectui.com/screens/agent-activity
- Data: plain props; the parent owns fetching and the run.

### Purpose

- Showing what an agent actually did in your apps – step by step, in words, with who let it
- Taking a step back while it still can be – and saying plainly when it can't
- Answering why it could: the rule it acted under, or the moment you approved it

### Props

`apps`, `items`, `defaultSelected`, `onUndo`, `onOpenTask`, `onSelect`, `onNavigate`, `labels`, `loading`, `empty`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- J / K / ↑ / ↓: From step to step
- Enter: Open the step on the right
- U: Undo the focused (or open) step, while it can be taken back
- /: Search – Esc clears it, ↓ steps into the results
- ← / →: All, On its own, You approved, Undone

### Accessibility

- Each step is a button named in full – the time, the sentence, the app, the task, who let it and whether it was undone; Undo is its own button named with the step
- A polite live region says what was taken back: "Undone: Sent the weekly update to Priya Shah"
- Who let it is said in words next to its dot; Final has its lock and its reason in the panel
- Rings show for the keyboard only and sit inside the rows; the search only firms up its edge

## Agent / Agents

<a id="agents"></a>

Your team of agents in one place – calm cards with each agent's pixel mark, role and status; one opens on the right with its runs, and New agent draws the mark as you type

- Slug: `agents`
- Export: `AgentAgentsScreen`
- Public reference: https://www.affectui.com/screens/agents
- Data: plain props; the parent owns fetching and the run.

### Purpose

- Showing every agent you run – who it is, what it does and what it is doing right now
- Pausing an agent, messaging it, or checking what it may use before you trust it with more
- Adding a new agent to the team

### Props

`agents`, `defaultView`, `defaultOpen`, `onPause`, `onMessage`, `onCreate`, `loading`, `empty`, `onNavigate`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- J / K / ← / → / ↑ / ↓: From agent to agent
- Enter: Open the agent on the right
- ← / →: On the tabs and on Grid / List: the next one
- Esc / ⌘ Enter: In New agent: close, or create it

### Accessibility

- Each agent is a button named with its name, role and what it is doing; the one open on the right is marked current
- A polite live region says how many agents work, idle and are paused
- Grid and List carry their names for screen readers and in a tip; rings show for the keyboard only and sit on the card's edge

## Agent / Coordination

<a id="agent-coordination"></a>

A multi-agent kanban board with a column for every agent – tasks glide from one to the next, wait for each other, and stop where they need your OK

- Slug: `agent-coordination`
- Export: `AgentCoordinationScreen`
- Public reference: https://www.affectui.com/screens/agent-coordination
- Data: plain props; the parent owns fetching and the run.

### Purpose

- Several agents work towards one goal and hand tasks to each other
- Seeing at a glance who works on what, who has too much and who is free
- Showing which task holds up which, and what can start next
- Stepping in: hand a task to another agent, approve it or send it back

### Props

`goal`, `tasks`, `agents`, `lead`, `defaultOpen`, `onGoal`, `onAssign`, `onApprove / onSendBack`, `loading`, `empty`, `onNavigate`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- J / K: From task to task, column by column
- Enter: Open the task on the right, or start the goal you typed
- Esc: Leave the field for a new goal

### Accessibility

- Each card is a button named with its title, what it does or waits for, and its agent
- Dragging has a second way: the Agent menu of an open task hands it over by keyboard
- A polite live region says how many tasks are done and how many need your OK

## Agent / Decisions

<a id="decisions"></a>

A full-page inbox for what your agents need decided – each item opens at full size, an email, a code change, screenshots or a contract, with the answer always in one place

- Slug: `decisions`
- Export: `AgentDecisionsScreen`
- Public reference: https://www.affectui.com/screens/decisions
- Data: plain props; the parent owns fetching and the run.

### Purpose

- Your agents hand you finished work to decide on, and you have to see it to decide: an email before it goes out, a code change, screenshots, a contract
- Decisions of different kinds land in one place, and the answer should always sit in the same spot

### Props

`items`, `items[].content`, `defaultSelected`, `onDecide`, `onUndo`, `onNavigate`, `workspace`, `user`, `loading`, `empty`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- J / K: Next and previous item, as long as you're not typing
- ↑ / ↓ / Home / End: In the list, one stop for Tab: walk the rows. Next to the item they open it, on phones they only move
- Enter: On a row: go into its item
- A: The main answer
- D: The other answer – or Ask for changes, once you wrote something
- R: Write your own words
- Enter: In your own words: ask for changes. Shift Enter starts a new line. On touch devices Return is the new line and the button sends
- 1 / – / 9: Pick that image; with the focus on the images the arrow keys move between them
- Z: Take the last answer back
- /: Search; ↓ goes from there into the results
- ← / →: On the tabs: switch between them; on two compared screenshots: move the line
- Enter / Space: On a change in a document: take it or keep the old words
- Esc: One step back: out of a text field to its question, from the item to its row in the list

### Accessibility

- The list is a labelled navigation, the open row is marked with aria-current; the item is a region named by its question
- After an answer the focus moves to the next question's heading, after Undo to the one that came back, and to the closing note once nothing is left – it's never dropped
- A polite live region says what happened: "Email sent. 4 left.", "Taken back: …"
- Images to pick are a radio group, the compare line is a range slider, a document's changes are toggle buttons with ins and del inside
- The two answers and Undo name their key in the tooltip and in aria-keyshortcuts; shortcuts never fire while you type or a menu is open, and a held key answers one item only
- Every control shows the accent focus ring for the keyboard only; text fields firm up their edge instead

## Agent / Executions

<a id="agent-executions"></a>

Every run of a team of agents as one waterfall on a shared timeline, with a side panel to approve, retry or follow each run

- Slug: `agent-executions`
- Export: `AgentExecutionsScreen`
- Public reference: https://www.affectui.com/screens/agent-executions
- Data: plain props; the parent owns fetching and the run.

### Purpose

- The executions of a multi-agent system – which agent runs what right now, who hands work to whom and where it is stuck
- Unblocking work: approving a run that waits on a person or retrying a failed one, and watching the runs behind it start

### Props

`title`, `agents`, `runs`, `now`, `defaultOpen`, `onApprove / onReject`, `onRetry`, `onRunNow`, `loading`, `empty`, `workspace`, `onNavigate`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- ↑ / ↓: From row to row – the list is one stop in the tab order
- Home / End: To the first or the last run
- Enter: Open the run on the right – again on the open run folds it away

### Accessibility

- Each row is named with the run, its agent, status, progress, start and what blocks it
- The bars repeat what the rows say and are hidden from screen readers
- Runs waiting on you are announced politely; rings show for the keyboard only
- Closing the open run keeps the focus on its row

## Agent / Guardrails

<a id="agent-guardrails"></a>

The rules a team of agents has to keep, with every catch landing live in a one-minute lane and the ones that need you approved right from the side panel

- Slug: `agent-guardrails`
- Export: `AgentGuardrailsScreen`
- Public reference: https://www.affectui.com/screens/agent-guardrails
- Data: plain props; the parent owns fetching and the run.

### Purpose

- The policies a multi-agent system runs under – what is blocked, masked, flagged or held for a person – and how often each one fires
- Tuning rules: testing a text against a rule, trying a new rule in Monitor before it enforces, switching a noisy one off, approving what a rule held back

### Props

`title`, `agents`, `rules`, `hits`, `now`, `defaultOpen`, `onToggle`, `onModeChange`, `onDecide`, `onNewRule`, `passed`, `onTest`, `loading`, `empty`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- ↑ / ↓: From rule to rule – the list is one stop in the tab order; on a switch they move from switch to switch
- Home / End: To the first or the last rule
- Enter: Open the rule on the right – again on the open rule folds it away
- ← / →: Between Enforce and Monitor only

### Accessibility

- Each row is named with the rule, what it does, how often it caught something and whether it is off
- The lane and the bar repeat the numbers and are hidden from screen readers
- Catches waiting on you are announced politely; rings show for the keyboard only
- Each rule's switch sits outside its row and is named after the rule
- The test result is announced as you type; the test field has no ring, its edge firms up

## Agent / HQ

<a id="agent-hq"></a>

Every agent you run on one live board – hover a card to trace its work across projects and outputs, open any card for its details and sign off what waits for you

- Slug: `agent-hq`
- Export: `AgentHQScreen`
- Public reference: https://www.affectui.com/screens/agent-hq
- Data: plain props; the parent owns fetching and the run.

### Purpose

- A home for the agents your team runs – Claude Code, Codex, your own bots – with what each is doing right now
- Seeing at a glance who worked where and what came out of it, and signing off what an agent waits for

### Props

`agents`, `projects`, `leads`, `destinations`, `outputs`, `updates`, `live`, `onDecide`, `onNewAgent`, `loading`, `empty`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Tab: Through the tools, the board's agents, projects and outputs, then the updates
- Enter: Open the card or update in a window over the app
- Esc: Close the window – the focus goes back to where it was

### Accessibility

- Every card on the board is a button named with what matters – an agent's status and updates, a project's last update or what it waits for
- Each new update is announced
- Rings show for the keyboard only

## Agent / Inbox

<a id="inbox"></a>

What your orchestrator needs from you, one question at a time – pick an option, a variant or approve, send it in a keystroke and the next one glides in

- Slug: `inbox`
- Export: `AgentInboxScreen`
- Public reference: https://www.affectui.com/screens/inbox
- Data: plain props; the parent owns fetching and the run.

### Purpose

- You work with one orchestrator in one thread, and it hands you the decisions it can't make alone – a choice between options, a variant to pick, an action to approve or a question to answer
- Clearing what waits on you quickly, from the keyboard, without reading traces or agent trees

### Props

`onNavigate`, `workspace`, `items`, `running`, `defaultTab`, `defaultSelected`, `onDecide`, `onLater`, `onReopen`, `onSelect`, `tasks`, `artifacts`, `defaultOpenArtifacts`, `suggested`, `onOpenArtifact`, `onArtifactChange`, `labels`, `user`, `loading`, `empty`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- J / K: Next and previous item – anywhere in the screen, as long as you're not typing
- ↑ / ↓ / Home / End: In the list: move through the items (one Tab stop, the selected row takes it); the item shows on the right as you go
- 1 / 2 / 3: Pick that option or variant; in the options themselves ↑ ↓ ← → move between them
- Enter: Send – from anywhere, from the reply field too; on an option, picks it and sends. An approval is approved (or your words are sent instead)
- L: Later – the item moves to the end of the list and the next one shows
- R / /: Focus the reply field (on a question: the answer field)
- Shift Enter: A new line in a question's answer
- Esc: Leave the reply field – on phones, go back from the item to the list
- ← →: Open / Done: switch between the two lists
- ← → / Home / End: Task panel tabs: move between them; Delete closes the focused tab – the task too; closing the last one folds the panel and the focus moves to its open button
- ↑ ↓ ← → / Shift + arrows / ⌘ + arrows: Sheet: move the active cell, extend the selection, jump to the edge of the data
- Tab / Shift Tab / Enter / Shift Enter: Sheet: move right / left / down / up like Excel; Tab at the last column (Shift Tab at A) leaves the sheet
- Type / F2 / Enter / Esc: Sheet: typing replaces the cell (arrows then write it and move on), F2 or a double-click edits in place, Enter or Tab writes, Esc cancels; = starts a formula and a click on a cell adds its name
- ⌘A / ⌘C / ⌘X / ⌘V / ⌘Z / ⇧⌘Z / ⌘B / Delete: Sheet: select all, copy / cut / paste as tab-separated text, undo, redo, bold, clear the selection
- ⌘B / ⌘I / ⌘U / ⇧⌘X / ⌘E / ⌘K: Document: bold, italic, underline, strikethrough, inline code, link
- ⇧⌘7 / ⇧⌘8 / ⇧⌘9 / ⌘Enter / Tab: Document: numbered, bulleted and checklist; ⌘Enter ticks a checklist item; Tab / Shift Tab nest a list item. Typing "# ", "## ", "- ", "1. ", "[ ] " or "> " at the start of a line formats it
- ↑ ↓ / Shift ↑ ↓ / ⌘A / Enter / Space: Folder: move, extend, select all, open (a file in its own tab, a folder in place), Quick Look; type a name's start to jump to it
- ⌘[ / ⌘] / ⌘↑ / F2 / ⌘D / ⌘⌫ / ⇧⌘N / ⌘1 / ⌘2 / ⌘F: Folder: back, forward, up, rename, duplicate, move to trash, new folder, list / icons, search
- Shift F10 / Context menu key: Opens the context menu on the active cell, the caret or the selected item; ↑ ↓ move, → opens a submenu, ← and Esc go back

### Accessibility

- The list is a listbox with a roving tabindex – one Tab stop; every row is named in full: its kind, the question, the task, when it came in and whether it's unread
- Options and variants are radio groups – the chosen one is checked, its pros and cons are read with it and hidden from the others
- After you send, the focus stays on the item's heading while it confirms, then moves to the next item's heading – or to "You're all caught up"; Later and Reopen move it the same way, so it's never dropped
- A polite live region says what happened: "Sent. 4 left.", "Later. Next: …", "Reopened. 5 open."
- Shortcuts are listed on their buttons (aria-keyshortcuts) and never fire while you type, apart from Enter and Esc
- Every control shows the accent focus ring for the keyboard only (:focus-visible) – inside rows and option cards it sits inset, so a scroller never cuts it
- Long questions, tasks and options end in '…' with the full text in a tooltip; right-to-left text reads in its own direction
- The artifact toolbars are role="toolbar" with one Tab stop – ← → Home End move between the 28px tools; every tool has a name and a tip with its shortcut, toggles are aria-pressed
- The sheet is a role="grid" with aria-activedescendant on the active cell and aria-selected on every selected one; the active cell's ring turns accent while the sheet has the focus; changes, sorts and formula results are announced in a polite live region
- The document is a multi-line textbox; the folder a multi-select listbox with the keyboard's place shown as an inset accent ring; Quick Look is a dialog that leaves the focus in the list
- Menus, the link field and Quick Look close with Esc and hand the focus back; context menus are role="menu" with menuitem / menuitemcheckbox items, disabled ones marked aria-disabled
- The Task panel is the App Shell's work area: a tablist whose every tab – the task included – has a labelled ×; + opens a New tab with Suggested artifacts; the viewers, toolbars and menus are the App Shell's
- No shortcut fires while you type in a field, and the work area never scrolls sideways – only the sheet does, inside itself

## Agent / Inbox Board

<a id="agent-inbox-board"></a>

Every background task your agents work on, as a board – Needs you, Running, Done – with cards that open on the right to approve, retry or open

- Slug: `agent-inbox-board`
- Export: `AgentInboxBoardScreen`
- Public reference: https://www.affectui.com/screens/agent-inbox-board
- Data: plain props; the parent owns fetching and the run.

### Purpose

- Showing every task your agents run in the background – what needs you, what runs, what is done
- Approving, rejecting or retrying a task right where you see it
- A board for agents next to a board for people – it looks like the Kanban screen

### Props

`tasks`, `agents`, `defaultView`, `defaultOpen`, `onApprove / onReject / onRetry`, `onOpen`, `onCreate`, `loading`, `empty`, `onNavigate`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- J / K: From task to task, column by column
- Enter: Open the task on the right
- ← / →: Between Board and List, and between the task tabs
- ⌘ Enter: In New task: start it

### Accessibility

- Each card is a button named with its title, state and agent; the one open on the right is marked current
- A polite live region says how many tasks need you and how many run
- Rings show for the keyboard only and sit on the card's edge, so the scrolling column never cuts them

## Agent / Investigation

<a id="agent-investigation"></a>

A team of agents looking into an incident – the run as branches that fork and join, every step to open, and what they found with the fix to approve

- Slug: `agent-investigation`
- Export: `AgentInvestigationScreen`
- Public reference: https://www.affectui.com/screens/agent-investigation
- Data: plain props; the parent owns fetching and the run.

### Purpose

- Showing how a team of agents worked through one task – who did what, in parallel, and where they joined
- Reviewing what the agents found and approving or denying the change they propose

### Props

`title`, `runId`, `startedAt`, `agents`, `steps`, `result`, `usage`, `onApprove`, `onDeny`, `onShare`, `loading`, `empty`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- ↑ / ↓: From step to step – the list is one stop in the tab order
- Home / End: To the first or last step
- Enter: Open the step on the right – again on the open step folds it away

### Accessibility

- Each step reads its label, agent, time and whether it failed, and says whether it is open
- The token split is named with every part; a failed step says why in words, not only in red
- Rings show for the keyboard only

## Agent / Memory

<a id="agent-memory"></a>

What your agent knows about you and your work – grouped by where it applies, with where each came from and was used; what it picks up on its own waits for your OK

- Slug: `agent-memory`
- Export: `AgentMemoryScreen`
- Public reference: https://www.affectui.com/screens/agent-memory
- Data: plain props; the parent owns fetching and the run.

### Purpose

- Showing what an agent remembers about a person and their work – and letting them correct it, move it to a project or forget it
- Making memory visible while the agent works: which memory it just used, how often, and for what
- Asking for consent before the agent keeps something it picked up on its own

### Props

`memories`, `projects`, `defaultTab`, `defaultSelected`, `inboxCount`, `onSelect`, `onCreate`, `onChange`, `onForget`, `onRestore`, `onKeep`, `onOpenSource`, `onNavigate`, `workspace`, `labels`, `user`, `loading`, `empty`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- J / K: Next and previous row – anywhere in the screen, as long as you're not typing
- ↑ / ↓ / Home / End: In the list: move through the group heads and rows (one Tab stop)
- Enter / Space: On a row: open the memory on the right. On a group's head: fold or unfold it
- ← / →: On a group's head: fold, unfold (→ on an open one steps into it). On a row, ← goes to its group's head
- Delete / Backspace: On a row: forget it – or, under To review, don't keep it; Undo brings it back for five seconds
- /: Search – Esc clears it, ↓ steps into the results
- N: Remember something new – Enter saves it and clears the line for the next one, Esc closes it
- Enter / Esc: In the panel's text: Enter saves your edit, Esc puts the old words back

### Accessibility

- The list is a role="tree": group heads are level-1 items with aria-expanded and their count, rows level-2 items; one Tab stop, the arrow keys move it
- Every row is named in full – what it knows, where it came from, how often and when it was last used – while the faint columns stay hidden from screen readers
- Keep and Don't keep on a row are a pointer's shortcuts; the keyboard reaches the same through Enter, then the panel's buttons, or Delete
- A polite live region says what happened: "Forgotten: …", "Kept – it uses this from now on"
- Text fields never get a ring – the caret and a firmer edge say it; rings show for the keyboard only and sit inset in the list and the panel
- Applies to is the App Shell's menu – every item with an icon, the chosen one checked
- Long text ends in '…' with the full text in a tooltip; right-to-left text reads in its own direction and still starts at the row's glyph

## Agent / Model Usage

<a id="agent-analytics"></a>

How a project's agents use AI models – runs, success rate and tokens in one strip, tokens by model as a line per model, and every model as a row with its share, cost and last run

- Slug: `agent-analytics`
- Export: `AgentModelUsageScreen`
- Public reference: https://www.affectui.com/screens/agent-analytics
- Data: plain props; the parent owns fetching and the run.

### Purpose

- Showing which AI models a project's agents use, how much and how well – for platform, ops or finance teams
- An analytics page with a project switch, a row of key numbers, a multi-line chart and a table that belong together

### Props

`project`, `projects`, `models`, `today`, `onTab`, `onExport`, `loading`, `empty`, `workspace`, `onNavigate`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- ← / →: Between the tabs and the periods
- Tab: To the legend's models, then the rows
- ↑ / ↓: From row to row
- Enter: On a row: show just that model in the chart, again for all; on a legend item: show or hide its line

### Accessibility

- Each row is named with the model, its maker and all its numbers; the legend's items are toggle buttons
- The chart is the library's Trend Chart – focusable, its points read out as you step through them
- Rings show for the keyboard only – inside the edge for rows and segment buttons

## Agent / Orchestration

<a id="agent-orchestration"></a>

A live multi-agent run as a tree on a canvas – watch work flow to the running agents, follow every call in the trace below and open an agent for its tasks, context and cost

- Slug: `agent-orchestration`
- Export: `AgentOrchestrationScreen`
- Public reference: https://www.affectui.com/screens/agent-orchestration
- Data: plain props; the parent owns fetching and the run.

### Purpose

- Watching a multi-agent run live – who started whom, what runs, what waits for you and what it costs so far
- Debugging a finished run: which agent took the time, which burned the tokens, where it failed and what retried

### Props

`onNavigate`, `workspace`, `project`, `runId`, `agents`, `tools`, `spans`, `events`, `elapsed`, `live`, `defaultTab`, `onSelect`, `onResolve`, `onRunControl`, `labels`, `user`, `loading`, `empty`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Tab: Sidebar → path bar → run controls → canvas (one stop) → toolbar → run panel (resize edge, tabs, fold, the open tab's rows – one stop) → the agent's panel when open (close, tabs, the tab's content)
- ↑ / ↓: Canvas: ↑ the agent that started it, ↓ the first one it started – on a leaf, the nearest card below; with the panel open it follows
- ← / →: Canvas: the agents beside it with the same parent – past the last one, the nearest card that way. Toolbar: the next or previous button
- Alt ← / Alt → / Alt ↑ / Alt ↓: Canvas: pan the view without a pointer (Alt Shift: further)
- Home / End: Canvas: the orchestrator, the last agent. Toolbar: its first and last button. Trace, Tokens & cost and Events: the first and last row
- Enter / Space: Open the focused agent's panel (focus moves into it); on a row in the run panel, open that row's agent – the focus stays on the row, on a phone it moves into the sheet
- → / ←: Trace: → shows an agent's LLM and tool calls, then steps onto the first; ← folds them, then goes to the agent that started it; ← on a call goes back to its agent
- Enter / Space / ↓: Path bar: open the project or run menu – the arrows and Home / End move in it, Esc closes it with the focus back on its button
- + / - / ⇧1: Zoom in, zoom out, fit to view
- ↑ / ↓ / Home / End: On the run panel's top edge: resize it (Shift: bigger steps), Home / End for the smallest / largest
- Esc: Close the agent's panel – focus goes back where it came from: the card, or the trace, cost or event row it was opened from

### Accessibility

- The canvas is a tree and one Tab stop (a roving tabindex): the focused agent – or the orchestrator – takes Tab, the arrows follow the tree, so 40 agents are never 40 stops
- Every card is a labelled tree item that says its name, role, status and who started it, its place among the agents with the same parent and whether it started any; the opened one is selected
- The run panel's tabs and the agent panel's tabs are one stop each with arrows; Trace is a tree, Tokens & cost a table with row headers, Events an ordered list – each list one Tab stop, every row named in full (time, agent, kind, text)
- The agent panel's content is a Tab stop of its own, so a long task list scrolls from the keyboard
- Status always comes with words – Running, Needs you, Done, Failed, Queued, Stopped – the colour only repeats it; the error count on Events is read as 'Events, 1 error'
- The focus is never dropped: Stop and Run again swap their buttons and the focus moves to the one that takes the place; an answered approval moves it to the panel's open tab while the toast says what happened; the clock's ticks and new events leave it where it is
- Every control shows the accent focus ring for the keyboard only (:focus-visible) – inset where a scroller would cut it, and a focused row never hides under the trace's axis or the table's head; toolbar buttons have labels and a tooltip with their shortcut
- On phones the agent's panel is a sheet that takes the focus however it opens and keeps it inside until it closes
- Long names, roles and translated control labels end in '…' with the full text in a tooltip; names in right-to-left scripts read in their own direction; tokens and durations roll up (84.2K, 1m 34s, 1d 3h); a figure that was left out shows '–', never 0

## Agent / Permissions

<a id="agent-permissions"></a>

What your agent may do without asking – one choice (Careful, Balanced, Hands-off) in plain words, the apps it works in, red lines that always ask, and each app's actions

- Slug: `agent-permissions`
- Export: `AgentPermissionsScreen`
- Public reference: https://www.affectui.com/screens/agent-permissions
- Data: plain props; the parent owns fetching and the run.

### Purpose

- Letting people decide what an agent may do on its own – one choice for everything first, then app by app and action by action
- Showing in plain words how autonomous an agent is: what it does on its own, what it asks about, what it never does
- Red lines that must always ask, whatever the choice above

### Props

`apps`, `rules`, `defaultApp`, `onChange`, `onPreset`, `onSelect`, `onNavigate`, `workspace`, `labels`, `user`, `loading`, `empty`, `onConnect`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- ← / → / ↑ / ↓: In How much it does on its own: Careful, Balanced, Hands-off – one Tab stop, the arrows pick
- Tab / Enter: Every app, red line and choice is a button – Enter opens an app on the right or a choice's menu
- ↑ / ↓ / Enter / Esc: In a choice's menu: the App Shell's menu – the arrows move, Enter picks, Esc closes and hands the focus back
- Enter / Esc: In a limit: Enter saves it, Esc puts the old amount back

### Accessibility

- The three choices are a role="radiogroup" with one Tab stop; the one that fits best is checked – picking it again puts actions changed by hand back
- Each app is one button named with what the agent does there in words – "Gmail, alex@fieldwork.co: 3 on its own · asks before 1 · never 1"
- Every action's choice is a menu button named with the action and its choice; a red line's menu leaves On its own out and says why
- A polite live region says what changed: "Issue refunds: Asks first", or a choice's new counts
- Color is never the only sign: every bar and dot sits next to its words; rings show for the keyboard only and the limit field only firms up its edge

## Agent / Releases

<a id="agent-releases"></a>

A new agent version rolling out step by step, side by side with the one it replaces, with gates that hold it back and the prompt diff of every release

- Slug: `agent-releases`
- Export: `AgentReleasesScreen`
- Public reference: https://www.affectui.com/screens/agent-releases
- Data: plain props; the parent owns fetching and the run.

### Purpose

- Shipping a change to an agent – a new prompt, model or tool – to a share of its runs first, and widening it while the numbers hold
- Comparing the new version with the live one on success, feedback, latency and cost, and rolling back when a gate fails

### Props

`title`, `agent`, `releases`, `metrics`, `runs`, `stages`, `nextStepAt`, `now`, `defaultOpen`, `onPromote`, `onPause`, `onRollback`, `onNewRelease`, `loading`, `empty`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- ↑ / ↓: From release to release – the list is one stop in the tab order
- Home / End: To the newest or the oldest release
- Enter: Open the release on the right – again on the open release folds it away

### Accessibility

- The bar is named with the share of runs on the new version
- Each release row reads its version, summary, status, author and age
- Removed and added prompt lines are announced as such, not only colored
- A metric past its gate is announced politely; rings show for the keyboard only

## Agent / Roadmap

<a id="agents-roadmap"></a>

What your agents work on over the coming weeks, day by day – what lands when, what's late, what waits on you or on other work, filtered by state or agent

- Slug: `agents-roadmap`
- Export: `AgentRoadmapScreen`
- Public reference: https://www.affectui.com/screens/agents-roadmap
- Data: plain props; the parent owns fetching and the run.

### Purpose

- A team of agents with work that takes days rather than minutes – big batches held back by rate limits, work that waits on a person's review, work that waits on other work – and you want to see what lands when, what's late and what waits on what
- Six weeks on one page, day by day: last week's finished work on the left, what runs now around today, what comes next on the right – the filter at the top right narrows it to states (on track, at risk, off track, needs you, done) or to agents

### Props

`lanes`, `from`, `to`, `today`, `onOpen`, `onAction`, `loading`, `empty`, `workspace`, `onNavigate`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Tab: To the filter, then into the roadmap's lanes
- ↑ / ↓: In the roadmap: from lane to lane
- Enter: In the roadmap: open the lane's card
- Esc: Close the lane's card

### Accessibility

- The filter lists only the states and agents that occur, each with its colour; a × on the button clears it, and when nothing matches the page says so with a way to clear
- Every lane is a button named with its health, progress, agent and target, as in Agent Roadmap
- Rings show for the keyboard only

## Agent / Run Detail

<a id="agent-run-detail"></a>

One agent run, step by step – thinking, tool calls, sub-agents and failures as bars on one time axis, with time, cost and tokens on top and what went in and out of each step

- Slug: `agent-run-detail`
- Export: `AgentRunDetailScreen`
- Public reference: https://www.affectui.com/screens/agent-run-detail
- Data: plain props; the parent owns fetching and the run.

### Purpose

- Showing what an agent did in one run – which steps, in which order, how long each took and what it cost
- Following a run live as it happens, and stopping it
- Finding the step that failed or was slow, and seeing exactly what went in and came out

### Props

`run`, `elapsed`, `defaultOpen`, `onStop`, `onRerun`, `loading`, `empty`, `onNavigate`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- J / K / ↑ / ↓: From step to step
- Enter: Open the step on the right

### Accessibility

- Each step is a button named with what it was, its kind, its app and how long it took – or that it runs or failed
- A polite live region says whether the run is running and how many steps it has
- Input and output keep their line breaks and can be copied; rings show for the keyboard only

## Agent / Schedules

<a id="agent-schedules"></a>

What your agent does again and again – the hours around now on one line, each run a mark that fills while it runs, and every schedule with its rhythm, next run and a pause switch

- Slug: `agent-schedules`
- Export: `AgentSchedulesScreen`
- Public reference: https://www.affectui.com/screens/agent-schedules
- Data: plain props; the parent owns fetching and the run.

### Purpose

- Showing what an agent does on its own on a rhythm – every morning, every two hours, on the first of the month
- Seeing at a glance what ran, what runs now and what's next
- Pausing a schedule, skipping one run or starting one now

### Props

`schedules`, `defaultSelected`, `onPause`, `onRunNow`, `onSkip`, `onSelect`, `onNavigate`, `labels`, `loading`, `empty`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- J / K / ↑ / ↓: From schedule to schedule
- Enter: Open the schedule on the right – or, on a mark of the line, the schedule it belongs to
- Space: On a switch: pause or resume
- Tab: The marks on the line, each schedule and its switch, then the panel's Run now, Pause and Skip

### Accessibility

- The chart itself is decoration; each run marker on it is a button named with its schedule, its time and whether it ran, failed, runs (with how far) or is still to come
- What runs or comes next is said in words under the line, as a status: "Running now: Competitor scan · 38%"
- The switch is a role="switch" named with the schedule and what it does
- Outcomes are badges with words – Done, Needs you, Failed – never color alone
- Rings show for the keyboard only

## Agent / Skills

<a id="agent-skills"></a>

What your agent knows how to do – your skills as calm cards with a switch, skills to discover and install, and each skill with its recent runs, when it steps in and what it needs

- Slug: `agent-skills`
- Export: `AgentSkillsScreen`
- Public reference: https://www.affectui.com/screens/agent-skills
- Data: plain props; the parent owns fetching and the run.

### Purpose

- Showing what an agent knows how to do – the skills it has, where they come from and how often they run
- Adding skills from a catalog, and switching ones off without removing them
- Answering when a skill steps in and what it needs before you turn it on

### Props

`skills`, `defaultSelected`, `onInstall`, `onToggle`, `onRemove`, `onCreate`, `onSelect`, `onNavigate`, `labels`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- J / K / ← / → / ↑ / ↓: From skill to skill – through Installed, then Discover
- Enter: Open the skill on the right
- Space: On a switch: turn the skill on or off
- ↑ / ↓: In New skill: from way to way – Esc closes, ⌘ Enter writes or creates
- /: Search – Esc clears it, ↓ steps into the results
- ← / →: On the filters: from category to category

### Accessibility

- Each skill is a button named with what it does, where it comes from, how often it ran and whether it's off; the switch is a role="switch" named with the skill
- Install says what happens – "Installing Slide deck", then "Slide deck: Installed" – through a polite live region
- Rings show for the keyboard only and sit inside rows and cards; the search only firms up its edge

## Agent / Step Inspector

<a id="agent-step-inspector"></a>

One step of an agent run opened up – what came in, what the agent did with each item and what went out, with Ask why and a re-run for the item that needs a fix

- Slug: `agent-step-inspector`
- Export: `AgentStepInspectorScreen`
- Public reference: https://www.affectui.com/screens/agent-step-inspector
- Data: plain props; the parent owns fetching and the run.

### Purpose

- Opening one step of a workflow or agent run to see why an item came out the way it did – for each item what came in, what the agent looked at, planned and wrote, and what went out
- Fixing a single item without running everything again: ask the agent why, take the fix it suggests and only that item runs again
- Comparing a step's output with the last run – what changed shows struck through and new, field by field

### Props

`defaultStep`, `onRerun`, `onAsk`, `loading`, `empty`, `workspace`, `onNavigate`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- ← / →: Along the run's steps
- Home / End: To the first and the last step, or the first and the last item
- ↑ / ↓: In the list: to the item above or below – it opens on the right
- Page Up / Page Down: In the list: a screenful up or down
- Enter / Space: Open the focused item – on phones focus moves to its back arrow, and back to the row on the way back
- ← / →: On the list's edge: make it wider or narrower (Shift for bigger steps), Home / End for the smallest and largest

### Accessibility

- The steps are tabs and the items a listbox – each a single Tab stop; in a long list every row says where it is (12 of 1,284); Compare is a toggle button
- An empty field says Empty instead of leaving a gap; long names wrap in the item's title
- A step that needs a fix is named so; an item that needs a fix says why under its output; changed fields read out as Before and Now
- Answers, re-runs and their results are read out through a live region
- Names and text take their direction from their content (dir="auto"); names cut short in the list show in full on hover
- Rings show for the keyboard only – never on the question field, whose edge firms up instead

## Agent / Tasks

<a id="agent-tasks"></a>

Your work as tasks, not agents – a calm list grouped by project, each row a ring and where it is in words, and a click opens what happened so far and what it made

- Slug: `agent-tasks`
- Export: `AgentTasksScreen`
- Public reference: https://www.affectui.com/screens/agent-tasks
- Data: plain props; the parent owns fetching and the run.

### Purpose

- You talk to one orchestrator in one thread and want to see the work as tasks and projects – however many agents run behind them
- Understanding a task at a glance: where it is, what it made, what happened so far and whether it needs you

### Props

`onNavigate`, `workspace`, `tasks`, `tasks[].asks`, `projects`, `artifacts`, `defaultTab`, `defaultSelected`, `onSelect`, `onCreate`, `onOpenInbox`, `onOpenArtifact`, `onArtifactChange`, `suggested`, `labels`, `loading`, `empty`, `user`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- J / K: Next and previous row – anywhere in the screen, as long as you're not typing
- ↑ / ↓ / Home / End: In the list: move through the group heads and rows (one Tab stop)
- Enter / Space: On a row: open the task on the right – on one that needs you, its Decide is the next Tab stop. On a group's head: fold or unfold it
- ← / →: On a group's head: fold, unfold (→ on an open one steps into it). On a row, ← goes to its group's head
- C / N: New task – type what you want, Enter creates it and clears the line for the next one, Esc closes it
- ← →: Active / Done: switch between the two lists
- ← → / Home / End / Delete: Task panel tabs: move between them; Delete closes the focused tab – closing the last one folds the panel
- Shift F10 / Context menu key: In an artifact's tab: the App Shell's context menus – the sheet, document and folder keep their own shortcuts

### Accessibility

- The list is a role="tree": group heads are level-1 items with aria-expanded and their count, rows level-2 items with their position in the group; one Tab stop, the arrow keys move it
- Every row is named in full – title, where it is, Needs you, steps, artifacts and when it last moved – while the faint columns stay hidden from screen readers
- A polite live region says what happened: "Task created in Northwind"
- The Needs you badge on a row is a pointer's shortcut to the Inbox; the keyboard reaches the same through Enter on the row, then the panel's Decide (named with its question)
- Shortcuts are listed on their buttons (aria-keyshortcuts) and never fire while you type or inside a menu
- One focus ring – 2px accent, following the corners – for the keyboard only: rows and heads show it while you move through the list with Tab, the arrows, J / K, Home or End, and lose it with a pointer; it sits inset in the list and the panel, so no scroller cuts it
- Text fields never get a ring – the caret and a firmer edge say it; a focus moved for you (after a click, Esc back to New task) paints none until the keyboard moves on
- Long titles end in '…' with the full text in a tooltip; right-to-left text reads in its own direction
- The project picker is the App Shell's menu – every item with an icon, the chosen one checked, Esc closes it and hands the focus back
- The Task panel is the App Shell's work area: a tablist whose every tab has a labelled ×; the viewers, toolbars and menus are the App Shell's

## Agent / Thread

<a id="agent-thread"></a>

One conversation with your orchestrator – plain text with small task and decision cards, parallel tools folded into one line, and it keeps working through a dropped connection

- Slug: `agent-thread`
- Export: `AgentThreadScreen`
- Public reference: https://www.affectui.com/screens/agent-thread
- Data: plain props; the parent owns fetching and the run.

### Purpose

- You work through one orchestrator in one thread – it launches the sub-agents in the background and you only see the conversation, the tasks it mentions and the decisions it needs
- A chat that has to hold up in real life: parallel tool calls, reading back while it streams, a dropped connection, slow uploads, dictation on a bad network, coming back after an hour

### Props

`onNavigate`, `workspace`, `messages`, `onSend`, `onStop`, `onRetry`, `connection`, `onReconnect`, `lastSeen`, `awayAfter`, `onMarkRead`, `decisions`, `onDecide`, `onLater`, `tasks`, `onShowTask`, `running`, `onOpenTask`, `onOpenInbox`, `artifacts`, `suggested`, `models`, `upload`, `transcribe`, `simulate`, `labels`, `user`, `loading`, `empty`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Enter: Send – offline it queues and goes out once you're back
- Shift Enter: A new line – the field grows up to about ten lines, then scrolls
- Esc: In the field: stop the answer while it streams; while dictating, discard the clip
- End: Jump to the latest and follow it again – anywhere in the screen, as long as you're not typing
- /: Focus the field
- 1 / 2 / 3 / 4 / 5: Answer the docked decision with that row; the number after the last option goes to "Something else…"
- ↑ ↓ / ← → / Home / End / Enter: In the dock: move through the rows (← → on tiles), Enter answers the focused one; a click answers at once, like Claude
- Esc: In the dock: Later – it folds to one line above the field
- Tab: Through the tool groups (Enter opens or folds one), every card's Open or Decide, the artifact chips, Retry and the composer's buttons

### Accessibility

- The conversation is role="log" with aria-live="polite" and aria-busy while an answer streams – a screen reader reads the finished answer, not every word
- The connection banner is role="status"; "Waiting to send", "Back online", "Stopped" and upload failures are announced in a polite live region
- The Jump pill is named with its count – "Jump to latest, 12 new lines, still writing" – and lists End as its shortcut
- Each tool group is a button with aria-expanded; folded rows are inert, so Tab skips them; each row says whether it runs, failed or is done
- Task cards are reached by their own Open, named with the task and its status
- The dock is a role="group" labelled by its question; its rows are a listbox with a roving tabindex and aria-keyshortcuts 1–5; "Answered: Kafka" is announced politely and, answered from the keyboard, the focus moves to the composer
- Where it asked, a button says "Asked: … · waiting" or "· answered below" – it brings the dock up (the focus lands on its option) or scrolls to your answer
- Every control shows the 2px accent focus ring for the keyboard only (:focus-visible); the text field never shows one – only its edge firms up while you type
- Shortcuts never fire while you type, apart from Enter, Shift Enter and Esc in the field

## Agent / Tool Calls

<a id="agent-tool-calls"></a>

One agent and the tools it can call, as an org chart – see which one it calls right now, solve what failed, pause or connect tools, and every call below with what went in and back

- Slug: `agent-tool-calls`
- Export: `AgentToolCallsScreen`
- Public reference: https://www.affectui.com/screens/agent-tool-calls
- Data: plain props; the parent owns fetching and the run.

### Purpose

- Showing what one agent can do and what it did – its tools under it as an org chart, and every call it made with its input and output
- Debugging an agent's tool use: which tool is slow, which one fails, what it was called with and what came back
- Letting people decide per tool whether the agent may call it on its own, has to ask first, or not at all

### Props

`onNavigate`, `workspace`, `agent`, `tools`, `calls`, `now`, `live`, `defaultRange`, `onSelect`, `onResolve`, `onModeChange`, `onDisconnect`, `onAddTool`, `onPause`, `loading`, `empty`, `layout`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Tab: Into the chart – it's one Tab stop: the agent's card, or the card you were on
- ← / → / ↑ / ↓: To the nearest card that way – from the agent down to its tools, along a row and between the rows
- Home / End: To the agent, or the last tool
- Enter: Open the card's panel, or close it again – on a call row, the call's
- ↑ / ↓: In the table: from call to call – the table is one Tab stop; on its top edge, make it taller or shorter
- Esc: Close the picker or the panel – the focus goes back where it came from
- Alt / ←: layout="canvas" only: pan with Alt and the arrows, + and - to zoom, ⇧1 to fit

### Accessibility

- Cards are a list with their name, source, state, mode and numbers read out; the table names every call with its time, tool, status, duration and input
- Tabs, the mode switch and the time range menu follow their ARIA patterns; the panel is a region, on a phone a modal sheet that keeps the focus inside
- Rings show for the keyboard only – rows and options inside the panels get them inside their edge

## Agent / Usage

<a id="agent-usage"></a>

What your agent costs – the month added up day by day against the budget, where it lands at this pace in one plain line, and where it went by project or model

- Slug: `agent-usage`
- Export: `AgentUsageScreen`
- Public reference: https://www.affectui.com/screens/agent-usage
- Data: plain props; the parent owns fetching and the run.

### Purpose

- Showing what an agent costs this month – against a budget, and where it lands at this pace
- Answering where the money went – by project or by model – and what stands out
- Making spend feel live: the sum moves as runs finish

### Props

`days`, `daysInMonth`, `budget`, `currency`, `projects / models`, `notes`, `stats`, `latest`, `defaultView`, `defaultSelected`, `onOpenNote`, `onSelect`, `onNavigate`, `labels`, `loading`, `empty`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- ← / →: On the curve: day by day – what it cost that day and the sum so far
- Home / End: On the curve: the first day, today
- Esc: On the curve: hide the day
- ← / →: Projects / Models: switch what Where it went shows
- Tab / Enter: Every project, model and note is a button – Enter opens it

### Accessibility

- The curve is one image whose name says it all – the sum so far, the budget and where it lands; ← → read it day by day through a live line
- Each project or model is a button named with its amount, its share and its change on last month
- The run that just finished is said once through a status line: "+€0.42 · Ingest pipeline"
- Color is never the only sign: the change has its arrow, a warning its icon and words
- Rings show for the keyboard only

## Agent / Workload

<a id="agent-workload"></a>

How busy every agent is, hour by hour – an activity map of each one's run limit with the hour now filling live, the busiest hour, the longest wait and every agent's load right now

- Slug: `agent-workload`
- Export: `AgentWorkloadScreen`
- Public reference: https://www.affectui.com/screens/agent-workload
- Data: plain props; the parent owns fetching and the run.

### Purpose

- Seeing at a glance when each agent is busy, when it is quiet and when it runs into its limit of runs at once
- Finding the hours where runs had to wait, and moving batch work or raising a limit before the next busy stretch

### Props

`title`, `agents`, `runsYesterday`, `now`, `loading`, `empty`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- ← / → / ↑ / ↓: From square to square – the map is one stop in the tab order, the tip follows
- Home / End: To the first or last half hour of the row
- Esc: Hide the tip
- ↑ / ↓: From agent to agent in Agents – the list is one stop in the tab order
- Enter: Open the agent on the right – again on the open agent folds it away

### Accessibility

- The map is named as a whole; each square picked from the keyboard is announced with its agent, half hour and load
- Each agent row is a button that reads its load now, its hours at the limit, its peak and its runs, and says whether it is open
- The load is told by the shade and in numbers, never by color alone; rings show for the keyboard only

## Agent Run / Handoffs

<a id="agent-handoffs"></a>

One agent run as swimlanes – a lane per person, agent and tool, every handoff as an arrow and a row, approvals you decide right on the page

- Slug: `agent-handoffs`
- Export: `AgentRunHandoffsScreen`
- Public reference: https://www.affectui.com/screens/agent-handoffs
- Data: plain props; the parent owns fetching and the run.

### Purpose

- The detail page of one agent run where several agents, people and tools pass work along – who did what, and where it changed hands
- Runs that stop for a person's approval – its handoff is flagged in the history with Approve and Reject right in the row, and the diamond's card asks too

### Props

`title`, `runId`, `lanes`, `tasks`, `steps`, `step`, `onApprove / onReject`, `onStop`, `loading`, `empty`, `workspace`, `onNavigate`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Tab: Through the diagram's lanes and tasks, then the rows and a flagged row's Approve and Reject
- ↑ / ↓: From row to row
- ↑ / ↓: On the line above the handoffs: more or less room for them (with Shift in bigger steps); Home and End for the most and the least – a double click resets it
- Enter: On a row: open or close it – who gave and who took the work, what each did, its state and time; on a task in the diagram: its card
- Esc: Closes a task's card

### Accessibility

- The run's state is a status – it is read out when it changes to waiting, shipped or stopped
- Each row is named with from, to, what changed hands, its state and time, and tells whether it is open
- The diagram is the library's Handoff Swimlanes – every task is a button named with its lane and state
- Rings show for the keyboard only – inside the edge for rows

## AI Chat / Agent Run

<a id="ai-chat-agents"></a>

A narrow chat beside the agents working on your prompt – watch each one's steps on a dot grid; when one gets stuck it says so in the chat and you answer right there

- Slug: `ai-chat-agents`
- Export: `AIChatAgentRunScreen`
- Public reference: https://www.affectui.com/screens/ai-chat-agents
- Data: plain props; the parent owns fetching and the run.

### Purpose

- A chat that hands the work to a team of agents – you see who does what while it happens, not only the answer at the end
- Runs that sometimes need you: a missing connection, an approval before something is sent, a step that failed – answer in the chat or right on the agent

### Props

`prompt`, `onPrompt`, `onResolve`, `chats`, `loading`, `empty`, `workspace`, `onNavigate`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Tab: Into the agents – one Tab stop, then the block's buttons
- ← / →: Along the agents
- ↑ / ↓: Up to the orchestrator and back down
- Enter: Open an agent's steps on the right, Enter again to close
- Esc: Close the steps

### Accessibility

- Each agent is named with its role and state, and what it's stuck on; the block's buttons are a labelled group, the same in the chat
- The thread is a live region – new messages and blocks are read out
- Rings show for the keyboard only – never on the composer

## AI Chat / Agents

<a id="agent-chat"></a>

Chat with an orchestrating agent, the agents at work, and a brief to fill in beside it

- Slug: `agent-chat`
- Export: `AIChatAgentsScreen`
- Public reference: https://www.affectui.com/screens/agent-chat
- Data: plain props; the parent owns fetching and the run.

### Purpose

- The main view of an AI agent or copilot product
- Chats that end in a concrete task – a brief, a draft, a report

### Props

`onNavigate`, `workspace`, `user`, `loading`, `empty`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Public docs omit a keyboard table. Owned screen: Tab through controls, Enter or Space to activate, Escape to close a panel or deny an approval.

### Accessibility

- The brief is the first tab of the App Shell's work area; its Files – brand-guide.md, launch-budget.csv and the product-photos folder – open in tabs of their own, in the shared viewers (a document to write in, a sheet with formulas, a folder with Quick Look); + opens a New tab with them under Suggested
- The tabs are a tablist – ← → move, Delete closes the focused tab, every × is labelled; closing the last folds the work area and the brief comes back when it opens again
- Sidebar items, tabs and toolbar actions are real buttons with labels
- Icons are decorative and hidden from screen readers

## AI Chat / Double Sidebar

<a id="agent-chat-rail"></a>

A plain assistant chat with web search in a double sidebar, like Codex and ChatGPT – icons on the page, the chats with a project switcher, and what it found on the right

- Slug: `agent-chat-rail`
- Export: `AIChatDoubleSidebarScreen`
- Public reference: https://www.affectui.com/screens/agent-chat-rail
- Data: plain props; the parent owns fetching and the run.

### Purpose

- An assistant or search chat in a product with several sections – chats, tasks, runs, files – where the chats need a column of their own
- Chats grouped by project, with a switcher to see one project's chats at a time

### Props

`onNavigate`, `workspace`, `user`, `loading`, `empty`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Tab: Through the icon column, then the sidebar, the chat and the work area
- ⌘ / K: Search, from anywhere in the app
- ↑ / ↓: In the project switcher and the menus
- Esc: Closes a menu, or the sidebar on narrow screens

### Accessibility

- The icon column is a labelled navigation; every icon names itself to screen readers and on hover, the open section is marked as the current page
- The project switcher marks the chosen project; while one is picked, only its chats are listed
- The conversation is Agent / Thread's: the searches fold into one line, the answer types in, Stop ends it, and what it made opens in the work area

## AI Chat / Fix Connection

<a id="ai-chat-connection"></a>

A chat that repairs a broken connection – it tests it step by step beside the chat, explains what's wrong and fixes it, but saves nothing until every check passes

- Slug: `ai-chat-connection`
- Export: `AIChatFixConnectionScreen`
- Public reference: https://www.affectui.com/screens/ai-chat-connection
- Data: plain props; the parent owns fetching and the run.

### Purpose

- A connection broke – an API key, an OAuth app, a webhook – and runs that use it fail: the assistant finds out why instead of showing a red error and a form
- Repairs that touch settings: every check shows beside the chat, the fix changes the field in place with the old value struck through, and nothing is saved until all checks pass and you say so

### Props

`prompt`, `onPrompt`, `onTest`, `onApply`, `onSave`, `chats`, `loading`, `empty`, `workspace`, `onNavigate`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Tab: Through the chat's questions and suggestions, the composer, then Test connection
- ← / →: On the chat's edge: make the chat wider or narrower (Shift for bigger steps)
- Home / End: On the chat's edge: narrowest or widest

### Accessibility

- The thread is a live region – the assistant's findings and questions are read out
- Each check is named with its state and what it found; a changed field reads out as Before and Now
- Names and messages take their direction from their text (dir="auto"); a finding cut short shows in full on hover
- Rings show for the keyboard only – never on the composer

## AI Chat / Overview

<a id="assistant-overview"></a>

The AI workspace start page with your numbers under the composer – activity day by day, recent chats, usage, the files it made and this month against the last

- Slug: `assistant-overview`
- Export: `AIChatOverviewScreen`
- Public reference: https://www.affectui.com/screens/assistant-overview
- Data: plain props; the parent owns fetching and the run.

### Purpose

- The start page of an AI workspace for people who come back every day – what they did, what's left of their plan, what it made for them
- A home that doubles as a dashboard: one composer to start, the numbers right below

### Props

`onNavigate`, `workspace`, `user`, `loading`, `empty`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Tab: From the composer through the activity grid, each card's “N more” and its rows
- ← / →: In the activity grid: a week back or on – the tip says the day and its chats
- ↑ / ↓: In the activity grid: the day before or after
- Home / End: In the activity grid: the first and the last day
- Esc: In the activity grid: hides the tip

### Accessibility

- Every card is a section named by its heading; the rows of chats and files are buttons
- The activity grid is one image with its sum as its label – hovering or tapping a square, or walking the days with the arrow keys, shows its day and count in a small tip – said aloud from the keyboard; the usage bar is a meter with its value; each trend says what it compares, e.g. “+12 on last month”
- Color is never the only signal: the trends carry their sign, the grid its label, and usage over the limit says so in words
- Long names end in “…” before the time; file names keep their extension, so files that differ at the end stay apart

## AI Chat / Progress

<a id="agent-chat-progress"></a>

A plain chat with what the assistant is doing beside it, part of the page – its progress step by step, what it made, and the uploads, apps, web search and skills it used

- Slug: `agent-chat-progress`
- Export: `AIChatProgressScreen`
- Public reference: https://www.affectui.com/screens/agent-chat-progress
- Data: plain props; the parent owns fetching and the run.

### Purpose

- A chat where the assistant works through a task with tools – and people want to see how far it got and what it made, without leaving the conversation
- Agents that write files or use connected apps: the outputs and the apps it touched stay in view beside the chat

### Props

`onNavigate`, `workspace`, `user`, `loading`, `empty`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Tab: Through the tool calls, the composer, the panel's button in the bar, and the panel's sections, steps and outputs
- Esc: Narrow: closes the panel over the chat and returns to the button in the bar
- Enter / Space: Opens a tool call's arguments and result, folds a section, or shows the earlier steps

### Accessibility

- The panel is a labelled region beside the chat; its button in the bar says whether it's open and how many outputs there are
- Tool calls are the Tool Call Card – a button with aria-expanded and its status in words; section heads are buttons with aria-expanded too; closed folds are inert, so focus never lands inside them
- Progress is a list that announces new steps; each step says in words whether it's done or running – not only by its mark
- Long file names give way in the middle – the end and the extension stay, so files that differ at the end stay apart; the full name is in the title and read as one piece
- Nothing made yet, the Outputs section stays away and the bar's button shows no count; no steps yet, Progress says so in a line

## AI Chat / Revenue Analyst

<a id="ai-chat-revenue"></a>

A chat that answers with charts – ask about revenue and get KPI cards and a weekly line against last year, split by region or a forecast with its likely range

- Slug: `ai-chat-revenue`
- Export: `AIChatRevenueAnalystScreen`
- Public reference: https://www.affectui.com/screens/ai-chat-revenue
- Data: plain props; the parent owns fetching and the run.

### Purpose

- A chat that answers questions about numbers with something to look at – KPI cards and a chart under a few plain lines
- Letting people ask about exactly the part they mean – drag across weeks on a line chart, or click a bar, and ask right there, the way you'd select a sentence
- Analytics, finance or reporting assistants where the trend matters more than the sentence

### Props

`onAsk`, `focus`, `chart`, `turns`, `chats`, `loading`, `empty`, `onNavigate`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Tab: Into a chart – ← / → step through its points, Home / End jump
- Enter / ← / →: On a line chart: Enter starts a pick at the highlighted point, the arrows stretch it, Enter again opens the field to ask about it
- Enter / Space: On a bar: pick it and ask about it
- Enter: In the composer or the field over a pick: ask
- Esc: Close the field over a pick – back to the chart it came from

### Accessibility

- Every chart is focusable and named by its caption; stepping through it shows each point's numbers in a tooltip that screen readers hear
- The field over a pick is named with what's picked and its numbers; its keys show under the chart once the chart has the keyboard's focus
- The answer is marked busy while its words arrive; a polite live region says when it is working and when something was copied
- Rings show for the keyboard only – never on the text fields

## AI Chat / Run

<a id="agent-run"></a>

One autonomous agent run: the plan ticking through its steps, the tool calls, an approval it waits on and the draft it wrote

- Slug: `agent-run`
- Export: `AIChatRunScreen`
- Public reference: https://www.affectui.com/screens/agent-run
- Data: plain props; the parent owns fetching and the run.

### Purpose

- The detail view of one autonomous agent run – a background task, a scheduled job, a long workflow
- Runs that pause for a human before they send, pay or publish something

### Props

`title`, `steps`, `draft`, `files`, `agent`, `autoRun`, `onApprove`, `onDeny`, `onStop`, `onDone`, `onNavigate`, `workspace`, `user`, `loading`, `empty`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Public docs omit a keyboard table. Owned screen: Tab through controls, Enter or Space to activate, Escape to close a panel or deny an approval.

### Accessibility

- Sidebar items, the run actions and the panel toggle are real buttons with labels
- The plan marks the current step with aria-current and announces progress; tool calls and approvals announce their status
- Approve and deny work from the keyboard (⌘↵ / Esc), the diff with Tab, Y and N
- The work area's first tab is Needs your input (with its count); the run's files open in tabs of their own – the tabs are a tablist, ← → move, Delete closes the focused tab, closing the last folds the work area
- Icons are decorative and hidden from screen readers

## AI Chat / Spend Planner

<a id="ai-chat-spend"></a>

A chat about what AI costs you – spend by provider and model, the weekly trend and a plan to play with: move three levers and the savings and the forecast follow

- Slug: `ai-chat-spend`
- Export: `AIChatSpendPlannerScreen`
- Public reference: https://www.affectui.com/screens/ai-chat-spend
- Data: plain props; the parent owns fetching and the run.

### Purpose

- A chat about what AI costs – where the money goes, how it grows, and what to change – that answers with charts
- Letting people try a plan before they commit: move a few levers and see the savings and the forecast follow
- Asking about exactly the part they mean – drag across weeks on a line, or click a provider's bar

### Props

`onAsk`, `chart`, `levers`, `turns`, `chats`, `loading`, `empty`, `onNavigate`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Tab: Through the levers, the charts and the buttons
- ← / →: On a slider: 5% at a time – on a line chart: from point to point
- Space: On the batch switch: on or off
- Enter: On a line chart: start a pick, stretch it with the arrows, Enter again to ask – on a bar: pick it
- Esc: Close the field over a pick – back to the chart

### Accessibility

- Each slider is named by its lever and says what it saves; the batch switch is a role="switch"
- Every chart is focusable and named by its caption; stepping through it shows each point's numbers in a tooltip screen readers hear
- The answer is marked busy while its words arrive; a polite live region says when it is working and when something was copied
- Rings show for the keyboard only – never on the text fields

## AI Chat / Start

<a id="assistant-home"></a>

AI assistant start page: greeting, prompt box with tools, connected apps and suggestions

- Slug: `assistant-home`
- Export: `AIChatStartScreen`
- Public reference: https://www.affectui.com/screens/assistant-home
- Data: plain props; the parent owns fetching and the run.

### Purpose

- The first screen of an AI assistant or copilot
- A start page that leads straight into a prompt

### Props

`onNavigate`, `workspace`, `user`, `loading`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Public docs omit a keyboard table. Owned screen: Tab through controls, Enter or Space to activate, Escape to close a panel or deny an approval.

### Accessibility

- Sidebar items, projects and the collapse toggle are real buttons with labels
- The work area (folded away to start, its icon in the top right corner) has the App Shell's tabs: a New tab with the address field, Tools and Suggested; + opens another, × closes one, Delete closes the focused tab, and closing the last folds the work area – the focus moves to its open button
- Icons are decorative and hidden from screen readers

## AI Chat / Workflow Builder

<a id="ai-chat-workflow"></a>

A chat that builds your automation on a canvas beside it – it tests each step with sample rows, fixes what breaks and asks before it touches real data

- Slug: `ai-chat-workflow`
- Export: `AIChatWorkflowBuilderScreen`
- Public reference: https://www.affectui.com/screens/ai-chat-workflow
- Data: plain props; the parent owns fetching and the run.

### Purpose

- An assistant that builds automations for you – you watch the workflow take shape and see every test run, not only a summary at the end
- Workflows that read and write real data: test on sample rows first, show what each step got and gave, and ask before anything real is touched
- Workflows that branch – ideas without a brief go to their own follow-up step, a check sends posts down a passed or a failed path; a path nothing took shows dashed as skipped. Each group is a coloured tag, on the canvas and in the logs

### Props

`prompt`, `onPrompt`, `onRun`, `onResolve`, `onPublish`, `chats`, `loading`, `empty`, `workspace`, `onNavigate`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Tab: Into the steps – one Tab stop
- ← / → / ↑ / ↓: To the nearest step in that direction, as it's drawn – along the flow and down into a branch; a step out of sight glides into view
- Home / End: To the first and the last step
- Enter: Show the step's data in the logs
- Esc: Close the open sheet
- ← / → / ↑ / ↓: On a pane's edge: make the chat, the logs or the steps list bigger or smaller (Shift for bigger steps)
- Home / End: On a pane's edge: smallest or largest size

### Accessibility

- Each step is named with its state and how long it took; the logs list is a set of toggle buttons, Input and Output are tabs, the step's data is a named region you can scroll by keyboard
- Names, tasks and cells take their direction from their text (dir="auto"), so Arabic or Hebrew reads right to left; anything cut short shows in full on hover
- The thread is a live region – new messages and questions are read out
- The sheet card in the chat and the sheet's name in the logs open it as a dialog over the canvas – focus goes to Close, Esc closes it and focus returns to what opened it
- Rings show for the keyboard only – never on the composer

## AI Search / Prompt Explorer

<a id="prompt-explorer"></a>

What people ask AI assistants – type a prompt on a soft gradient hero and see related searches with their volume, analyse them, and browse popular and trending keywords

- Slug: `prompt-explorer`
- Export: `AISearchPromptExplorerScreen`
- Public reference: https://www.affectui.com/screens/prompt-explorer
- Data: plain props; the parent owns fetching and the run.

### Purpose

- AI search and answer-engine tools – what people ask ChatGPT and other assistants, how often, and whether it grows
- Keyword or prompt research with a search-first start: type, see completions with their volume, analyse
- A product's home that leads with one field on a calm gradient, with lists of what's popular under it

### Props

`onNavigate`, `workspace`, `title`, `prompts`, `popular`, `rising / falling`, `onAnalyse`, `loading`, `empty`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- ↓ / ↑: In the field: through the relevant searches
- Enter: Pick the highlighted search, or analyse what you typed – with Bulk analysis Enter starts a new line
- ⌘ / Enter: Analyse every line in Bulk analysis
- Esc: Close the relevant searches
- ← / →: Between Prompts and Page, and between Rising and Falling

### Accessibility

- The field is a combobox with its searches as a listbox – the highlighted one is read out as you move
- Each keyword is a button named with its volume and change; the switches are radio groups and Bulk analysis a switch
- Rings show for the keyboard only – never on the field, whose card just gets a firmer edge

## AI Search / Regions

<a id="brand-regions"></a>

Where a brand shows up in AI answers, country by country – a world map shaded by visibility, share of voice or sentiment, with the regions ranked beside it

- Slug: `brand-regions`
- Export: `AISearchRegionsScreen`
- Public reference: https://www.affectui.com/screens/brand-regions
- Data: plain props; the parent owns fetching and the run.

### Purpose

- AI search analytics: in which countries a brand shows up in answers, how much of the conversation it owns and how people feel about it
- Any number per country you want to read on a map and as a ranked list at the same time

### Props

`onNavigate`, `brand`, `regions`, `answers`, `date`, `defaultTab`, `onTab`, `onAnswers`, `loading`, `empty`, `workspace`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- ← / →: Between the tabs, the periods and the measures
- Tab: Into the regions – the list is one Tab stop
- ↑ / ↓: From country to country – each one lights up on the map with its card
- Home / End: To the first or the last country
- Enter: Zoom the map to the country's part of the world, Enter again for the whole world

### Accessibility

- The map is one image with a name; every number on it is also in the list, which screen readers walk
- Each row is named with its country, the measure, the value and how much it moved
- Tabs, periods and measures follow their ARIA patterns; filters and Chart config are menus
- Rings show for the keyboard only – inside the edge for rows and segment buttons

## Analytics

<a id="analytics"></a>

Revenue dashboard: key figures, revenue by channel, breakdown, top products and weekly trends

- Slug: `analytics`
- Export: `AnalyticsScreen`
- Public reference: https://www.affectui.com/screens/analytics
- Data: plain props; the parent owns fetching and the run.

### Purpose

- Revenue, product or marketing dashboards
- Overview pages that combine key figures and charts

### Props

`onNavigate`, `workspace`, `user`, `loading`, `empty`, `onConnect`, `className`, `stats`, `breakdown`, `products`, `channels`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Public docs omit a keyboard table. Owned screen: Tab through controls, Enter or Space to activate, Escape to close a panel or deny an approval.

### Accessibility

- Sidebar items, tabs and toolbar actions are real buttons with labels
- Icons are decorative and hidden from screen readers

## App Shell Flat

<a id="app-shell-flat"></a>

The App Shell laid flat – gray sidebar, an edge-to-edge page and the work area beside it, split by single hairlines

- Slug: `app-shell-flat`
- Export: `AppShellFlatScreen`
- Public reference: https://www.affectui.com/screens/app-shell-flat
- Data: plain props; the parent owns fetching and the run.

### Purpose

- Tools and dashboards that should feel calm and edge to edge, like Linear or Notion
- Dense screens – tables, boards, editors – that want every pixel instead of a framed panel

### Props

`header`, `children`, `active`, `onNavigate`, `workspace`, `user`, `nav`, `projects`, `chats`, `onOpenChat`, `groups`, `workArea`, `panel`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Public docs omit a keyboard table. Owned screen: Tab through controls, Enter or Space to activate, Escape to close a panel or deny an approval.

### Accessibility

- Sidebar items, projects and the collapse toggle are real buttons with labels; folded to a rail, each icon names itself in a tooltip
- Icons are decorative and hidden from screen readers

## App Shell Floating

<a id="app-shell-floating"></a>

The App Shell with the sidebar as its own layer – a white card floating on the gray page, the page lying flat beside it, and the work area mirrored

- Slug: `app-shell-floating`
- Export: `AppShellFloatingScreen`
- Public reference: https://www.affectui.com/screens/app-shell-floating
- Data: plain props; the parent owns fetching and the run.

### Purpose

- Apps that want a light, lifted feel – the navigation as a white card floating on a soft gray page
- Building your own screens on the same frame as the other affectUI screens – same props as App Shell Inset

### Props

`children`, `active`, `onNavigate`, `workspace`, `user`, `nav`, `projects`, `chats`, `onOpenChat`, `groups`, `workArea`, `panel`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Public docs omit a keyboard table. Owned screen: Tab through controls, Enter or Space to activate, Escape to close a panel or deny an approval.

### Accessibility

- Sidebar items, projects and the collapse toggle are real buttons with labels; folded to a rail, each icon names itself in a tooltip
- Icons are decorative and hidden from screen readers

## App Shell Inset

<a id="app-shell"></a>

Collapsible sidebar with workspace, menu, projects and account, and a resizable work area on the right – tools, browser and suggested sources – the frame every screen sits in

- Slug: `app-shell`
- Export: `AppShellInsetScreen`
- Public reference: https://www.affectui.com/screens/app-shell
- Data: plain props; the parent owns fetching and the run.

### Purpose

- The base of an AI assistant, internal tool or SaaS dashboard
- Building your own screens on the same frame as the other affectUI screens

### Props

`children`, `active`, `onNavigate`, `workspace`, `user`, `nav`, `projects`, `chats`, `onOpenChat`, `sidebarWidth`, `header`, `sideCards`, `workArea`, `panel`, `panelTitle`, `panelHeading`, `defaultPanelOpen`, `panelWidth`, `layout`, `className`, `EmptyState`, `Spinner`, `Skeleton, Loading`, `useWorkArea(options)`, `ShellArtifact`, `ArtifactChips`, `WorkspacePanel tools`, `WorkspacePanel sources`, `WorkspacePanel onOpen`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Shift / F10: On a work area tab: Close, Close others, Close tabs to the right, Close all – a right click opens the same menu
- ← → / Home / End: Work area tabs: one Tab stop – move between the tabs, the one you land on comes to the front
- Delete / Backspace: Close the focused tab – its neighbour comes to the front and takes the focus; closing the last one folds the work area away and the focus moves to its open button
- Enter / Space: On +: a New tab, focused
- ↑ ↓ ← → / Shift + arrows / ⌘ + arrows: Sheet: move the active cell, extend the selection, jump to the edge of the data
- Tab / Shift Tab / Enter / Shift Enter: Sheet: move right / left / down / up like Excel; Tab at the last column (Shift Tab at A) leaves the sheet
- Type / F2 / Enter / Esc: Sheet: typing replaces the cell, F2 or a double-click edits in place, Enter or Tab writes, Esc cancels; = starts a formula and a click on a cell adds its name
- ⌘A / ⌘C / ⌘X / ⌘V / ⌘Z / ⇧⌘Z / ⌘B / Delete: Sheet: select all, copy / cut / paste as tab-separated text, undo, redo, bold, clear the selection
- ⌘B / ⌘I / ⌘U / ⇧⌘X / ⌘E / ⌘K: Document: bold, italic, underline, strikethrough, inline code, link
- ⇧⌘7 / ⇧⌘8 / ⇧⌘9 / ⌘Enter / Tab: Document: numbered, bulleted and checklist; ⌘Enter ticks a checklist item; Tab / Shift Tab nest a list item; "# ", "- ", "1. ", "[ ] " or "> " at the start of a line format it
- ↑ ↓ / Shift ↑ ↓ / ⌘A / Enter / Space: Folder: move, extend, select all, open (a file in its own tab, a folder in place), Quick Look; type a name's start to jump to it
- ⌘[ / ⌘] / ⌘↑ / F2 / ⌘D / ⌘⌫ / ⇧⌘N / ⌘1 / ⌘2 / ⌘F: Folder: back, forward, up, rename, duplicate, move to trash, new folder, list / icons, search
- Shift F10 / Context menu key: The context menu on the active cell, the caret, the selected item, the code or the image; ↑ ↓ move, → opens a submenu, ← and Esc go back

### Accessibility

- The work area's tabs are a role="tablist" with a roving tabindex; each tab controls its role="tabpanel"; every × is labelled "Close " and + is "New tab"
- The artifact toolbars are role="toolbar" with one Tab stop; the sheet a role="grid" with aria-activedescendant; the document a multi-line textbox; the folder a multi-select listbox; Quick Look a dialog; context menus role="menu" – every item with an icon, disabled ones aria-disabled
- Changes, sorts and formula results are announced in a polite live region
- Sidebar items, projects and the collapse toggle are real buttons with labels; folded to a rail, each icon names itself in a tooltip
- Icons are decorative and hidden from screen readers
- The edges are separators you can focus: arrow keys resize (Shift for bigger steps), Home and End jump to the minimum and maximum
- The work area is a labelled landmark; while it's folded away it's inert, and its icon in the top right brings it back

## App Shell Island

<a id="app-shell-island"></a>

The App Shell with the sidebar as its own layer – a rounded gray panel set into the white page, the page lying flat beside it, and the work area mirrored

- Slug: `app-shell-island`
- Export: `AppShellIslandScreen`
- Public reference: https://www.affectui.com/screens/app-shell-island
- Data: plain props; the parent owns fetching and the run.

### Purpose

- Apps that want the navigation to stand apart as its own panel while the page stays open and white
- Building your own screens on the same frame as the other affectUI screens – same props as App Shell Inset

### Props

`children`, `active`, `onNavigate`, `workspace`, `user`, `nav`, `projects`, `chats`, `onOpenChat`, `groups`, `workArea`, `panel`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Public docs omit a keyboard table. Owned screen: Tab through controls, Enter or Space to activate, Escape to close a panel or deny an approval.

### Accessibility

- Sidebar items, projects and the collapse toggle are real buttons with labels; folded to a rail, each icon names itself in a tooltip
- Icons are decorative and hidden from screen readers

## CRM

<a id="crm"></a>

Company list with pipelines, open views as tabs and an editable data table

- Slug: `crm`
- Export: `CRMScreen`
- Public reference: https://www.affectui.com/screens/crm
- Data: plain props; the parent owns fetching and the run.

### Purpose

- Sales, customer or partner lists in an internal tool
- Any record list people edit like a spreadsheet

### Props

`onNavigate`, `workspace`, `user`, `loading`, `empty`, `onAdd`, `className`, `companies`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Public docs omit a keyboard table. Owned screen: Tab through controls, Enter or Space to activate, Escape to close a panel or deny an approval.

### Accessibility

- Sidebar items, tabs and toolbar actions are real buttons with labels
- Icons are decorative and hidden from screen readers

## Evals

<a id="evals"></a>

Prompt evaluation dashboard: pass rate by version, reviewable prompt changes and test cases you can re-run

- Slug: `evals`
- Export: `EvalsScreen`
- Public reference: https://www.affectui.com/screens/evals
- Data: plain props; the parent owns fetching and the run.

### Purpose

- Eval dashboards for prompts, agents or LLM features
- Comparing prompt or model versions against a fixed test suite

### Props

`onNavigate`, `workspace`, `user`, `loading`, `empty`, `onAddCase`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Public docs omit a keyboard table. Owned screen: Tab through controls, Enter or Space to activate, Escape to close a panel or deny an approval.

### Accessibility

- Sidebar items, the version menu, filters and Run eval are real buttons with labels
- Test case rows are focusable and select with Enter or Space
- Prompt changes are reviewed with the keyboard: Tab between changes, Y accepts, N rejects
- Icons are decorative and hidden from screen readers

## Folders / Detail

<a id="folder"></a>

Inside one folder: breadcrumbs, file cards with previews, and an empty state

- Slug: `folder`
- Export: `FoldersDetailScreen`
- Public reference: https://www.affectui.com/screens/folder
- Data: plain props; the parent owns fetching and the run.

### Purpose

- Detail view of a project, folder or collection
- Pairs with Folders / Overview

### Props

`folder`, `onNavigate`, `workspace`, `user`, `loading`, `empty`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Public docs omit a keyboard table. Owned screen: Tab through controls, Enter or Space to activate, Escape to close a panel or deny an approval.

### Accessibility

- Sidebar items, projects and the collapse toggle are real buttons with labels
- Icons are decorative and hidden from screen readers

## Folders / Overview

<a id="files"></a>

Folder overview with tabs, search, sort, grid/list toggle and file templates

- Slug: `files`
- Export: `FoldersOverviewScreen`
- Public reference: https://www.affectui.com/screens/files
- Data: plain props; the parent owns fetching and the run.

### Purpose

- File, knowledge or document areas in an app
- Overviews of projects or workspaces as cards

### Props

`onNavigate`, `workspace`, `user`, `loading`, `empty`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Public docs omit a keyboard table. Owned screen: Tab through controls, Enter or Space to activate, Escape to close a panel or deny an approval.

### Accessibility

- Sidebar items, projects and the collapse toggle are real buttons with labels
- Icons are decorative and hidden from screen readers

## Integrations

<a id="integrations"></a>

App directory with a sticky header, categories, search and connect states

- Slug: `integrations`
- Export: `IntegrationsScreen`
- Public reference: https://www.affectui.com/screens/integrations
- Data: plain props; the parent owns fetching and the run.

### Purpose

- Settings or marketplace pages that list apps to connect
- Showing which tools are connected at a glance

### Props

`onNavigate`, `workspace`, `user`, `loading`, `empty`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Public docs omit a keyboard table. Owned screen: Tab through controls, Enter or Space to activate, Escape to close a panel or deny an approval.

### Accessibility

- Sidebar items, projects and the collapse toggle are real buttons with labels
- Icons are decorative and hidden from screen readers

## Kanban Board

<a id="kanban"></a>

Issues on a board by priority – drag cards between columns, switch to a list, filter and sort

- Slug: `kanban`
- Export: `KanbanBoardScreen`
- Public reference: https://www.affectui.com/screens/kanban
- Data: plain props; the parent owns fetching and the run.

### Purpose

- Issue, bug or task tracking where work moves through stages
- Any list people sort by dragging into columns

### Props

`onNavigate`, `workspace`, `user`, `loading`, `empty`, `className`, `columns`, `cards`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Tab: Move through the cards; Filter, Sort and the view switch are buttons
- Enter: Open the focused card or row
- ⌘ Enter: Send a comment in an open issue, or create the issue in the New issue window
- Esc: Close the New issue window

### Accessibility

- Columns are labelled sections, cards are labelled and focusable
- Board / List is a radio group; Filter and Sort are menus with checked items
- Status and priority marks are decorative – the status is written next to them
- An open issue edits its title and description in place; status, priority, assignee, labels and project are menus with checked items, and every change shows up in the activity

## Mail / Inbox

<a id="mail-inbox"></a>

A mailbox a mail agent sorts for you – what needs you, what it already drafted a reply to and what is only an update, each in a group you can fold

- Slug: `mail-inbox`
- Export: `MailInboxScreen`
- Public reference: https://www.affectui.com/screens/mail-inbox
- Data: plain props; the parent owns fetching and the run.

### Purpose

- A mailbox or support inbox an agent triages – what needs a person, what it already answered in a draft, what is only an update
- Lists that should read like mail: who wrote, the subject and the start of the message on one line, a label and when it came

### Props

`mail`, `onSend`, `loading`, `empty`, `workspace`, `onNavigate`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Tab: To the mailbox and Filter (or Archive and Mark as read with mail picked), Select all, each group head, then the list – one stop for all rows
- ↑ / ↓: In the list: the mail above or below
- Home / End: In the list: the first or last mail in view
- Enter: On a mail: open it in a tab of its own in the work area
- Space: On a mail: pick it, or put it back
- Enter / Space: On a group head: fold it or open it
- ⌘ / Enter: In the reply: send it
- Enter: On an attachment: open it in a tab of its own
- ⌘ / Enter: In a new mail: send it
- Enter / Esc: In Draft with AI's field: write the mail from what you typed, or close it
- Shift / F10: On a mail: its menu – read or unread, star, label, move to a group, snooze, archive, delete

### Accessibility

- A real table with column headers; each group head is a button that says whether it is open
- Unread mail is set firmer and its blue dot is named Unread; an attachment is read out by its name
- Picked rows carry aria-selected, the count of picked mail is read out as it changes, and Select all shows a dash while only some are picked
- Mail opens in a tab of its own in the App Shell's work area; with every tab closed it shows an empty state
- Names and subjects take their direction from their text (dir="auto")
- Rings show for the keyboard only

## Onboarding

<a id="onboarding"></a>

First-run flow of an AI workspace: workspace setup, tool connections, team invites and a first agent, with a getting-started checklist

- Slug: `onboarding`
- Export: `OnboardingScreen`
- Public reference: https://www.affectui.com/screens/onboarding
- Data: plain props; the parent owns fetching and the run.

### Purpose

- The first minutes after sign-up in a workspace or AI product
- Guided setup that people can skip and pick up again later

### Props

`defaultStep`, `defaultInvites`, `onComplete`, `onNavigate`, `workspace`, `user`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Public docs omit a keyboard table. Owned screen: Tab through controls, Enter or Space to activate, Escape to close a panel or deny an approval.

### Accessibility

- Each step is a form: Enter continues, the primary button submits
- The steps in the left column are buttons that jump to each step; the current one has aria-current
- Tool toggles are switches, templates a radio group; email chips can be removed with their button or Backspace
- Step transitions and checkmarks turn off with prefers-reduced-motion

## Onboarding / Brand

<a id="onboarding-brand"></a>

Second step of setting up an AI assistant: the company's name and the short forms customers use, suggested from the website, while the assistant's card fills in as you type

- Slug: `onboarding-brand`
- Export: `OnboardingBrandScreen`
- Public reference: https://www.affectui.com/screens/onboarding-brand
- Data: plain props; the parent owns fetching and the run.

### Purpose

- The step after the website when setting up an AI assistant that speaks for a company
- Anywhere one thing goes by several names – short forms, old names – and the product should know all of them

### Props

`domain`, `defaultNames`, `onContinue`, `onBack`, `onLogout`, `email`, `product`, `logo`, `layout`, `autoFocus`, `step / steps`, `autoType`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Public docs omit a keyboard table. Owned screen: Tab through controls, Enter or Space to activate, Escape to close a panel or deny an approval.

### Accessibility

- One form: Enter or a comma adds a name as a chip; Enter on the empty field continues
- Every chip has a remove button; Backspace in the empty field takes the last chip back
- The count of names is announced in a polite live line under the chips
- The dashboard on the right is decoration and hidden from assistive tech
- Animations turn off with prefers-reduced-motion

## Onboarding / Ready

<a id="onboarding-ready"></a>

Last step of setting up an AI assistant: a quiet summary of what it learned from, its name, voice and handover, each with Edit, before the dashboard comes alive

- Slug: `onboarding-ready`
- Export: `OnboardingReadyScreen`
- Public reference: https://www.affectui.com/screens/onboarding-ready
- Data: plain props; the parent owns fetching and the run.

### Purpose

- The end of a setup flow – a calm look back at the answers before people start
- When the product comes alive with what they just set up and that moment is worth showing

### Props

`domains`, `brand / aliases`, `name`, `tone`, `length`, `handoverTo`, `onFinish`, `onEdit`, `onBack`, `autoFocus`, `step / steps`, `email, product, logo, layout, onLogout, className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Public docs omit a keyboard table. Owned screen: Tab through controls, Enter or Space to activate, Escape to close a panel or deny an approval.

### Accessibility

- The summary is a description list – each answer read with its label
- Every Edit button names what it edits ("Edit voice")
- The dashboard on the right is decoration and hidden from assistive tech
- With prefers-reduced-motion the dashboard is live at once, without the glide

## Onboarding / Tone

<a id="onboarding-tone"></a>

Third step of setting up an AI assistant: a short form for its name, tone, reply length and who takes over when it isn't sure, with a test chat that answers in that tone

- Slug: `onboarding-tone`
- Export: `OnboardingToneScreen`
- Public reference: https://www.affectui.com/screens/onboarding-tone
- Data: plain props; the parent owns fetching and the run.

### Purpose

- A step that needs a few settings at once – a short form instead of a single field
- Setting up how an AI assistant or agent behaves, with its effect shown live next to it

### Props

`domain`, `brand`, `aliases`, `defaultName`, `defaultTone`, `defaultLength`, `defaultHandover`, `defaultEmail`, `onContinue`, `onBack`, `layout`, `autoFocus`, `step / steps`, `email, product, logo, onLogout, className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Public docs omit a keyboard table. Owned screen: Tab through controls, Enter or Space to activate, Escape to close a panel or deny an approval.

### Accessibility

- Every field has its label on top; tone and reply length are radio groups – one tab stop each, arrow keys move the choice
- The handover is a switch labelled by its row; turning it off disables the address field
- Enter in a field continues; an invalid address is marked with aria-invalid and Continue stays off
- The dashboard on the right is decoration and hidden from assistive tech
- Animations turn off with prefers-reduced-motion

## Onboarding / Website

<a id="onboarding-website"></a>

First step of setting up an AI assistant: the website, docs and help center it should learn from as chips, while the dashboard shows each domain landing in its Knowledge table

- Slug: `onboarding-website`
- Export: `OnboardingWebsiteScreen`
- Public reference: https://www.affectui.com/screens/onboarding-website
- Data: plain props; the parent owns fetching and the run.

### Purpose

- The first step after sign-up for an AI assistant or agent that learns from a company's own pages
- Flows where every answer visibly sets up the product people are about to use – the dashboard glides to where each answer lands

### Props

`defaultDomains`, `onContinue`, `onBack`, `onLogout`, `email`, `product`, `layout`, `autoFocus`, `step / steps`, `autoType`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Public docs omit a keyboard table. Owned screen: Tab through controls, Enter or Space to activate, Escape to close a panel or deny an approval.

### Accessibility

- One form: Enter adds what's in the field as a chip, Enter on the empty field continues; comma or space adds too
- Every chip has a remove button; Backspace in the empty field takes the last chip back
- Invalid domains are marked with aria-invalid and explained in a polite live hint under the field
- The dashboard on the right is decoration and hidden from assistive tech
- Animations turn off with prefers-reduced-motion

## Pull Requests / List

<a id="pull-requests"></a>

A repository's pull requests with a git graph beside them – stacks climb out of main in lanes of their own, with checks, reviews and the size of every change

- Slug: `pull-requests`
- Export: `PullRequestsListScreen`
- Public reference: https://www.affectui.com/screens/pull-requests
- Data: plain props; the parent owns fetching and the run.

### Purpose

- The pull requests of a repository – yours, your team's and the ones your agents open
- Teams that stack pull requests: the graph shows what builds on what, right next to the checks and reviews

### Props

`pullRequests`, `people`, `repo`, `onOpen`, `onNew`, `workspace`, `loading`, `empty`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Tab: Through the tabs, Filter, the search and the rows
- ↑ / ↓: From row to row
- Enter: Open the pull request

### Accessibility

- The list is a table; every row is named with its number, title, author and where the review stands
- The graph is drawing only – the branch and its base are in the row's words
- Rings show for the keyboard only

## Schedule

<a id="schedule"></a>

Your week of meetings in an app – what's up next as cards with a join link, a calendar by day, week, month or year, and every meeting to open with its people

- Slug: `schedule`
- Export: `ScheduleScreen`
- Public reference: https://www.affectui.com/screens/schedule
- Data: plain props; the parent owns fetching and the run.

### Purpose

- A calendar page in your app – the week at a glance, with what's next on top
- Meetings with people and a call link, where a click shows who's coming and what it's about

### Props

`events`, `calendars`, `today`, `now`, `onNewMeeting`, `loading`, `empty`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Tab: Through the cards up next, the search, Today, This week, the range, the filter, ‹ › and the meetings
- Enter: Open a meeting in a window over the app; on the range, pick a day to jump to
- Esc: Close the window – the focus goes back to the meeting

### Accessibility

- Each card up next reads its title, time and when it starts
- Today and This week say which is on; the range reads what it shows; a reply is a word, not only a colour
- Rings show for the keyboard only

## Settings / Billing

<a id="settings-subscription"></a>

Billing in the settings: the plan with the upcoming bill and usage, plans with monthly or yearly pricing and an add-on, billing address and card, invoices and cancel

- Slug: `settings-subscription`
- Export: `SettingsBillingScreen`
- Public reference: https://www.affectui.com/screens/settings-subscription
- Data: plain props; the parent owns fetching and the run.

### Purpose

- The billing page of an app's settings – plan, usage, invoices and payment in one place
- Seat-based plans with add-ons and a monthly or yearly price

### Props

`onNavigate`, `workspace`, `user`, `loading`, `empty`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Public docs omit a keyboard table. Owned screen: Tab through controls, Enter or Space to activate, Escape to close a panel or deny an approval.

### Accessibility

- Usage bars carry their share as a label; tables use table roles
- Show details and Compare plans are buttons with aria-expanded
- Cancel asks first in a small dialog; every action is announced in a status toast

## Settings / General

<a id="settings-general"></a>

Workspace settings with a settings sidebar: icon, name and address as rows, a company context for the assistant and a danger zone that asks for the name

- Slug: `settings-general`
- Export: `SettingsGeneralScreen`
- Public reference: https://www.affectui.com/screens/settings-general
- Data: plain props; the parent owns fetching and the run.

### Purpose

- The general page of a workspace's settings
- Any settings page with a free-text field the assistant reads, like a company or team context

### Props

`workspace`, `onSave`, `onDelete`, `onNavigate`, `user`, `loading`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Public docs omit a keyboard table. Owned screen: Tab through controls, Enter or Space to activate, Escape to close a panel or deny an approval.

### Accessibility

- Every field has a visible label; the icon's remove button and the field size button carry their own labels
- Deleting asks for the workspace's name first; the button stays disabled until it matches
- Saves are announced in a status toast

## Settings / Models

<a id="settings-models"></a>

Model settings with a settings sidebar: default chat and image models, every provider's models grouped by hosting region with a switch each, custom endpoints and your own API keys

- Slug: `settings-models`
- Export: `SettingsModelsScreen`
- Public reference: https://www.affectui.com/screens/settings-models
- Data: plain props; the parent owns fetching and the run.

### Purpose

- The models page of an AI workspace's settings
- Admin pages that switch many items on and off in groups, each with who may use it

### Props

`providers`, `defaultChat`, `defaultImage`, `keys`, `onSave`, `onNavigate`, `workspace`, `user`, `loading`, `empty`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Public docs omit a keyboard table. Owned screen: Tab through controls, Enter or Space to activate, Escape to close a panel or deny an approval.

### Accessibility

- Provider cards are buttons with aria-expanded; searching opens every card with a match
- Each model has a switch (role="switch") and an access menu labelled with the model's name
- Adding a custom model or key is a small form: Enter adds, Escape cancels; the key field is a password field
- The Model Wheel next to Auto stands still with prefers-reduced-motion; screen readers get one sentence for it

## Settings / Notifications

<a id="settings-notifications"></a>

Notification settings with a settings sidebar: a daily digest with its time, a table of notification types by email, mobile, both or inbox only, and quiet hours at night

- Slug: `settings-notifications`
- Export: `SettingsNotificationsScreen`
- Public reference: https://www.affectui.com/screens/settings-notifications
- Data: plain props; the parent owns fetching and the run.

### Purpose

- The notifications page of a person's settings
- Any list of event types that each need a delivery choice

### Props

`notifications`, `onSave`, `onNavigate`, `workspace`, `user`, `loading`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Public docs omit a keyboard table. Owned screen: Tab through controls, Enter or Space to activate, Escape to close a panel or deny an approval.

### Accessibility

- Switches use role="switch" with aria-checked and the row's title as their name
- Each channel menu is labelled with its type, e.g. "Where to send Mentions"; the table head's Notify on sets every row at once
- Rows that only appear with their switch (digest time, quiet hours) rise in and stand still with prefers-reduced-motion

## Settings / Preferences

<a id="settings-preferences"></a>

Personal preferences with a settings sidebar: default models with Auto, language and appearance, chat tools as tiles, custom instructions and the memories it kept

- Slug: `settings-preferences`
- Export: `SettingsPreferencesScreen`
- Public reference: https://www.affectui.com/screens/settings-preferences
- Data: plain props; the parent owns fetching and the run.

### Purpose

- The preferences page of a person's settings in an AI product
- Personal defaults that sit on top of what the workspace allows

### Props

`preferences`, `providers`, `onSave`, `onNavigate`, `workspace`, `user`, `loading`, `empty`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Public docs omit a keyboard table. Owned screen: Tab through controls, Enter or Space to activate, Escape to close a panel or deny an approval.

### Accessibility

- Chat tools are buttons with role="checkbox"; the appearance choice is a radio group
- Paused instructions keep their text but disable the fields, so nothing is typed into them by mistake
- Each memory has a Forget button named after it
- The Model Wheel next to Auto stands still with prefers-reduced-motion

## Settings / Privacy

<a id="settings-privacy"></a>

Privacy settings with a settings sidebar: switches for analytics and training on chats, active sessions to sign out, shared chats and a danger zone to export or delete every chat

- Slug: `settings-privacy`
- Export: `SettingsPrivacyScreen`
- Public reference: https://www.affectui.com/screens/settings-privacy
- Data: plain props; the parent owns fetching and the run.

### Purpose

- The privacy page of a person's settings in an AI product
- Pages that list sessions or shared links someone may want to revoke

### Props

`privacy`, `onSave`, `onExport`, `onDeleteChats`, `onNavigate`, `workspace`, `user`, `loading`, `empty`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Public docs omit a keyboard table. Owned screen: Tab through controls, Enter or Space to activate, Escape to close a panel or deny an approval.

### Accessibility

- Switches use role="switch" with aria-checked; Manage cookies has aria-expanded and opens its choices right below
- The shared chats' filter is a tab list; stopping a share is a button named after the chat
- The current device can't be signed out from here – it carries a This device badge instead of a button
- Deleting every chat asks once more before it happens

## Settings / Profile

<a id="settings-profile"></a>

Profile settings with a settings sidebar: picture, name, role and email as rows, time preferences, personal context for the assistant and the password

- Slug: `settings-profile`
- Export: `SettingsProfileScreen`
- Public reference: https://www.affectui.com/screens/settings-profile
- Data: plain props; the parent owns fetching and the run.

### Purpose

- The profile page of an app's settings
- Any settings page built of labelled rows – copy a row and swap its control

### Props

`profile`, `onSave`, `onNavigate`, `workspace`, `loading`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Public docs omit a keyboard table. Owned screen: Tab through controls, Enter or Space to activate, Escape to close a panel or deny an approval.

### Accessibility

- Every field has a visible label; the picture's remove button and the selects carry their own labels
- Selects open the shell's menu – arrow keys move, Enter picks, Escape closes
- Saves are announced in a status toast

## Settings / Security

<a id="settings-security"></a>

Security settings with a settings sidebar: email domains to verify, sign-in rules with SSO and two-step verification, an IP allowlist and a danger zone that signs everyone out

- Slug: `settings-security`
- Export: `SettingsSecurityScreen`
- Public reference: https://www.affectui.com/screens/settings-security
- Data: plain props; the parent owns fetching and the run.

### Purpose

- The security page of a workspace's settings
- Admin pages with domains, single sign-on and network rules

### Props

`security`, `onSave`, `onVerifyDomain`, `onSignOutAll`, `onNavigate`, `workspace`, `user`, `loading`, `empty`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Public docs omit a keyboard table. Owned screen: Tab through controls, Enter or Space to activate, Escape to close a panel or deny an approval.

### Accessibility

- Switches use role="switch" with aria-checked; a switch that needs a verified domain is disabled and says why
- Adding a domain or range is a small form: Enter adds, Escape cancels; wrong input answers with a toast
- Copy buttons turn into a check for a moment; read-only fields select their text on focus
- Remove buttons show on hover and on keyboard focus, always on touch screens

## Settings / Teams

<a id="settings-members"></a>

Members and teams in the settings: seats at a glance, search, role filter, export and invite, members with role, plan and usage, bulk changes, and teams

- Slug: `settings-members`
- Export: `SettingsTeamsScreen`
- Public reference: https://www.affectui.com/screens/settings-members
- Data: plain props; the parent owns fetching and the run.

### Purpose

- The members page of a workspace's settings
- Seat-based plans where admins invite, change roles and remove people

### Props

`members`, `teams`, `me`, `defaultTab`, `onNavigate`, `loading`, `empty`, `className`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Public docs omit a keyboard table. Owned screen: Tab through controls, Enter or Space to activate, Escape to close a panel or deny an approval.

### Accessibility

- The table uses table roles; every checkbox, role, plan and row menu carries the person's name in its label
- Invite is a small form: Enter sends, Escape closes
- Every change is announced in a status toast

## Workflow Builder

<a id="workflow-builder"></a>

Nodes on a canvas joined by curves – drag them in from a palette, set each one up, then run the workflow and watch every step light up

- Slug: `workflow-builder`
- Export: `WorkflowBuilderScreen`
- Public reference: https://www.affectui.com/screens/workflow-builder
- Data: plain props; the parent owns fetching and the run.

### Purpose

- Automations people build themselves – triggers, AI steps, requests, conditions and actions joined into a flow
- Any graph people arrange by hand and then test, step by step

### Props

`onNavigate`, `workspace`, `project`, `user`, `loading`, `empty`, `className`, `nodes`, `edges`, `branch`, `comments`, `stepResults`, `labels`, `palette`

Shared optional props on every owned screen: `loading`, `empty`, `workspace`, `user`, `onNavigate`, `className`.

### States

- Default: realistic run or workspace data from the gallery fixtures.
- Loading: skeleton placeholders; clocks and simulations stay idle.
- Empty: named empty state with a next action when the public docs describe one.
- Interactive: selection, approval, navigation, and form edits call parent callbacks.

### Keyboard

- Tab: Path bar → Publish → palette (one stop) → canvas (one stop) → comment pins → toolbar → run panel → settings when open
- ↑ / ↓ / Home / End: Palette: move between the node types. Canvas: ↓ follows a node's first outgoing edge, ↑ goes back along an incoming one, Home / End jump to the first / last node of the flow
- ← / →: Canvas: the nearest node in the same row (else the previous / next in the flow)
- Alt ← / Alt → / Alt ↑ / Alt ↓: Nudge the focused node by 10px (Alt Shift: 50px)
- Enter: Open the focused node's settings (focus moves into them), or add the focused palette item under the selected node
- A: On a node: open the node picker at its first free output
- E: On a node: focus its first connection – then ← → cycle through that node's connections, ↑ / ↓ go to the node it leaves / enters, Delete removes it, Esc goes back
- Delete: Remove the focused node (⌘Z brings it back) or the focused / selected connection
- Enter / ⇧ Enter: In a comment: post it, or start a new line; on a pin, Enter opens it and the arrow keys move it (Shift: 50px)
- Space: Hold and drag to pan, whatever is under the pointer
- V / C: Select and comment tools – with Comment, a click on the canvas places a comment
- + / - / ⇧1: Zoom in, zoom out, fit to view
- ↑ / ↓ / Home / End: On the run panel's top edge: resize it (Shift: bigger steps), Home / End for the smallest / largest
- Esc: In this order: a dragged connection, the node picker, an open comment (back to its pin), the settings (back to the node), the palette sheet, the run panel, the comment tool, the selection

### Accessibility

- The canvas is one Tab stop (a roving tabindex): the selected node – or the first in the flow – takes Tab, the arrows move along the edges, so 40 nodes are never 40 stops
- Nodes are labelled buttons that say their kind and state (set up, running, done in a time, failed); the selected one is pressed. Connections are focusable too, named 'Connection from … to …'
- Connections can also be made and removed without the pointer: a node's settings list where each output goes, with Connect to… and a remove button for each
- Menus (path bar, Connect to…, selects) open with Enter, Space or ↓, move with the arrows and Home / End, close with Esc (focus back on their button) or Tab; the node picker closes when the focus leaves it
- Every control shows the accent focus ring for the keyboard only (:focus-visible) – never on a click; a focused connection thickens with an accent halo instead of a box
- On phones the palette and settings sheets keep the focus inside until they close
- A test run is announced politely, once per finished step and at the end (including a failure and its message) – not on every frame of the animation
- A comment's pin is a button that names its author and text; an open, posted comment has × to close and Delete and Resolve buttons, and its head folds it
- Every toolbar button has a label and a tooltip with its shortcut; the run panel's tabs are one tab stop with arrows; its top edge is a separator with its current height
- Long names end in '…' with the full text in a tooltip; file names keep their extension; names in right-to-left scripts read in their own direction; durations roll up (1.42s, 2m 05s, 1h 02m) and figures use thousands separators
- The tints of triggers come with words – Not configured, Active, Paused, Failed

