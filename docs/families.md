# Family notes

## Agents

Agent views share status text, cost formatting, a live clock, and owned dialogs. Agent Tree, Agent Lanes, Agent Plan, Agent Steering, and Delegate Board are hand-built. The rest of the Agents catalog uses the same tokens and renders the data props each spec names: agents, tasks, steps, spans, and status.

## Chat

Chat Composer sends on Enter and keeps Shift+Enter for a new line. Thinking State reveals steps and announces them politely. Tool Call Card folds arguments and results. Approval Card exposes Approve and Deny as text buttons.

## Routine

Button, Dialog, Avatar, Badge, Card, fields, and overlays are owned primitives. Dialog traps focus, closes on Escape, and restores focus.

## Data, input, feedback

Charts expose an accessible name. Tables are labelled grids. Fields keep a visible label, hint, and error text. Status is always written as text.
