# Calder Wong’s founding record

[Open the record](../index.html#contribution) · [Follow the dated requests](../index.html#builds) · [Read the data](../contributions.json)

Calder describes his work on Hapa with AI agents up to December 13, 2026 as the period before a second human contributor joined. This is the point of comparison for future editions. Keep that attribution with the record. A count of Git authors would also include tooling, imported work and service accounts.

## How much did Calder exchange with AI?

In the available history, 9,609 personal turns across 935 conversations contain 1,661,117 supplied words and 9,287,350 words in visible replies. That is 10,948,467 words exchanged. The sources include ChatGPT, Codex, NotebookLM, Windsurf, Bionic, Pi, Hermes and Grok.

- A turn is one identifiable user input paired with visible assistant text. Replies, code and progress updates can span several messages. A supplied document contributes words, even when someone else wrote it. A delivered answer cannot establish how much Calder read.
- Count each original input once. Omit copied contexts, tool traffic, hidden reasoning, file-list framing, browser state and imported reference conversations where identifiable. Separate automated jobs and exchanges between agents. The wider archive retains those records.
- The personal totals include partial replies when visible text exists. There are also 1,172 inputs with 128,136 words outside the paired counts. Read `conversations.totals` for partial, nonterminal, active and media counts. These diagnostics can overlap.
- 8,142 dated turns span April 19, 2023 to December 13, 2026 UTC. The other 1,467 lack a reliable original message timestamp. They remain in the total and their own date group. A quiet period can reflect an incomplete export. Source coverage extends to the last accessible import for each tool.
- 1,507 inputs contain Hapa or a reviewed node name. They supplied 744,258 words and received 2,254,546. The narrower literal Hapa match gives 1,389 inputs. General research and unnamed builds can contribute without matching. An exchange can involve several tools.

See the [measurement code and collection guide](https://github.com/calderwong/hapa-second-brain-node/blob/31262e1675ea4e93cfa9e764bfc27f98c24f225d/docs/CONTRIBUTION_REFRESH.md). Counts are aggregates. The underlying conversations stay with their owner.

## What did the work produce?

| Measure | Meaning | Where to inspect |
| --- | --- | --- |
| 138 nodes | Distinct Hapa applications or services with evidence of a separate capability. 122 also match registry entries. | [Nodes](../index.html#contribution/nodes) |
| 212 projects | 204 Hapa projects and 8 others. The 138 nodes above are included. The rest include earlier editions, experiments, designs and shared workflows. | [Browse the index](../index.html#directory) · [Data](../github-portfolio.json) |
| 22 design stories | Explanations of particular choices link to 25 projects. A story can connect several projects, and the same project can recur. | [Design history](../hapa-architecture-timeline.json) |
| 424 personal skill patterns | Actions and subjects grouped by the miner. 347 recur in multiple turns and 328 across conversations. A single turn can supply several examples. The full archive has 450 patterns. | [Skill Codex](../hapa-skill-codex.json) |
| 11,220 wiki Cards | The active Hapa Card library. Its index also contains 92 skill Cards, 16 protocol records and 2 retained earlier paths. | [Card counts](../contributions.json#cards) |
| 15,692 Turn Cards | One per exchange across the full archive, including the 9,609 personal turns. A link to a stored result can point to a Turn Card. Verifying a build requires the owning source. | [Archive measures](../hapa-productivity-metrics.json) |

The account contained 180 repositories at the December 13 check. Of these, 171 have a project entry, 8 are upstream forks kept for reference and one reserves a name. The last nine appear in `supportingSources`. Another 41 projects are documented locally. They include designs and workflows hosted in other tools. The 212 project entries break down as follows.

| Source availability | Hapa | Other | Total |
| --- | ---: | ---: | ---: |
| Public source | 58 | 3 | 61 |
| Repository awaiting publication | 105 | 5 | 110 |
| Local work | 41 | 0 | 41 |
| All | 204 | 8 | 212 |

105 projects appear in Calder’s requests, 97 appear only in replies and 10 rely on project records. One turn can name several projects. The number of projects will change as new work is identified.

A mention records contact with an idea. Source revisions show what existed. Release entries identify tagged publications, including prereleases. None of these alone proves which request caused a specific line of code or how many people use a tool.

## What went into the work?

The [learning records](../knowledge-dashboard.json) cover 31,804 recorded activities across 24,761 distinct titles. For watched titles with transcripts, the available text contains 54,367,896 words across 9,798 titles. Another measure uses transcripts, duration estimates or stored text to estimate 72,455,106 words for 11,725 titles. The two overlap. There is no length estimate for the other 13,036.

The latest accessible YouTube history reaches July 26, 2026. Audible, Prime Video and Goodreads reach May 26, 2026. The [earlier catalog](../public-media-catalog.json) has its own August publication scope and includes saved material. Keep its 25,809 entries and the older library-length model in `catalogEdition` distinct from recorded activity. Counts do not measure completion, comprehension or retention.

## How the skills and reading examples work

[Skills in practice](../index.html#practice) and [Books and decisions](../index.html#knowledge) use the same examples in [profile.json](../profile.json). A decision summarizes a dated request. Its project has a source revision and a pattern that recurs in the project’s requests. The project count covers the whole project. One decision need not account for every occurrence of that pattern.

Each example pairs a book in the public catalog with a decision on a related subject. A reading question is editorial. It does not establish that Calder learned a particular skill from that book. The title catalog has broader coverage than the history of reading activity.

## How an agent can use this edition

1. Start with [contributions.json](../contributions.json). Read `asOf`, `measuredUtc`, `scope`, `definitions` and `sources`. Group `calendar` by `month` or `platform` for paired words and turns. For distinct conversations use the provided total. A conversation can span years.
2. Match a dated decision’s `repoId` to [projects](../github-portfolio.json). Use `projectKey` to join every project to its [conversation record](../hapa-app-turn-skill-layer.json). This key is the repository ID as a string or a stable local key. Null repository IDs never establish a match. `relatedKey` connects work such as Papa’s Island, its playable Godot edition and its progress viewer.
3. Open `#record-<projectKey>` for a particular project. Compare `firstRequest`, `lastRequest`, `repositoryCreated`, `sourceDate` and `releases[].at` within the meaning of each date. A public revision has `sourceCommit` and `proof`. Join `chapters` to the design story's `order`. Follow `leading[].label` to the Skill Codex.
4. In the browser, `CalderResume.readResource('profile://calder/project-directory')` returns projects, coverage and the source list. Use `project-mentions`, `decisions` and `skill-patterns` under the same prefix. `portfolio` retains the original gallery highlights in `featuredCard` alongside each corresponding current entry.
5. Source-counting conventions are in [the claim ledger](../CLAIMS.md). Named work history stays attributed to Calder. The June character sheet and August registry preserve what their authors could see then.

To reproduce an example, join its date and numeric repository ID to the decision, its exact pattern to the skill label and its book ID to the title record. For example, [the decision on separating inputs from outputs](../index.html#practice-2026-05-26) links to Second Brain, a schema design pattern and *Data Science for Business*.

## Refresh the living record

Start with the owner's current Second Brain. Ingest available new turns and run the skills, lineage, search and measurement flows before assembling an edition. Use the owner’s [collection procedure](https://github.com/calderwong/hapa-second-brain-node/blob/31262e1675ea4e93cfa9e764bfc27f98c24f225d/docs/CONTRIBUTION_REFRESH.md) for local checks. Keep the earlier contributor boundary and any later human contributions distinct.

Compare the complete owner repository inventory, Hapa registrations, project records, design histories and local work with the Constellations editor. Review new project identities, aliases and editions before projecting counts. Preserve existing links as source availability changes. Review any new descriptions and the six data files before adoption. Keep local paths, source contents from unpublished repositories and original turns with the owner.

Keep the character sheet’s current source window and family list aligned with personal patterns. Earlier totals belong only in its dated historical editions. Add an example and check its project, book and pattern when extending the decision trail. The assembler rejects unmatched records. It builds the page from the dated data and the founder and evidence scripts and styles. Update the in-page and machine-readable explanations together.

From the checkout, run

```sh
python3 -B scripts/assemble-profile.py --verify-data
python3 -B scripts/assemble-profile.py
python3 -B scripts/assemble-profile.py --check
node scripts/verify-discovery.mjs
git diff --check
```

The assembler checks totals and joins, reads the shared data files, refreshes the measured parts of the original page and embeds the browser data. Keep design changes in [founder.css](../scripts/founder.css) and [founder.js](../scripts/founder.js). Review the prose for the new edition and update discovery dates, this dated comparison and any changed claims. Preview on a phone and desktop, open the skill and project links, inspect an original career section and compare the browser API with the JSON. After an approved change, compare the canonical source and deployed files before refreshing the combined atlas. This page starts no poller or data import.
