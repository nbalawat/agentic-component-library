# Cited Answer

An AI answer wired to its sources – point at a citation to light up its sentence and source, click to unfold the quoted passage with the matching words marked

- Slug: `cited-answer`
- Section: Chat
- Public reference: https://www.affectui.com/components/cited-answer
- License of the reference: Pro public docs; source not used

## When to use

- Search, research and support answers where people need to check which sentence comes from which source before they trust it
- A finished answer from your RAG pipeline that already knows the passage behind each claim – the preview shows exactly that passage
- Next to AI Answer: use this one once the answer is done and the point is checking it, not watching it stream

## When not to use

- Answers that are still streaming, with follow-ups and feedback – use AI Answer
- Casual chat without sources – a plain message is lighter
- Long reports with dozens of sources – the tray is made for a handful of chips

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `segments` | `CitedSegment[]` | – | { text, cite?, paragraph? } – the answer in order. cite lists source ids (one marker each); paragraph starts a new paragraph. Spaces at the edges of text stay outside the highlight |
| `sources` | `CitedSource[]` | – | { id, title, site, url?, date?, quote?, highlight?, icon? } – numbered in this order, one chip each |
| `pagesRead` | `number` | – | Pages read while searching – shown in the head as "3 sources · 12 pages read" |
| `defaultOpen` | `string` | – | Id of the source whose preview is open at first |
| `onOpenSource` | `(source: CitedSource) => void` | – | Called by Open source. With it the link doesn't navigate on its own; without it the url opens in a new tab |
| `onPreviewChange` | `(id: string \ | null) => void` |  |
| `action` | `{ label: string; onClick: () => void }` | – | A button on the tray, e.g. Follow up |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Through the citation markers in reading order, the preview's buttons, the source chips and the action
- Enter / Space: Opens or closes the preview of a marker or chip
- ← / → / Home / End: Move between the source chips
- Esc: Closes the preview and puts focus on its chip

## Accessibility

- Markers and chips are buttons named "Source 2: Latency Notes – title", with aria-expanded and aria-controls pointing at the preview
- Focusing a marker or chip lights up the same sentences and chip as hovering does
- The preview is a named region; while closed it is inert
- The line on the tray is announced politely – what you point at, and "Quote copied"

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
