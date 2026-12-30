# Commit Trail

One line per commit on a blue trail – message, a colored tag for the kind of change and how long ago, open for who wrote it, and merges that fold the commits they brought in

- Slug: `commit-trail`
- Section: Agents
- Public reference: https://www.affectui.com/components/commit-trail
- License of the reference: Pro public docs; source not used

## When to use

- A branch's history where people and agents both commit – who wrote what, at a glance
- A side panel or a PR page that shows recent commits, with merged branches folded away until you want them
- Live: an agent that commits while you watch – its marker turns at the top until the commit lands

## When not to use

- The change itself, line by line – use Inline Diff or Diff Timeline
- The steps an agent works through, not what it committed – use Agent Trail
- A full branch graph with many parallel lines and cross merges – this shows one branch and the branches merged into it

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `commits` | `TrailCommit[]` | – | Newest first – { id, message, author, coAuthor?, time?, tag?, files?, added?, removed?, body?, commits?, pending? } |
| `author / coAuthor` | `{ name; agent?; color?; avatar? }` | – | Who wrote it – shown when the commit is open, "Ines Okoro with Claude": an agent with its pixel mark before its name (in its color, blue when there is one), a person with avatar – your own icon or symbol – when you give one. The rows themselves stay quiet; screen readers hear the names on every row |
| `time` | `number \ | Date \ | string` |
| `commit.commits` | `TrailCommit[]` | – | On a merge: the commits of the branch it brought in – the row folds them, with a chevron on hover; open, they bend off the trail as small dots with their kind and when on the right |
| `message` | `string` | – | One line – put branch and file names in backticks ("Merge `invoice-pdf` into `main`") and they show as light chips: a file (it has an extension) with the file icon, anything else with the branch icon |
| `refs` | `Record<string, string>` | – | More about the names in messages – rest the pointer on one for 0.4s and a compact dark tooltip shows above it: its icon, its name and this text (File or Branch without one) ("src/webhooks/queue.ts", "3 commits, merged by Tomás Reyes") |
| `kind` | `string` | – | What kind of change – a colored tag on the right, before the time: feat (Feature, green), fix (orange), refactor (violet), perf (teal), docs (blue), test (Tests, amber), chore (gray), release (pink), merge (indigo), or a kind of your own |
| `kinds` | `Record<string, { label?; color? }>` | – | Rename a kind or add your own with its color – { feat: { label: "New" }, ui: { label: "UI", color: "#ee3e9e" } }; a kind without a color is gray |
| `tag` | `string` | – | A release or tag – a small quiet chip after the message |
| `files / added / removed / body` | `number / string` | – | What it changed and the rest of the message – shown when the commit is open, under who and when |
| `pending` | `boolean` | – | Still being written: its marker's arc turns as in Agent Trail, "Committing" shimmers on the right; drop it and the commit lands – the check draws itself and the line fills |
| `branches / branch / defaultBranch / onBranchChange` | `string[] / string / string / (b) => void` | – | The branch, as the header's title – with two or more it opens a menu to switch. Swap commits on change |
| `open / defaultOpen / onOpenChange` | `string \ | null` |  |
| `expanded / defaultExpanded / onExpandedChange` | `string[]` | – | Which merges show their branch's commits – folded by default |
| `hasMore` | `boolean` | – | Older commits exist – the trail runs on past the last one and fades |
| `maxHeight` | `number` | – | The list scrolls past this height (px) |
| `locale` | `string` | – | The locale dates are written in – "en-US" by default; set it together with labels |
| `labels` | `Partial<CommitTrailLabels>` | – | Every word: title, empty, committing, untitled, copy, copied, with, now, switchBranch, file, branch, commits(n), files(n), landed(who, message) |
| `className` | `string` | – | Extra class on the root – set the color variables on it |

## Keyboard

- Tab: Moves to the branch switcher, then into the trail
- ↑ / ↓: Moves between commits – into an open branch's commits too
- Home / End: First or last commit
- Enter / Space: Opens a commit – on a merge, folds its branch's commits open or closed
- Esc: Closes the open commit, or folds the merge you are on
- Tab: In an open commit: Copy hash
- ↓ / Enter: On the branch switcher: opens the menu – ↑ ↓ Home End move, Enter picks, Esc closes and returns to the switcher

## Accessibility

- An ordered list named after the branch; each commit is a button with aria-expanded that reads its message, author, co-author and time
- A merge reads how many commits it brought; its branch's commits are a list of their own, inert while folded
- A commit still being written is not a button and reads "Claude: Committing – …"
- A polite live region says when a commit lands – "Claude committed: Retry failed webhooks"
- The branch switcher is a menu button with menuitemradio items; Copy says "Copied" once it worked
- Focus rings show for the keyboard only (:focus-visible), in light and dark

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
