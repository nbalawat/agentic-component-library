# Agent Cursors

Agents working in a document like teammates in a multiplayer editor – live pointers with names, suggestions typed letter by letter and comments beside the page

- Slug: `agent-cursors`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-cursors
- License of the reference: Pro public docs; source not used

## When to use

- Agents that write or edit a document, a brief or a spec while you watch – text, images, code and comments – and you want to see who is where
- Several agents on one text at once: each change stays a suggestion in its agent's color until you accept it
- Making agent work feel like working with teammates – the same pointers people know from Figma or Google Docs

## When not to use

- One agent rewriting a reply – use Writing Assistant or Inline Diff
- Changes to code or files – use Inline Diff or Change Summary
- Who started which agent – use Agent Tree

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `agents` | `CursorAgent[]` | – | { id, name, color?, avatar?, tint?, cost? } – everyone who can be in the document; without a color every agent shares one ink (near-black, light in dark mode) and the logos tell them apart |
| `blocks` | `DocBlock[]` | – | { id, kind?: "title" |
| `cursors` | `Record<string, AgentCursor \ | null>` |  |
| `comments` | `DocComment[]` | – | { id, agent, block, at?, x?, y?, text, open? } – comment pins on the page: on a character of the block (at), or at its top edge x along the page (0–1); y moves it down; open keeps the window open (e.g. while the agent writes), otherwise a dark round pin with the agent's mark that grows into the window on hover |
| `onResolveComment` | `(comment: DocComment) => void` | – | The black check in a comment's window – remove it from your list |
| `onReply` | `(comment: DocComment, text: string) => void` | – | Shows a reply field in the window; Enter sends |
| `height` | `number` | – | A fixed page height in px – the rest of the document fades out towards the bottom |
| `tabs / tab / onTabChange` | `{ id, label }[] / string / (id) => void` | – | Tabs above the page – the open one white with a stroke; you switch the blocks and agents |
| `agents[].cost` | `number` | – | Per agent: what it has cost so far – a small tag on its flag, the total in the header |
| `agents[].tint` | `string` | – | Per agent: the fill of its face while you follow it – defaults to a light wash of its color |
| `formatCost` | `(amount: number) => string` | `dollars, e.g. "$0.42"` | Formats every cost |
| `suggestions` | `DocSuggestion[]` | `[]` | { id, agent, block, at, remove?, insert?, note? } – changes waiting for you: removed text is struck through, new text underlined, both in the agent's color |
| `onAccept / onReject` | `(suggestion: DocSuggestion) => void` | – | From the window that opens on a suggestion – acceptSuggestion() writes one into your blocks |
| `onAcceptAll` | `() => void` | – | Shows "Accept all" in the header when there is more than one suggestion |
| `following / onFollowingChange` | `string \ | null` |  |
| `title` | `string` | `"Untitled"` | The document's name in the header |
| `className` | `string` | – | Extra class on the root |
| `acceptSuggestion` | `(blocks, suggestions, id) => { blocks, suggestions }` | – | Helper: writes a suggestion into the text and moves the other suggestions in that block along |

## Keyboard

- Tab: Moves to the faces in the header, then from suggestion to suggestion – a focused suggestion opens its window
- Enter / Space: On a face: follow that agent, or stop following
- Esc: Closes the window of a suggestion

## Accessibility

- The text is real text in headings, paragraphs and a list – pointers, carets and selections are decoration and hidden from screen readers
- Every suggestion is focusable and labelled, e.g. "Researcher suggests adding: 38%"; its window is a dialog with Accept and Reject buttons
- The faces are toggle buttons (aria-pressed) named after the agent and what it is doing; a followed face fills with its tint
- New suggestions are announced politely, with the agent's note

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
