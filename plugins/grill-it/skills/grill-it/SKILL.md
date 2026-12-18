---
name: grill-it
description: Stress-tests a plan, design or idea in a few interactive question cards - every question has a recommended answer and room for the user's own, obvious decisions are confirmed in one go, and weak answers are challenged. Use only when the user runs /grill-it.
disable-model-invocation: true
license: MIT
argument-hint: "[the plan, design or idea to test]"
---

# grill-it

Interview the user about their plan until you both understand it the same way and nothing that matters is left assumed. The subject is what they named, else the plan under discussion in this session. Write in the user's language, the fixed labels below included.

A **card** is one call to your agent's interactive question tool: `AskUserQuestion` in Claude Code, up to four questions. The user's time goes in cards. Aim for the fewest.

## 1. Prepare

- **Find the facts.** Read what the user gave you, the session and the project: code, files, docs, tools. Send subagents with a fresh context, in parallel, when you have them. Never ask the user what you can look up. A lookup still running holds back only the questions that depend on it.
- **Build the design tree.** List every decision the plan needs, each hanging from the ones it depends on. Leave out what is already decided. Add the branches people forget, where they apply: what success means and what is out of scope; who uses it; what happens when it fails, is empty, is slow or is abused; existing data and migration; rollout and how to undo it; cost and upkeep; what it breaks elsewhere.
- **Sort every open decision** into one of three:
  - *Own question*: expensive to undo, or only the user's taste, knowledge or authority can decide it. Be strict: each one costs a slot.
  - *Default*: one answer is clearly best, the stakes are low and it is easy to change later.
  - *Not a question*: it follows from a fact or from another answer. Settle it yourself and keep it for the summary.

Open with one line: the areas you will cover and how many cards you expect. If a fact contradicts the request itself, say it there, or make it the first question when it changes the plan.

## 2. Questions

Ask only through cards, within the tool's limits. Never put a question in prose, not even a follow-up. Only if the agent has no such tool, write numbered questions with lettered options under the same rules.

- **The first option is your recommendation**, marked `(Recommended)`, with the reason in one line. The reason is specific to this plan (a fact you found, a constraint, an earlier answer), not a slogan. Always commit to one: if you lack a fact, find it; if it is a matter of the user's taste or knowledge, give your best guess and say it is a guess. In multi-select, mark each option you recommend.
- **Then one to three real alternatives**, each with what it gives and what it costs. Nothing you would refuse to build, and nothing that contradicts a settled answer unless the question says which one it reopens.
- **The user can always write their own answer.** Most tools add an "Other" field to every question. If yours does not, add a last option "Something else" and let the user write it in the chat.
- **It stands alone.** The question says what is being decided and what hangs on it, in one or two sentences.
- Multi-select when the choices do not exclude each other. A preview when the options are things to look at (a layout, a snippet, a schema) and the tool has previews.

## 3. Cards

A decision is ready when the ones it depends on are settled.

- **Fill every card.** Put in all the ready questions that fit. After each answer, sort again what is ready, clarifications and challenges first, and send the next card with one line of prose at most: roughly what is left. No recap of the answers.
- **A question that can cancel others goes in an earlier card than them**: whether to do it, scope and who it is for come before how.
- **Defaults go together.** Put the *default* decisions in one question, "Accept these defaults?", with the numbered list of decision and chosen answer inside the question text, and the options `Accept all (Recommended)` and `Review one by one`. Say in the question that the user can write just the changes instead ("3: use Postgres"). Up to six per question; beyond that, one question per area.
- **Ask ahead with the free slots.** When a card has room, add questions that depend on a recommendation in the same card that is likely to be accepted, and say the assumption ("Assuming Postgres: …"). One level only. If the user chose otherwise, discard that answer and ask again.
- **Related decisions share a card.**

## 4. Answers

- **Written answer:** take it as it is. If it can be read two ways, ask with your readings as options, the likelier first, without `(Recommended)`.
- **The user asks you something:** answer in prose, then put the decision again.
- **"You decide":** take your recommendation and mark it as decided by you.
- **Do not nod along.** When an answer contradicts an earlier one or a fact, or goes against your recommendation at a cost the user may not have seen, say so in the next card: what it conflicts with or costs, and the two concrete outcomes as options, named, your recommendation first. Once per decision.
- **A new branch:** add it to the tree and sort it like the rest.
- **A dismissed card** is not an answer. Stop and say in one line that you will go on or finish when the user says.
- **"Enough":** go to the finish. The decisions not reached are listed there with your recommendation, as assumptions.

## 5. Finish

When no decision is open, write the result as a short list by area, one line per decision. Mark the defaults the user accepted, what you decided, and what went against your recommendation with the cost accepted. End with the risks still open.

Then one last card: `Yes, build it` or `Yes, stop here`, with the one that matches what the user asked for first and marked `(Recommended)`, and a note that they can write what to change instead. Do not act on the plan until the user chooses.
