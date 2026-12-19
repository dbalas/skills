# grill-it

<sub>Part of [skills](../../README.md).</sub>

Interviews you about a plan, design or idea until nothing that matters is left assumed, in about four interactive question cards. Mostly you click; you write only where nobody else knows the answer.

## Use

```text
/grill-it
/grill-it the migration to the new billing provider
```

It runs only when you type its command, never on its own. With nothing after the command, it takes the plan you are discussing in the session.

## What happens

It first reads your code, files and docs, so it never asks what it can look up. If a fact contradicts your plan, that is the first thing it raises. Then come the cards:

| Card | What it settles |
|---|---|
| 1. The shape | Who it is for, what it must have and what it must never have. |
| 2. The decisions | The choices that are expensive to undo, what people get wrong or always ask you, and the obvious decisions as one "accept these defaults?" question. |
| 3. The edges | What people forget (failures, empty cases, devices, languages) and the character: how it looks, sounds and positions itself. |
| 4. The exact words | What the important parts must say, and a numbered list of the details it filled in for you. You correct a line by its number, or accept them all. |

A fifth card appears only if an answer opens something new.

It ends with the intent in a few sentences, the list of decisions and the risks still open. The list marks the defaults you accepted, what it decided for you and where you went against its advice. One last card asks whether to build it, stop there or change something. Nothing is built until you choose. If you say build, it checks the result against the list before it says it is done.

## How it asks

- **Always cards.** Questions never come as text in the chat.
- **Recommendation first.** Where there is an answer to recommend, it is the first option, with the reason. It favours the simplest way to do each thing. Questions only you can answer come without one, so you are not steered.
- **Always room for your answer.** You can write your own in any question. If an option is close but not right, write the difference.
- **Short.** Most questions are lists to tick, and a card takes about a minute to read.
- **It pushes back.** If an answer contradicts an earlier one, or has a cost you may not have seen, it says so once and lets you choose.
- **You can stop any time.** Say "enough" and it finishes, listing what was left as assumptions.

## Install

| Agent | Command |
|---|---|
| Claude Code | `/plugin marketplace add dbalas/skills`, then `/plugin install grill-it@skills` |
| Codex | `codex plugin marketplace add dbalas/skills`, then `codex plugin add grill-it@skills` |
| Gemini CLI | `gemini extensions install https://github.com/dbalas/skills` (installs every skill of the repo) |
| Other agents | `npx skills add dbalas/skills --skill grill-it` |

## Requirements

An agent with an interactive question tool. Without one, it asks numbered questions in the chat under the same rules. No scripts and nothing to install.

## Credit

Based on Matt Pocock's [grill-me](https://github.com/mattpocock/skills) (MIT), where the design tree and asking every ready question per round come from.
