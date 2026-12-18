# grill-it

<sub>Part of [dbalas-skills](../../README.md).</sub>

Puts your plan, design or idea through an interview until nothing is left assumed, in a few rounds of interactive question cards. You click instead of typing answers to a wall of questions.

## Use

```text
/grill-it
/grill-it the migration to the new billing provider
```

It runs only when you type its command, never on its own.

## How it asks

- **Always cards.** Every question goes through the agent's interactive question tool, never as text in the chat.
- **Always a recommendation.** The first option of every question is the one the agent would choose, with its reason.
- **Always room for your answer.** Every question lets you write your own instead of picking one.
- **Few cards.** Everything that can be asked now goes in the same card, up to the tool's limit. Obvious decisions come as one "accept these defaults?" question: accept them all, or write only the ones you want changed.
- **Facts are not questions.** It reads the code and the docs before the first card, and tells you if a fact contradicts your plan.
- **It pushes back.** If an answer contradicts an earlier one, or goes against its recommendation at a cost you may not have seen, it says so once and lets you choose.

It ends with the list of decisions, marking the defaults you accepted, what it decided for you and the risks still open, and one last card: build it, stop here, or write what to change. Nothing is built until you choose.

## Credit

Based on Matt Pocock's [grill-me](https://github.com/mattpocock/skills) (MIT): the design tree and asking the whole frontier per round come from there. grill-it moves the interview to question cards, bundles the obvious decisions and challenges weak answers.

## Install

| Agent | Command |
|---|---|
| Claude Code | `/plugin marketplace add dbalas/dbalas-skills`, then `/plugin install grill-it@dbalas-skills` |
| Codex | `codex plugin marketplace add dbalas/dbalas-skills`, then `codex plugin add grill-it@dbalas-skills` |
| Gemini CLI | `gemini extensions install https://github.com/dbalas/dbalas-skills` (installs every skill of the repo) |
| Other agents | `npx skills add dbalas/dbalas-skills --skill grill-it` |

## Requirements

An agent with an interactive question tool. Without one, the rounds come as numbered questions in the chat, with the same recommendation and grouping rules. No scripts and nothing to install.
