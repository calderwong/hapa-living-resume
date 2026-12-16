# Hapa Living Resume

[Open the standalone provenance edition](https://calderwong.github.io/hapa-living-resume/) · [Primary maintained résumé](https://calderwong.github.io/hapa-ecosystem-flowcraft/Hapa-Constellations/#origins)

The standalone page preserves the December 13, 2026 edition and the original interface. Its current-counts panel fetches the [same public evidence page](https://calderwong.github.io/hapa-ecosystem-flowcraft/Hapa-Constellations/agent-data.html) used by agents. If that page is unavailable, the standalone still works as an archive; it never substitutes archival totals for current ones.

## Explore the work behind Hapa

[Skills in practice](index.html#practice) starts with a decision Calder made while working with AI agents. Use the selector to follow a different example. Each one links a dated request in Second Brain to a project, its source revision, a repeated skill and a book on the same topic.

- [Activity](index.html#contribution) separates personal turns, words supplied, visible replies, learning history, Cards and nodes.
- [Projects](index.html#builds) includes work at every stage. Search by name, purpose or skill. Filter by area, source availability and evidence. Open the [full index](index.html#directory) to scan everything at once.
- [Skills](index.html#skills) starts with patterns in Calder’s own turns. [Reading and media](index.html#knowledge) connects titles to examples and includes the catalog.
- [Character Sheet](index.html#character-sheet-top), [design stories](index.html#architecture-timeline) and [work history](index.html#career) retain the detailed background.

The page is a public prototype for a living record of collaboration. Agents can follow the same examples in [profile.json](profile.json), use [contributions.json](contributions.json) for totals and dates, and consult the [counting guide](docs/COUNTS.md) for joins and refresh instructions.

## Evidence and privacy boundaries

This is a public-safe projection, not a data dump. It deliberately distinguishes production experience, prototype work, and derived evidence metrics. It does not publish raw conversations, private notes, private media history, credentials, or local system paths. Counts and associations are useful context, not employer ratings, billing data, or claims of production usage.

## Explore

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
