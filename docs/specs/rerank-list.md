# Rerank List

What a search found for a question and what a reranker kept – each chunk with its similarity and relevance, and a line that cuts off what goes into the prompt

- Slug: `rerank-list`
- Section: Agents
- Public reference: https://www.affectui.com/components/rerank-list
- License of the reference: Pro public docs; source not used

## When to use

- Showing what a RAG pipeline found for a question and which chunks a reranker kept for the prompt
- Making a reranker's effect visible: the vector search's best hit can drop out, a lower one can climb into the top few
- Debugging retrieval – why an answer quoted one source and not another

## When not to use

- Showing where each extracted value stands in a document – use Source Map
- Citing sources under an answer in a chat – use Cited Answer
- Picking the best of several answers, two at a time – use Judge Bracket

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `queries` | `RerankQuery[]` | – | { id, query, chunks, topK? } – one question each, with the chunks its search found; several play one after the other |
| `chunks` | `RerankChunk[]` | – | { id, title, snippet?, source?, similarity, relevance } – similarity (0–1) is the vector search's score and sets the order they come in, relevance (0–1) the reranker's and sets the order they end in; ties keep the order given |
| `model` | `{ id: string; name: string; subtitle?: string }` | – | The reranker in the head – its pixel mark is drawn from id; subtitle defaults to Reranker |
| `topK` | `number` | – | How many chunks go into the prompt – default 3. They sit above the line on a light gray of their own, the rest fade. 0 keeps none, as many as there are draws no line |
| `autoPlay` | `boolean` | – | Scores the chunks one by one, moves them to their places and goes on to the next question – default true. Off, it shows the result and the arrows step through the questions |
| `className` | `string` | – | Extra class on the root – set the color variables on it, e.g. --ui-rkl-rel-bg for the relevance bars |

## Keyboard

- Tab: Pause or Play, then the list as one stop – it starts at rank 1 – then the arrows when paused
- ↑ / ↓ / Home / End: In the list: the chunk one rank up or down, the first or the last – in the order they stand, not the order they came in

## Accessibility

- Each chunk reads its title, source, score and rank, and whether it goes into the prompt; its place in the list follows its rank
- A polite live region (not shown) says which chunks went into the prompt once the reranker is done
- The run holds while a chunk is pointed at or focused; Pause stops it, also with one question
- Focus rings show for the keyboard only (:focus-visible)
- Titles and the question keep their own direction in any script; ranks, bars and scores read left to right, also in RTL

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
