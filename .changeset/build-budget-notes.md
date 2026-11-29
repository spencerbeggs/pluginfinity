---
"@pluginfinity/engine": minor
---

## Features

### Budget build notes

A build now reports what a plugin spends over fixed budgets, so a plugin that a host would quietly truncate is flagged at build time. Five new note kinds:

* `description-long`: one skill's listing text is over 300 characters.
* `body-long`: a built `SKILL.md` is over 500 lines.
* `preload-over-budget`: the skills an agent preloads add up to more than 6,000 words.
* `listing-over-budget`: the model-invocable skills' listing text is over 3,000 characters in total.
* `skills-over-budget`: the plugin has more than 8 model-invocable skills.

The limits are exported as `BUDGET`, with `budgetNotes` and `wordCount`.

### Prose linter

New `lint` operation and `lintProse` check the prose of a plugin's skills and agents against sentence rules. `PROSE_RULES`, `PROSE_SENTENCE_MAX` and the `ProseFinding`, `ProseReport`, `ProseRule`, `FileLint` and `LintInput` types are exported.

## Dependencies

| Dependency        | Type       | Action | From | To        |
| :---------------- | :--------- | :----- | :--- | :-------- |
| @effected/markdown | dependency | added  | —    | 0.33.0 |
