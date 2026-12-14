# Hapa Living Resume

[Open the live GitHub Pages demo](https://calderwong.github.io/hapa-living-resume/)

## How Calder built Hapa

[Read the founding record](index.html#contribution) or [explore the project history](index.html#builds). The opening screen separates words supplied and returned, learning activity, Hapa Cards, skill patterns and distinct tools. Use the dates to trace a request to a project, then open the source revision or release. The original character sheet, career history and learning catalog follow.

For agents, start with [the contribution record](contributions.json) and [counting and refresh guide](docs/COUNTS.md). The [discovery index](agent-discovery.json) links the remaining resources.

## Professional profile

Hapa Living Resume is a public prototype that combines a living résumé, portfolio, Skill Codex, Proof Map, Hapa ecosystem timeline, and an agent-readable discovery surface. The live demo is based on Calder Wong: his professional experience, public Hapa work, and the knowledge-to-practice loop behind them. It is designed for people—recruiters, collaborators, and hiring teams—while also giving search and recruiting agents structured, source-aware paths through the same story.

The larger purpose is a reusable scaffold for agent-readable professional context. An agent should be able to understand not only what a person has done, but the knowledge that informed the work, the decisions and patterns that emerged, the evidence behind claims, and how those capabilities were applied in practice. Calder’s site is the first working example, not a claim that every person’s story can be inferred automatically.

## Why it exists

Traditional résumés flatten a person’s work into a short, static document. This project explores a more useful alternative: a navigable, evidence-aware profile that can show experience, the knowledge that informed it, the reusable patterns mined from it, and the prototypes that carry those patterns forward.

It also demonstrates the Hapa method: capture human-agent work, attach it to knowledge and results, compress repeatable learning into Cards and skills, and reuse those capabilities in the next build. The site is therefore both Calder Wong’s professional portfolio and a working public example of a scaffold that could help agents reason responsibly about other people’s experience over time.

## What’s included

- An overview connecting knowledge, experience, and reusable wisdom in a compounding flywheel.
- A character-sheet style dossier with linked skills, capabilities, evidence, and current work.
- A complete, filterable Skill Codex and Hapa ecosystem inventory.
- An architecture timeline, build journal, and public-safe evidence stories for nodes and skills.
- A Second Brain knowledge dashboard and searchable public media catalog.
- Structured discovery resources for conventional crawlers and agent-based research.

## Evidence and privacy boundaries

This is a public-safe projection, not a data dump. It deliberately distinguishes production experience, prototype work, and derived evidence metrics. It does not publish raw conversations, private notes, private media history, credentials, or local system paths. Counts and associations are useful context, not employer ratings, billing data, or claims of production usage.

## Explore

- [Live demo](https://calderwong.github.io/hapa-living-resume/)
- [GitHub profile](https://github.com/calderwong)
- [Hapa Node Atlas](https://calderwong.github.io/hapa-node-atlas/)

## Verify discovery assets

Run `python3 -B scripts/assemble-profile.py --check` to compare the page with its structured sources. Before publishing, run `node scripts/verify-discovery.mjs`. It checks the canonical URL, crawler files, social-preview metadata, agent-discovery entry point, structured resources, and the CardAppPrototype case-study route.


## Maintainer checks

See the [agent guide](AGENTS.md) for verification steps and data boundaries. The [manifest](hapa-node.json) identifies this project. A checkout alone does not start a service.

## Interface coverage

| Capability | UI | API | CLI | Data source | Authorization | Verification | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Review the public portfolio and its discovery documents | Portfolio | Discovery JSON | Discovery verifier | Cleared claims | Public examples only | [Scoped check](AGENTS.md#verification) | Public portfolio |

## Local setup and preview

The release tree is a static site. Use an existing Python 3 installation to
preview it without installing application dependencies:

```sh
python3 -m http.server 8128 --bind 127.0.0.1
```

Open the printed loopback address and stop the foreground server with Ctrl-C.
The discovery verifier separately requires an existing Node.js installation;
its source reads and validates the packaged files without publishing them.
This checkout's contents and verification do not establish the current state of
the live demo. Preserve the distinction between public projections and their
private evidence sources.

## Documentation

Use the [documentation index](docs/INDEX.md) and [agent guidance](AGENTS.md)
before updating claims, structured discovery resources or release material.
Documentation-only work checks relative targets and whitespace and runs the
existing discovery verifier when relevant. It does not update professional
claims, expose private source data or authorize a Pages deployment.
