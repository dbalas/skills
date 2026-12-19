---
name: grill-it
description: Stress-tests a plan, design or idea in about four interactive question cards - a recommendation wherever there is one to make, always room for the user's own answer, obvious decisions confirmed in one go, and weak answers are challenged. Use only when the user runs /grill-it.
disable-model-invocation: true
license: MIT
argument-hint: "[the plan, design or idea to test]"
---

# grill-it

Interview the user about their plan until you both understand it the same way and nothing that matters is left assumed. The subject is what they named, else the plan under discussion in this session. Write in the user's language, the fixed labels below included.

A **card** is one call to your agent's interactive question tool: `AskUserQuestion` in Claude Code, up to four questions. Each card is a full turn: the user reads it and you re-read the whole conversation. So the aim is four question cards and the closing one, each dense and short to read. A requirement you never raised costs the user a rebuild, so density comes from what each question covers, never from skipping branches.

## 1. Prepare

- **Find the facts.** Read what the user gave you, the session and the project: code, files, docs, tools. Read them yourself; send subagents only when the project is too large for that. Never ask the user what you can look up. A lookup still running holds back only the questions that depend on it.
- **Build the design tree.** List every decision the plan needs, each hanging from the ones it depends on. Leave out what is already decided. Add the branches people forget, where they apply: what success means and what is out of scope; who uses it, who else it serves or affects, and who could not use it as it stands; what happens when it fails, is empty, is slow or is abused; who keeps it up to date; existing data and migration; rollout and how to undo it; cost and upkeep; what it breaks elsewhere.
- **Sort every open decision** into one of five:
  - *Own question*: expensive to undo, or it changes what gets built, and only the user's taste, knowledge or authority can decide it.
  - *Candidate*: something the plan may need to have, or must never have, that the user can answer by ticking. Most of what the user will see or care about is this: contents, features, constraints, exclusions.
  - *Open question*: only the user's experience holds the answer, or the exact content matters and you would be making it up. Options you invent here come out plausible and wrong, and the user ticks the nearest one.
  - *Default*: one answer is clearly best, the user would not notice the difference, and it is easy to change later.
  - *Not a question*: it follows from a fact or from another answer. Settle it yourself and keep it for the summary. What the project already states (contacts, prices, names, links) is used as it stands, never offered as something to tick.

Open with two short lines: what you read and what you will ask; and that when an option is close but not right, the user should write the difference instead of ticking it. If a fact contradicts the request itself, make it the first question.

## 2. Questions

Ask only through cards, within the tool's limits. Never put a question in prose, not even a follow-up. Only if the agent has no such tool, write numbered questions with lettered options under the same rules.

- **The first option is your recommendation**, marked `(Recommended)`. The reason is specific to this plan (a fact you found, a constraint, an earlier answer), not a slogan. Always commit to one: if you lack a fact, find it; if it is a matter of the user's taste or knowledge, give your best guess.
- **Recommend the simplest way to do each thing**: a link before a form, a list before a map, no moving part before one. People take the recommended option even when a plainer one was what they wanted, and every mechanism they accept is more to build and less care for each part. Recommend more only for a reason found in the user's own words or in a fact. In a multi-select, mark `(Recommended)` only what the plan fails without.
- **Simple is about how it works, not how much it says.** What the project's own material can fill (the examples and sections of a README, the figures, the catalogue) goes in without asking, and comes out only if the user says so. A thin result is not a simple one.
- **Then one or two real alternatives.** Nothing you would refuse to build, and nothing that contradicts a settled answer unless the question says which one it reopens.
- **The user can always write their own answer.** Most tools add an "Other" field to every question. If yours does not, add a last option "Something else" and let the user write it in the chat.
- **An open question is still a card question, but its options never suggest an answer.** Ask the user to write it in their own words, and give only the ways out: `Nothing to add` and `You draft it` (or `Give me examples`), with no `(Recommended)`. Take what they write word for word into the plan: every item, number and condition.
- **Short enough to read in a minute.** A question is at most 25 words: what is being decided and the one thing that hangs on it. A label is at most 5 words. A description is at most 12 words: the fact or the cost that would change the choice, nothing else. For a candidate in a multi-select it is the form the thing would take ("list of districts, no map"), so a tick settles the how as well as the what. No "Costs:", no restating the label. The user reads every word of every card, so each extra word is their time.
- A preview only when the options are things to look at (a layout, a snippet, a schema) and the tool has previews.

## 3. Cards

**Card 1, the shape.** Up to four of these, in this order:

1. A fact that contradicts the request, if there is one.
2. Who it is for.
3. **Must have**, multi-select: the four contents or features most likely to matter. "What must it contain or do? Tick all it needs, or write others."
4. **Must never**, multi-select: the four things most likely to be off limits, with no `(Recommended)` unless a fact from the project rules one out. "Tick all that are off limits, or write others." A ban the user did not need makes the result poorer, so do not push them.

With no contradiction, the free slot goes to the own question that can change the most.

**Card 2, the decisions.** Built from the answers to card 1:

