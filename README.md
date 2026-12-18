<h1 align="center">dbalas-skills</h1>

<p align="center">
  <b>General-purpose skills for coding agents.</b><br>
  One marketplace for Claude Code, Codex, Gemini CLI and more. Every skill also installs on its own in any agent that supports <a href="https://agentskills.io">Agent Skills</a>.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/license-MIT-4f46e5" alt="MIT license">
  <img src="https://img.shields.io/badge/skills-4-4f46e5" alt="4 skills">
  <img src="https://img.shields.io/badge/dependencies-0-4f46e5" alt="Zero dependencies">
  <img src="https://img.shields.io/badge/node-%E2%89%A518-4f46e5" alt="Node 18 or newer">
</p>

## Skills

Generic skills that work in any project and any agent: no project-specific setup, no dependencies to install. Three plugins, four skills.

| Skill | What it does | Start it with | Version |
|---|---|---|---|
| **[Preview Lab](plugins/preview-lab)** | Opens the screens your agent changed in a review page styled like your project. You approve them or mark what to change, and the feedback goes straight back to the session, round after round. | *"let me review the checkout screens"* or `/preview-lab` | 0.5.0 |
| **[shipnote](plugins/shipnote)** | Turns what you just built into the note you'd send a teammate, as one short page: where to open it, real screenshots, what changed and its status, in the project's own look. You get a Claude artifact, or one offline HTML file. | `/shipnote` | 0.1.0 |
| **[crew-review](plugins/crew-review)** | Reviews your branch once, thoroughly, before the PR, with a crew of agents: frontend (UX, UI and accessibility on the running app's screens), backend or both, depending on what changed. It verifies every finding, fixes the clear ones, asks about the rest and gives you a command that undoes only its fixes. Comes with `crew-recheck`, an optional second look. | `/crew-review`, then `/crew-recheck` if you want | 0.3.0 |

Each skill has its own README with the details: [Preview Lab](plugins/preview-lab/README.md), [shipnote](plugins/shipnote/README.md), [crew-review](plugins/crew-review/README.md).

![Preview Lab: screens grouped by flow, each with its review tips](plugins/preview-lab/docs/grid.png)

## Install

### The whole marketplace

In agents with plugin marketplaces, add this one once, then install the plugins you want from it. Any other agent can install the skills one by one ([below](#one-skill-any-agent)).

**Claude Code**

```text
/plugin marketplace add dbalas/dbalas-skills
/plugin install preview-lab@dbalas-skills
/plugin install shipnote@dbalas-skills
/plugin install crew-review@dbalas-skills
```

From a terminal: `claude plugin marketplace add dbalas/dbalas-skills`, then `claude plugin install <plugin>@dbalas-skills`.

**Codex**

```bash
codex plugin marketplace add dbalas/dbalas-skills
codex plugin add preview-lab@dbalas-skills
codex plugin add shipnote@dbalas-skills
codex plugin add crew-review@dbalas-skills
```

**Gemini CLI.** Gemini installs a repository as one extension, so this command installs every skill at once.

```bash
gemini extensions install https://github.com/dbalas/dbalas-skills
```

### One skill, any agent

[`npx skills`](https://github.com/vercel-labs/skills) installs skills into Claude Code, Codex, Gemini CLI, Cursor, GitHub Copilot, OpenCode and 60+ more agents.

```bash
npx skills add dbalas/dbalas-skills --skill preview-lab   # one skill
npx skills add dbalas/dbalas-skills --skill shipnote
npx skills add dbalas/dbalas-skills --skill crew-review --skill crew-recheck   # the two skills of crew-review
npx skills add dbalas/dbalas-skills --all                 # every skill
npx skills add dbalas/dbalas-skills --list                # see what is in the repo
```

Add `-a <agent>` (for example `-a codex`) to install for one agent only.

**By hand.** Copy `plugins/<plugin>/skills/<skill>/` into your agent's skills folder (`~/.claude/skills/`, `~/.agents/skills/`, …). For agents without skills support, add one line to `AGENTS.md`: *"For UI reviews, follow `<path>/preview-lab/SKILL.md`."*

### Update and remove

| Agent | Update | Remove |
|---|---|---|
| Claude Code | `claude plugin marketplace update dbalas-skills`, then `claude plugin update <plugin>@dbalas-skills` | `claude plugin uninstall <plugin>@dbalas-skills` |
| Codex | `codex plugin marketplace upgrade dbalas-skills` | `codex plugin remove <plugin>@dbalas-skills` |
| Gemini CLI | `gemini extensions update dbalas-skills` | `gemini extensions uninstall dbalas-skills` |
| Any agent (`npx skills`) | `npx skills update` | `npx skills remove <skill>` |

## Requirements

- **Node 18 or newer** for Preview Lab and shipnote, which run zero-dependency Node scripts. Node 22 or newer adds full-page, element and interactive screenshots.
- **Git** for crew-review, which has no scripts: it reviews a branch and undoes its fixes with a patch.
- **Chrome, Edge or Chromium** for Preview Lab's and shipnote's screenshots. Set `PREVIEW_LAB_CHROME` or `SHIPNOTE_CHROME` if yours is in an unusual place. crew-review captures screens with your agent's own browser or simulator tools.

## Moved from `dbalas/preview-lab`

This repository used to be `dbalas/preview-lab`. Old links, clones and installs redirect here. If you installed the old marketplace, remove it and add this one:

```text
/plugin marketplace remove preview-lab
/plugin marketplace add dbalas/dbalas-skills
```

## Repository layout

```text
plugins/<plugin>/                 one plugin per skill or family: manifests, README, docs, tests
  skills/<skill>/SKILL.md         the skill: instructions, scripts, assets, references
.claude-plugin/marketplace.json   Claude Code marketplace (also read by Codex and npx skills)
.agents/plugins/marketplace.json  Codex marketplace
gemini-extension.json, skills/    Gemini CLI extension (skills/ links to each plugin's skill)
```

Each plugin is versioned on its own and tagged `<plugin>-v<version>`.

## Develop

No install step. Run every skill's tests:

```bash
npm test
```

To add a skill, create `plugins/<plugin>/` like the existing ones, then list it in both marketplace files, link each of its skills from `skills/`, and add it to the table above.

## License

MIT · Made by [dbalas](https://github.com/dbalas)
