# Plugin structure

Decide which skills and agents a plugin has before you write any of them. A plugin with too many skills fails quietly: both hosts stop showing descriptions once a listing budget is spent, and a skill listed by name alone is rarely chosen.

## The budgets

| What | Budget | Why |
| :-- | :-- | :-- |
| One skill's listing text: its built `description` plus `when_to_use`. Claude Code keeps `when_to_use` as a field, and Copilot folds it and `paths` into the description | 300 characters | Short descriptions trigger at least as well as long ones, and every character is spent in every session |
| All of a plugin's model-invocable descriptions together | 3,000 characters | Copilot keeps about 13,000 characters of descriptions for every plugin and built-in skill combined |
| Model-invocable skills in one plugin | About 8 | More than that rarely fits the line above |
| Skill bodies one agent preloads | About 6,000 words | `skills` loads each whole body at every start |
| One built `SKILL.md` | 500 lines | The Agent Skills specification's limit, which also asks for about 5,000 tokens |
| One agent's built `description` | 300 characters | The host lists every agent's description in every session, and delegation runs on it |

- **Past the budget a skill is listed by name only.** Claude Code drops descriptions from the least-used skills first, on a budget of 1% of the context window. Copilot CLI 1.0.117, measured on 2026-11-29, keeps the first skills in listing order and drops the rest, whatever their use.
- **A skill with `disable-model-invocation: true` costs nothing in the listing.** `user-invocable: false` only hides the slash command; its description still counts.
- **The build reports each budget a plugin is over** as a note under the target: `description-long`, `body-long`, `agent-description-long`, `preload-over-budget`, `listing-over-budget` and `skills-over-budget`, each with the count. A note never fails a build.
- **`description-long` names the fields it counted.** On Claude Code that is `description and when_to_use`. On Copilot it is the description with `when_to_use` and `paths` folded in.
- **The 1,024-character limit that fails a build is the hosts' ceiling, not the target.** It counts the built `description` alone. On Claude Code a `description` and a `when_to_use` can pass it apart and still come to more than 1,024 together.
- **`--report` prints every count beside its budget,** under budget or over. An agent or CI gets the same numbers in each target's `counts`, with or without the flag.

## Shape and channel

Every skill has a shape and a channel. Settle both before the frontmatter: naming the shape settles most frontmatter questions.

| Shape | What it is | How it is reached |
| :-- | :-- | :-- |
| Knowledge | What an agent must know about a domain: a router in `SKILL.md` over many references | By a broad description, and by preload into the agents that work in the domain. Set `user-invocable: false` when running it as a slash command would do nothing useful |
| Task | One job done to an end, such as a review, an upgrade or a generated document, often with `arguments`, `argument-hint` and scripts | By the user, by a narrow description, or by preload into the one agent that does the job. `disable-model-invocation: true` when it has side effects |

- **Rules for one kind of file are a knowledge skill with a `paths` glob.** It still needs a description strong enough to trigger it: `paths` narrows automatic loading and never causes it.
- **A task skill may be only scripts under `scripts/` that do one concrete thing.** With no side effects it is reached by description, like a knowledge skill.

| Channel | Where it lives | Use it when |
| :-- | :-- | :-- |
| Plugin | `skills/<name>/` in a pluginfinity plugin, built for each host | The skill needs agents, hooks, servers or tokens beside it, or serves many repositories |
| Package | `skills/<name>/` inside a published npm package, written to the Agent Skills specification and not built | The skill says how to use that one package, and should arrive when the package is installed |
| Repository | `.claude/skills/<name>/` or `.github/skills/<name>/` in one repository | The knowledge is true of that repository only |

- **Not every skill needs a build.** A package or repository skill is a plain directory. Keep its frontmatter to `name` and `description`, and write no tokens, host blocks or `pluginfinity://` links in it: nothing will replace them.
- **Knowledge about how one repository works does not belong in a plugin** that other repositories install. Move it to that repository.

## When a new skill is warranted

Add a `SKILL.md` only when one of these is true. Otherwise the content is a reference in a skill that already exists.

1. **It has its own moment.** The user or agent arrives with an intent that no existing skill serves, and the work has rules that bite which mean nothing to someone doing the neighbouring work.
2. **It needs its own invocation.** It has side effects and must be user-only, or it takes arguments.
3. **It has its own audience.** One agent must preload it and the others must not.
4. **It has its own channel.** It ships in a package or a repository, not the plugin.
5. **It cuts across domains.** Several routers need it and none owns it, such as how to word text for an agent. Each router names it in its table.

