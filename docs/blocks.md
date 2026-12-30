# Blocks

Owned React 18 blocks composed from the library on `master`. Affect UI public pages are a behavior reference only. This repo does not install Affect UI, call its Pro registry, or copy Pro source.

Blocks take plain data props. They do not fetch, poll, or own a run. The parent updates the data after callbacks.

## Frozen list

The 22 names below were frozen from `https://www.affectui.com/llms.txt`, `https://www.affectui.com/llms-full.txt`, and the Agent Tree page sidebar before implementation. Every public block page returned HTTP 200 on 30 Dec 2026.

| # | Name | Slug | Public page |
| --- | --- | --- | --- |
| 1 | Agent Gallery | `agent-gallery` | https://www.affectui.com/blocks/agent-gallery |
| 2 | Agent Ops Sidebar | `agent-ops-sidebar` | https://www.affectui.com/blocks/agent-ops-sidebar |
| 3 | Agent Overview | `agent-overview` | https://www.affectui.com/blocks/agent-overview |
| 4 | App Directory | `app-directory` | https://www.affectui.com/blocks/app-directory |
| 5 | Automation Sidebar | `automation-sidebar` | https://www.affectui.com/blocks/automation-sidebar |
| 6 | Client Context | `client-context` | https://www.affectui.com/blocks/client-context |
| 7 | Invoice & Credit Note | `invoice-credit` | https://www.affectui.com/blocks/invoice-credit |
| 8 | KPI Board | `kpi-board` | https://www.affectui.com/blocks/kpi-board |
| 9 | Live Session | `live-session` | https://www.affectui.com/blocks/live-session |
| 10 | Logo Marquee | `logo-marquee` | https://www.affectui.com/blocks/logo-marquee |
| 11 | Metrics Dashboard | `metrics-dashboard` | https://www.affectui.com/blocks/metrics-dashboard |
| 12 | Mission Control | `mission-control` | https://www.affectui.com/blocks/mission-control |
| 13 | Mission Timeline | `mission-timeline` | https://www.affectui.com/blocks/mission-timeline |
| 14 | Platform Sidebar | `platform-sidebar` | https://www.affectui.com/blocks/platform-sidebar |
| 15 | Pricing Plans | `pricing-plans` | https://www.affectui.com/blocks/pricing-plans |
| 16 | Research Sidebar | `research-sidebar` | https://www.affectui.com/blocks/research-sidebar |
| 17 | Revenue Chat | `revenue-chat` | https://www.affectui.com/blocks/revenue-chat |
| 18 | Run Inspector | `run-inspector` | https://www.affectui.com/blocks/run-inspector |
| 19 | Support Sidebar | `support-sidebar` | https://www.affectui.com/blocks/support-sidebar |
| 20 | Task Board | `task-board` | https://www.affectui.com/blocks/task-board |
| 21 | Testimonial Wall | `testimonial-wall` | https://www.affectui.com/blocks/testimonial-wall |
| 22 | Workflow Monitor | `workflow-monitor` | https://www.affectui.com/blocks/workflow-monitor |

Gallery: `src/pages/blocks-gallery.tsx`. Exports: `src/blocks`.

## Public-doc gaps

- Pro source and registry JSON stay unavailable without a license key. Specs come from public pages and `llms-full.txt`.
- Usage and example source on Pro block pages is gated. Public summaries, props, keyboard, and accessibility notes are the spec.
- The reference documents React 19. These blocks stay on React 18.
- No public block page was missing. Every frozen name has a live page.

## Specs

### Agent Gallery

- Purpose: Show several product areas one at a time, with a real-looking screen in the open panel.
- Props: `title?`, `subtitle?`, `items` (`id`, `name`, `description`, `colors`, `trigger`, `steps`, `skills`, `guardrail`), `defaultIndex?`, `className?`.
- States: one open panel; hover on a side panel.
- Keyboard: Tab through side panels and arrows; Left/Right open the previous or next panel.
- Accessibility: carousel region; side panels are buttons named “Show …”; the caption is announced when it changes.

### Agent Ops Sidebar

