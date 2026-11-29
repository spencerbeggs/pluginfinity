---
"@pluginfinity/targets": minor
---

## Features

* The Copilot target now keeps an agent's `skills` frontmatter field. Copilot CLI preloads those skills at agent start, so the field is written to the built agent file as it is.
* A built Copilot agent no longer gets a `## Skills` section appended to its body. Rebuild a plugin to see its Copilot agent files change.