A topic, a package, an API or a file format is not a reason. "Caching in an action" and "action inputs" are two references in one actions skill, because both are reached from the same moment: someone is building an action.

- **The rules that bite are the stopping rule.** Any description can be widened to cover another intent, so "no description covers it" never stops a merge. Stop when the two bodies would hold different rules: a hook author's gotchas do nothing for someone writing a skill, and one body holding both is longer for each of them.
- **A name for a quality needs subject matter of its own.** Nobody arrives wanting "best practices" or "style"; those rules belong in the skill for the work they govern. A cross-cutting skill earns its place by having a method an agent applies, not by collecting advice.

## A domain router

A knowledge skill is a router. Its body is small because it loads often.

- **Keep the body near 2,000 words**, counted as the preload budget counts them: every word of the built body, code and tables included. `pluginfinity lint` counts prose alone and gives a smaller number. A preload budget met by two 3,000-word routers has moved the words, not removed them. If a body section repeats what a reference says, keep the rule that bites and cut the rest.
- **Put in the body** what is true for every task in the domain: the few rules that bite, the gotchas, and a table of references with a condition for reading each one.
- **Put everything else in `references/`.** A router that covers many topics is wide, not long.
- **Route to references, never to sibling skills.** A table that says "for X, load the other skill" costs a second listing slot and a second decision. Two skills that send the reader to each other this way are one skill. A link to one page of another skill's references is not routing, and neither is naming a cross-cutting skill.
- **Link another skill's page with a `pluginfinity://skill/<skill>/<path>` link, not a relative path.** The build fails on one that does not resolve, and each host gets its own spelling. A relative link that climbs out of the skill is only noted when it breaks.
- **Name every reference in the router**, with the condition for reading it. A topic page may point at a deeper page only when the router lists that page too, so no file is reachable by a chain alone. A page that an index names counts as named, when the router names the index.
- **A reference two routers need lives in the skill most of it applies to.** The other router links to it from its table.
- **A router sets no `paths`.** A glob narrow enough for one topic stops the router loading for the others, and on Copilot the globs are spent from the description budget.
- **Past about 30 pages, add an index to search.** One file per subject under `references/`, with one line per thing an agent might need, and a body rule to grep it by intent before writing anything. A table that long is not read. A directory of generated files with a naming pattern, such as one schema per event, counts as one row.
- **An index may be generated or written by hand.** Either way it holds one line for each page: the page's link and the condition for reading it. The router's table then has one row for each index, not one for each page. Check a generated index into the source, and regenerate it when a page is added.
- **A catalogue is an index, not a body.** A router whose table would hold one row for each of many things, such as 50 packages, spends about 1,500 words before any rule. Move the catalogue to an index page. Keep in the body the rules that bite and the rule to search the index.
- **Whether 300 characters triggers a router that broad is not measured.** Run the trigger harness on it with the queries of every skill it replaced before you trust it.

## Merging skills into a router

1. **Each former `SKILL.md` becomes a page** under the router's `references/`: drop its frontmatter, and reword "this skill" to "this page".
2. **Its references move beside it.** Rename the ones that collide, such as two `recipes.md`, with the topic as a prefix.
3. **Its `scripts/` and `assets/` move with it.** A command that uses a skill directory token, `\{{skill_dir}}` or `\{{skill_dir <skill>}}`, stays in `SKILL.md`. The build renders the token in every `.md` file of a skill, but Claude Code expands its variable only in the body it loads. In a page, the build notes it as `skill-dir-unexpanded`.
4. **What was true for every task in the old skill** goes to the router body only if it is true for every task in the new one. Otherwise it stays on the page.
5. **Search the whole repository for each old skill name and each moved path**, outside `builds/` and `node_modules/`: agent `skills` lists and bodies, links and tokens, hook text, tests that pin a skill or a path, `package.json` scripts, lint ignore globs, other plugins' skills, and project documentation.
6. **Read the `link-broken` notes.** The build fails on a `pluginfinity://` link or a token that no longer resolves. It notes a relative link, or an anchor in a `.md` file, that leads nowhere in the build. It does not check prose, an anchor on a `pluginfinity://` link on Copilot, or a path in text that a skill passes to a subagent.
7. **Run `pluginfinity lint`** and read each `merge-leftover`: a `Related skills` heading in a page, and each "this skill" that should now say "this page".