- Purpose: Side menu for an app that runs background agents, with pinned agents, pause switches, and a 24-hour run chart.
- Props: `workspace`, `search?`, `nav`, `agents`, `onToggleAgent?`, `onSelectAgent?`, `onFilterAgents?`, `activity?`, `user?`, `current?`, `onSelect?`, `collapsed` / `defaultCollapsed` / `onCollapsedChange`, `labels?`, `className?`.
- States: selected row, agent on/paused, busy mark, folded rail, focused hour on the chart.
- Keyboard: Tab through rows, agents, and switches; Space pauses or runs the focused agent; arrows move through hours; Escape hides the hour card.
- Accessibility: aside named after the workspace; labelled pinned-agents and last-24-hours sections; switches named after each agent; chart is one image with the total and retry hours.

### Agent Overview

- Purpose: One agent's dashboard: what it did, what it costs, how fast it is, what it is doing now, and when it runs next.
- Props: `title?`, `subtitle?`, `activity?`, `timeSplit?`, `budget?`, `latency?`, `transit?`, `window?`, `className?`. Each card prop is the owned card's props object. A card left out takes no room.
- States: cards present or omitted.
- Keyboard: Tab through cards in reading order.
- Accessibility: section labelled with the title, or “Agent overview”; each owned card keeps its own labels.

### App Directory

- Purpose: Browse, search, and connect integrations.
- Props: `apps`, `categories`, `title?` default Integrations, `subtitle?`, `onToggle?`, `className?`.
- States: search, category, filter, connected, connecting.
- Keyboard: Tab through search, filter, categories, and connect buttons; Escape closes the filter menu.
- Accessibility: labelled search; filter is a menu of radio items; current category is marked; connect buttons name the app; result heading is a live region.

### Automation Sidebar

- Purpose: Side menu of a workflow app, with last-run strips, live work, and task-run usage.
- Props: `workspace`, `create?`, `onSearch?`, `nav`, `flows?`, `usage?`, `user?`, `current?`, `onSelect?`, `collapsed` / `defaultCollapsed` / `onCollapsedChange`, `labels?`, `className?`.
- States: selected row, paused workflow, running now, folded rail.
- Keyboard: Tab through workspace, fold key, main button, rows, and foot; Enter/Space opens a row.
- Accessibility: aside named after the workspace; current row has `aria-current`; each workflow says its last runs in words; live dot is said as “running now”.

### Client Context

- Purpose: Client workspace with live numbers and a shared context timeline.
- Props: `clients`, `me`, `onAddContext?`, `onCreateClient?`, `className?`. Context lives on each client.
- States: selected client, tab, search, filter, mention suggestions, new context.
- Keyboard: Meta/Ctrl+Enter adds context; `@` suggests reports; Escape closes switcher, filter, and mentions; Tab through switcher, tabs, search, filter, and composer.
- Accessibility: tablist with labelled panel; switcher, filter, and mentions are listboxes; search, composer, and attachment buttons are labelled.

### Invoice & Credit Note

- Purpose: Show an invoice and its credit note, pick lines to credit, adjust amounts, and issue.
- Props: `seller`, `buyer`, `invoiceNo`, `creditNo`, `invoiceDate?`, `dueDate?`, `period?`, `lines`, `currency?` default `$`, `onIssue?`, `className?`.
- States: invoice or credit sheet in front; lines picked; amounts edited; issued.
- Keyboard: Tab through switch, actions, lines, and amounts; Left/Right and Home/End on the switch; Space picks a line; Enter confirms an amount; Escape discards a typed amount.
- Accessibility: switch is a tablist; sheets are tabpanels; credit lines are labelled checkboxes; amounts stay within the line total.

### KPI Board

- Purpose: Dashboard top: three trend cards, an overview chart comparing this period with the last, and a focus card.
- Props: `data`, `ranges`, `range` / `defaultRange` / `onRangeChange`, `segments?`, `segment` / `defaultSegment` / `onSegmentChange`, labels, `formatMoney?`, `title?`, `setup?`, `action?`, `className?`.
- States: selected range and segment; inspected day on a chart.
- Keyboard: Tab through pickers, charts, and the action; chart arrows step through days; Escape lets go of a point.
- Accessibility: numbers as text; charts are focusable groups; pickers are comboboxes; change uses a sign as well as color.

