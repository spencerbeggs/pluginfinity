---
"@pluginfinity/cli": minor
---

## Features

### `--report` on `build` and `validate`

`--report` prints every count beside its budget under each target: the listing, each skill and each agent. Agents and CI always get the same numbers, as `counts` on each build or validation.

### `lint --changed`

`pluginfinity lint --changed` checks only the files git reports as changed or untracked. Outside a git repository it exits 1 with a `ChangesUnknown` finding.

### Lint output

Each file's line, and its JSON, now gives its density: findings for each 1,000 words. In JSON, each finding carries its sentence as `text`.
