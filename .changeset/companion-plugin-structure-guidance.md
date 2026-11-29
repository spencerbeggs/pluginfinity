---
"@pluginfinity/ai-plugins": minor
---

## Features

### Plugin structure guidance

* The seven skills are merged into three: `pluginfinity`, `hooks` and `persuasion`.
* The skills `skill-authoring`, `agent-authoring`, `bash-hooks`, `hook-events` and `native-hooks` are gone. `skill-authoring` and `agent-authoring` are now pages of `pluginfinity`, and the other three are pages of `hooks`. A command, a link or an agent `skills` list that names one of them needs the new skill.
* `plugin-engineer` now preloads `pluginfinity` and `hooks`, and loads `persuasion` when it needs it.
* New reference pages cover plugin structure, sentence rules, commands and repository hygiene.
* New `plugin-reviewer` agent reviews a plugin against that guidance.
* `plugin-engineer` now also owns plugin structure: how a plugin's skills and agents are split.