### Live Session

- Purpose: Work with a team of agents: conversation, plan, and shared context on one screen.
- Props: `agents`, `messages`, `task`, `steps`, `status?`, `startedAt?`, `context?`, `live?`, `logos?`, `focusAgent` / `onFocusAgentChange`, `onSend?`, `onPause?`, `onResume?`, `maxHeight?`, `className?`.
- States: running/paused/done; focused agent; composer draft.
- Keyboard: Tab through agent tabs, messages, composer, and context; Left/Right in agent tabs; Escape lets go of the picked agent; Enter sends.
- Accessibility: labelled region named after the task; plan is an ordered list with the current step marked.

### Logo Marquee

- Purpose: Endless “Trusted by” strip of logos.
- Props: `logos`, `speed?` default 40, `direction?`, `rows?`, `gap?`, `pauseOnHover?`, `grayscale?`, `labels?`, `label?`, `className?`.
- States: running, paused on hover or focus, reduced-motion static row, empty list renders nothing.
- Keyboard: Tab through linked logos; focus stops the strip.
- Accessibility: labelled region; each name is read once; copies are `aria-hidden`; reduced motion shows a static wrapping row.

### Metrics Dashboard

- Purpose: Sales overview: KPI cards pick the metric, one trend chart switches between area and bars, plus top products and channels.
- Props: `title?`, `site?`, `defaultRange?`, `defaultMetric?`, `onExport?`, `data`, `products`, `channels`, `currency?`, `className?`.
- States: range, metric, chart type, compare, inspected point.
- Keyboard: Tab through period, Export, KPI cards, chart type, Compare, and the chart; arrows move the inspected point.
- Accessibility: period and chart-type buttons use `aria-pressed`; KPI cards are tabs; chart is labelled with metric and range.

### Mission Control

- Purpose: All agents at a glance: what happened since you looked, who runs under whom, and what needs you, with one filter.
- Props: `agents`, `events`, `since`, `now?`, `filter` / `defaultFilter` / `onFilterChange`, `onApprove?`, `onReject?`, `onRetry?`, `onDismiss?`, `title?` default Mission control, `className?`.
- States: filter; open inbox card; selected lead.
- Keyboard: Tab to the filter, then fleet and inbox; Left/Right in the filter; Enter/Space opens an inbox card.
- Accessibility: filter is a radio group labelled “Show agents” with counts; summary is a labelled region; inbox cards are buttons with `aria-expanded`; answers are real buttons.

### Mission Timeline

- Purpose: Same home view as Mission Control, with every agent on its own lane on one clock.
- Props: Mission Control props plus `span?` default 30 minutes and `tasks` on agents. Title default Mission timeline.
- States: filter; open inbox card.
- Keyboard: Tab to the filter, then lanes and inbox; Left/Right in the filter; Enter/Space opens an inbox card.
- Accessibility: same filter, summary, and inbox rules as Mission Control.

### Platform Sidebar

- Purpose: Flat side menu of an AI platform, with environments and GPU hours.
- Props: `workspace`, `modes?`, `mode?`, `onModeChange?`, `onSearch?`, `notifications?`, `nav`, `spaces?`, `usage?`, `links?`, `user?`, `current?`, `onSelect?`, collapse props, `labels?`, `className?`.
- States: selected row, mode, folded rail, deploy status.
- Keyboard: Tab through head, view switch, rows, and foot; Left/Right on the view switch; Enter/Space opens a row.
- Accessibility: aside named after the workspace; environments are a labelled section; view switch is a tablist; current row has `aria-current`; deploy state is said in words.

### Pricing Plans

- Purpose: Pricing section with a monthly/yearly switch, up to three plan cards, and collapsible details.
- Props: `plans`, `title?`, `subtitle?`, `defaultBilling?` default yearly, `currency?`, `className?`.
- States: billing period; details open or closed; empty plans note.
- Keyboard: Tab between the switch, buttons, and detail toggles; Enter/Space switches billing, starts a plan, or toggles details.
- Accessibility: billing switch is a radio group; details use `aria-expanded`; features not included are announced as such.