## Descriptions

- **Write for the budget first.** A single-purpose skill takes one sentence that says when, in the user's words.
- **A router's description is a short list of intents:** "Use when" and the work, then the handful of things a person in that domain asks for. Name the intents a user would not connect to the skill's name.
- **Give `when_to_use` only the phrases a user would say that the description lacks.** It costs the same budget on both hosts. Leave out lists of class, function and symbol names.
- **Do not spend a description telling siblings apart.** If it needs "for X use the other skill instead", merge the two.
- **Check that a shorter description still triggers.** Run the trigger harness that [proving a skill](skill-evals.md#the-harness) describes on the old and the new description, and keep the short one unless the rate drops.
- **After a merge, test the survivor with the removed skills' queries.** Every prompt that should have loaded a merged skill is now a positive for the router, and a prompt for the neighbouring router is its near-miss negative.

## Agents and preloads

- **A preload happens for a subagent.** On Claude Code 2.1.332, measured on 2026-11-29, an agent that is a session's main agent, started with `claude --agent`, gets no skill loaded. Copilot CLI 1.0.117 loads them both ways. Tell an agent that may run either way to load its skills first when they are missing.
- **Preload routers, not a domain's every page.** An agent that preloads fifteen full skills starts tens of thousands of tokens into its context.
- **Preload what the first turn needs.** Leave the rest to the router's table.
- **On Claude Code the agent loads a different skill later with the `Skill` tool.** Copilot has no name for that tool in an agent's `tools`, so the build drops it there with a `tool-dropped` note. Do not rely on a Copilot agent loading a skill later: preload it, or link its pages.
- **An agent body may link a router's pages** with `pluginfinity://skill/<skill>/<path>`. A router-only preload can name its must-read pages this way, and the build fails when one moves.
- **A preload counts `SKILL.md` bodies only.** An agent told to read pages before it starts spends their words too. `--report` gives the words of the pages each agent body links to, beside its preload. No budget counts them: keep the must-read list short.
- **A path in a dispatch brief is not a link.** A subagent reads the text a skill passes to it without the skill's directory, so a relative link in that text points nowhere, and nothing checks it. Name the page in the agent's own body with a `pluginfinity://` link, or write the path in `SKILL.md` with `\{{skill_dir}}`.
- **A user-only skill cannot be preloaded** on Claude Code. A skill an agent needs must stay model-invocable. The build notes each one as `preload-user-only`.
- **Remove text that says a host does not preload skills.** Copilot CLI 1.0.22 and later preloads an agent's `skills`, so an agent body written for an older build may still tell the agent to load them by hand.
- **Keep an agent's description inside 300 characters,** and rewrite it after a merge: it often still names the skills that are gone. The build notes one over the budget as `agent-description-long`.
- **One agent per kind of work**, not one per skill. Widen an agent before you add a second.

## Reviewing a plugin

1. **Count.** Run `pluginfinity build --report`, or `pluginfinity build --check --report` when you must not write files. The notes under each target give every count that is over. The `=` lines, or `counts` for an agent, give every count: the listing, each skill's listing text, lines and body words, and each agent's description, preload and linked pages. Copilot's listing is the larger when a skill sets `paths`, which only Copilot folds into the description.
2. **Read the use.** On Claude Code, `/skill-doctor` shows how often each skill is invoked. A preloaded skill may show no use and still load at every agent start, and a skill listed by name only may be unused because it was never seen. Only a person in an interactive session can run it: without its output, skip this step and say so.
3. **Group the skills by moment.** Every group that shares one moment becomes one router, as [merging skills into a router](#merging-skills-into-a-router) describes.
4. **Sort what is left.** A task skill stays. Repository knowledge moves to its repository. How to use one package moves to that package.
5. **Fix what named the old skills** in the same change, by the search in the merging steps.
6. **Report the counts before and after**, including each router body's words, and which trigger checks were run.

A session-start hook that lists every skill is a sign the listing is over budget. Once the descriptions fit, remove the list.

- **One line for each router is still that list.** The host's listing already shows each router's description, so remove those lines too.
- **A briefing may name the user-only skills.** They are not in the listing, so nothing else tells the model that the user can run them.