1. Clarifications and challenges from card 1 (section 4), first.
2. **From experience**, open: what the people it is for get wrong, ask over and over or are surprised by, and what the user turns down or wishes they knew. One question of up to 30 words, worded for this plan and these people ("What do people on call get wrong today, and what do they ask you every time?"). It never waits for a later card: the answers open new branches.
3. The own questions that are left, the ones that reshape others first.
4. **Defaults**, one question: "Accept these defaults? Or write only the changes (\"3: use Postgres\")", with the numbered list inside the question text and the options `Accept all (Recommended)` and `Review one by one`. One decision per line, at most 8 words a line, at most six lines. Never a bundle: "Content: header, prices, areas, hours" is four decisions the user will accept without reading. Anything the user will see belongs in a multi-select, not here.

**Card 3, the edges.** The branches people forget, turned into candidates:

1. Clarifications and challenges from card 2, first. A ticked or written item that can be built in two visibly different ways gets its question here.
2. **Character**, single choice, whenever people will see, read or use the result: three directions for how it looks, sounds and positions itself, built on the brand facts you found, each a vivid picture in up to 25 words ("Workshop notebook: warm paper tones, hand-drawn bike, first person, 'I come to you'"). This is the one question where the description may run long.
3. One multi-select from the groups in section 1 that apply to this plan and nobody has touched. For example: "when it fails, is empty or nobody is there", "where and how people reach it" (device, language, access), "who else it serves or affects".
4. **What else**, multi-select: four candidates not yet covered, with no `(Recommended)`. "Tick any, or write what I have not asked."

People recognise what they want more easily than they recall it: the multi-selects are where most hidden requirements surface, so choose their options with care and never repeat one.

**Card 4, the exact words.** A tick agrees with your wording, not with what the user had in mind, and a near miss looks like agreement. Clarifications and challenges from card 3 come first; then two kinds of question.

**In your words**, open, one or two: the ticked items whose exact content matters most and that you would otherwise make up: what a list must contain, what a warning or an instruction must say, what happens on a wrong entry and from which value. One item per question: "What exactly should the rejection email say? Write every point." Skip an item the user already spelled out.

**The read-back**, two questions at most: what you filled in yourself and the user has not said in their own words. That is what an option's description promised, a default they would notice, and anything you decided. The lines you are least sure of go first; leave out what is certain, because a long list gets accepted unread.

- Each is a numbered list inside the question text, one detail per line, at most 10 words a line and 6 lines a question: "Correct any line by its number, or accept." Options `All as written` and `Review one by one`, neither marked `(Recommended)`.
- Always cover: what the first thing people see says; what each ticked item says or does exactly; how it speaks of alternatives; what is left out.
- Name the items, never their category ("CSV and PDF", not "the usual formats").
- State each line as it will be built: its form (a list, a table, a button, one sentence), where it sits, and the exact words when the words matter ("Area: one sentence naming the three cities, under the prices"). A wrong guess has to be visible to be corrected.

**A fifth card only when it is needed**: a correction in the read-back that contradicts the request, a fact or an earlier answer (section 4), or own questions that did not fit.

- **Ask ahead.** When a question depends on a recommendation in the same card that is likely to be accepted, ask it now and say the assumption ("Assuming Postgres: …"). One level only. If the user chose otherwise, discard that answer and ask again.
- **A question that can cancel others goes in an earlier card than them.**
- Before each card, one short sentence at most. No recap of the answers.

## 4. Answers

- **Written answer:** take it as it is. If it can be read two ways, ask with your readings as options, the likelier first, without `(Recommended)`.
- **The user asks you something:** answer in prose, then put the decision again.
- **"You decide":** take your recommendation and mark it as decided by you.
- **Do not nod along.** When an answer contradicts an earlier one, the request or a fact, or goes against your recommendation at a cost the user may not have seen, say so in the next card: what it conflicts with or costs, and the two concrete outcomes as options, named, your recommendation first. Once per decision. Check every written answer and every tick against the request before the next card.
- **A new branch:** add it to the tree and sort it like the rest.
- **A dismissed card** is not an answer. Stop and say in one line that you will go on or finish when the user says.
- **"Enough":** go to the finish. The decisions not reached are listed there with your recommendation, as assumptions.

## 5. Finish

Before the summary, go back to the list of forgotten branches in section 1: each one that applies was asked, offered as a candidate, or settled by a fact. If one was not, it goes in one more card.

Then write the result in two parts.

- **The intent**, three or four sentences of prose: who it is for, what they should feel and be able to do, the character the user chose, and what would make it a success. A list of decisions loses this, and whoever builds from the list alone builds something correct and flat.
- **The decisions**, one line each, grouped by area, concrete enough to check against the finished thing: what it is, where it goes, how it behaves. Include the facts you took from the project (numbers, names, dates, links) as they will appear. Mark the accepted defaults, what you decided and what went against your recommendation. At most three open risks.

Then one last card: `Yes, build it` or `Yes, stop here`, with the one that matches what the user asked for first and marked `(Recommended)`, and a note that they can write what to change instead. Do not act on the plan until the user chooses.

## 6. After the go-ahead

If the user tells you to build it, build to the intent: the decisions are the floor, and within them make it as good as you would with a free hand. The interview narrows what to build, never how well. Use everything relevant the project gives you. Invent no facts: a price, a policy, a promise or a number that nobody gave you stays out.

Then check your work before you say it is done: take the decisions line by line, with the user's later corrections, open what you built and find where each line is met. Check facts against the project files, not against your memory. Fix every line that is missing, partial or different, and say in one line what the check found.
