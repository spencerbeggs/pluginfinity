---
"@pluginfinity/engine": minor
---

## Features

### Build counts

Every `TargetBuild` and `TargetValidation` now carries `counts`: the listing total, each skill's listing text, lines and body words, and each agent's description, preload and the words of the skill pages its body links to. A build under budget reports the same numbers as one over it. `buildCounts` and the `BuildCounts` type are exported.

### Four new build notes

* `link-broken`: a relative link in a built skill or agent file leads to no file in the build, or to an anchor its `.md` target does not define.
* `skill-dir-unexpanded`: a `{{skill_dir}}` or `{{skill_dir <skill>}}` token sits in a `.md` file of a skill other than `SKILL.md`, where Claude Code expands nothing.
* `agent-description-long`: an agent's built description is over 300 characters, the new `BUDGET.agentDescription`.
* `preload-user-only`: an agent preloads a skill that sets `disable-model-invocation: true`.

### Prose lint

* A finding carries the sentence it is in as `text`.
* `<!-- pluginfinity:lint-off [rule…] -->` and `<!-- /pluginfinity:lint-off -->` turn rules off for the text between them. A build drops the marker lines.
* New `merge-leftover` rule, checked in a skill's pages only: a `Related skills` heading is a finding, and "this skill" is an advisory.
* `lint` takes `changed`, which reads only the files git reports as changed or untracked, and fails with the new `ChangesUnknown` error when git cannot say.

## Breaking Changes

* `lintProse` takes an options object, `{ lineOffset, page }`, where it took a line offset.
* `SkillBudget` gains `listingFields`, and `AgentBudget` gains `description` and `pages`.

## Bug Fixes

* A `description-long` note now names the fields it counted, such as `description and when_to_use`, and a `preload-over-budget` note says it counts `SKILL.md` bodies.
* A skill with `disable-model-invocation: true` no longer gets a `degraded` note for a `when_to_use` or `paths` a host folds into its description.
* In a bash hook on Copilot, `hook_input tool_input.file_path`, `content`, `old_string` and `new_string` now find Copilot's `path`, `file_text`, `old_str` and `new_str` when the arguments arrive as a `toolArgs` JSON string. They returned nothing before, so a hook written with Claude Code's names saw no path.