### Research Sidebar

- Purpose: Side menu of a research app: open notebook tree, recent research, model and sources, folds to an icon rail.
- Props: `brand`, `primary?`, `onSearch?`, `nav`, `notebook?`, `history?`, `model?`, `deepResearch?`, `onDeepResearchChange?`, `sources?`, `user?`, `current?`, `onSelect?`, collapse props, `labels?`, `className?`.
- States: selected place, notebook open, deep research on, folded rail.
- Keyboard: Tab through buttons and rows; Enter/Space opens a place, folds the notebook, or flips the switch.
- Accessibility: aside with the app name; notebook and history are labelled sections; current place has `aria-current="page"`; notebook row says expanded and controls; deep research is a switch.

### Revenue Chat

- Purpose: Chat that answers with charts. The parent answers through `onAsk`; the block does not fetch.
- Props: `onAsk?`, `turns`, `loading?`, `empty?`, `starters?`, `className?`.
- States: empty, loading, conversation, chart pick.
- Keyboard: Tab into a chart; arrows step points; Enter asks; Escape closes a pick field.
- Accessibility: charts are focusable and named by caption; the answer is busy while words arrive; a polite live region reports working and copied states.

### Run Inspector

- Purpose: One agent run on one screen: who started whom, each agent's calls as bars, and a click opens a call with its error.
- Props: `run`, `supervisor?`, `now?`, `startedAt?`, `selected` / `onSelectedChange`, `call` / `onCallChange`, `formatCost?`, `className?`.
- States: picked agent; open call; running bars follow `now`.
- Keyboard: Tab through agent cards and call rows; Enter/Space picks an agent or opens a call; Escape closes an open call.
- Accessibility: each card's calls are a list; a row is a button with name, duration, and failure, plus `aria-expanded` and `aria-controls`; numbers are a description list; agent count is announced as it changes.

### Support Sidebar

- Purpose: Side menu of a support inbox shared with an AI agent: queues, folding views, channels, presence, and SLA.
- Props: `workspace`, `onSearch?`, `nav`, `groups`, `sla?`, `user?`, `current?`, `onSelect?`, collapse props, `labels?`, `className?`.
- States: selected row, group open, tree open, folded rail.
- Keyboard: Tab through head, rows, group headings, and foot; a shut group is skipped; Enter/Space opens a row or folds a group.
- Accessibility: aside named after the workspace; group heading is a button with `aria-expanded`; shut group is inert; current row has `aria-current`; SLA bar is read out as counts.

### Task Board

- Purpose: Kanban board with drag and drop, quick add, a detail panel, search, label filters, and a compact view.
- Props: `tasks`, `statuses`, `labels`, `people`, `path?`, `onChange?`, `className?`.
- States: search, label filter, compact, open card, new task draft.
- Keyboard: Tab through toolbar, columns, and cards; Enter/Space opens a card; Escape closes the panel or cancels a new task; panel status arrows move a card without dragging.
- Accessibility: cards are focusable; the panel is a dialog; status and priority are radio groups; star, compact, and filter are toggles.

### Testimonial Wall

- Purpose: Landing-page wall of quotes in columns that scroll in opposite directions.
- Props: `items`, `columns?` default 3, `speed?` default 28, `pauseOnHover?`, `label?`, `className?`.
- States: running, paused on hover or focus, reduced-motion masonry, empty note.
- Keyboard: Tab through quotes; the focused card's column stops.
- Accessibility: labelled region; each quote is a figure with blockquote and figcaption, read once; copies are `aria-hidden`; ratings and verified marks have text labels.

### Workflow Monitor

- Purpose: Watch an agent work in a browser, with a live log of pages, clicks, and entries, and Take over.
- Props: `title?` default Workflow, `agent` (Computer Use props), `runs`, `from?`, `to?`, `now?`, `labels?`, `onShift?`, `onOpen?`, `className?`.
- States: agent control, current page, open run.
- Keyboard: Tab through Take over / Hand back and the runs; Enter/Space opens a run or takes over.
- Accessibility: labelled region named after the workflow; Computer Use lists steps; each timeline run is a button with status and times.
