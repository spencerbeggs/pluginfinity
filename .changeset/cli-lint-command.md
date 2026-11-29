---
"@pluginfinity/cli": minor
---

## Features

### `pluginfinity lint`

New command that checks the prose of a plugin's skills and agents against the sentence rules.

```sh
pluginfinity lint [path] [--all] [--config <file>] [--max <n>] [--advisory]
```

* `--all` lints every plugin config below `path`, and `--config <file>` names one config with no discovery.
* The command exits 0 whatever it finds, unless `--max` is given.
* `--max <n>` exits 1 when there are more than `n` findings. Advisory findings are never counted.
* `--advisory` lists advisory findings instead of only counting them.
* Under an agent or CI audience the result is a single JSON object with `ok`, `totals` and per-file findings.
