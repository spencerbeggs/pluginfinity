# One fact to a sentence

An agent reads a skill, an agent prompt or a hook's text with nobody to ask what a sentence meant. A fact tucked into a clause of a long sentence is the one it gets wrong.

These rules follow ASD-STE100 Simplified Technical English, the controlled English the aerospace industry wrote so that a maintenance instruction cannot be misread. They are adapted from the MIT-licensed [asd-ste100-skill](https://github.com/danyuchn/asd-ste100-skill). ASD's approved dictionary may not be redistributed, so nothing here checks words against it.

## What a measurement showed

One rule-heavy page of this plugin was rewritten to these rules and tested on 2026-11-29. Models answered 34 questions about the page, and wrote a file that had to obey it.

- **Facts joined in one sentence were misread.** A small model misread the sentence below every time. As two list items it was read correctly every time.

  ```text
  A .md file gets the same host-block pass as the body, and any other file is copied byte for byte.
  ```

- **The gain was small:** four points for a small model, three for a larger one. It came from three sentences.
- **Nothing showed that removing a passive or a semicolon helps by itself.** They are signs that a sentence holds two facts.
- **Writing a file from the page was unaffected.** Both models got it right from the original.
- **The rewritten page was a fifth longer.**

So apply these where a misread costs something, and do not apply them everywhere.

## The rules

1. **One fact or one instruction to a sentence.** When a sentence joins two with "and", "but", "so" or a semicolon, split it or make a list.
2. **At most 25 words in a sentence**, and about 20 in an instruction.
3. **No semicolons.** Write two sentences.
4. **A list for conditions, steps and cases.** Three conditions in one sentence are three list items.
5. **One word for one thing.** If you wrote `check`, do not write `verify` or `confirm` for the same action later. A reader takes a new word for a new thing.
6. **Name who acts.** "The build removes the line", not "the line is removed", unless the actor is unknown or does not matter.
7. **Simple tenses.** "The host changed", not "the host has changed", unless the point is that it is still so.
8. **Keep every article and every "that".** Dropping words to save space is what makes a sentence ambiguous.
9. **Lose no fact.** If the shorter wording drops a condition, an exception or a scope, keep the longer wording.

## Where to apply them

| Text | Apply |
| :-- | :-- |
| A rule, a condition or an exception in a skill body or a reference | All of them |
| An agent's system prompt | All of them |
| Text a hook gives the model, and a deny or block reason | All of them |
| An error message or a tool description | All of them |
| A skill or agent `description` | Rules 5 and 9 only. A router's description is one list of intents and runs past 25 words on purpose |
| Explanation, and the reason beside a rule | The sentence limit and one word for one thing. Leave the voice alone |

- **Split where a fact is buried, not everywhere.** A rewritten page is longer, and a router body has about 2,000 words to spend.
- **Do not rewrite code, a quoted message, a command's output or a table of names.**

## The check

```sh
pluginfinity lint
pluginfinity lint --advisory
pluginfinity lint --max 40
pluginfinity lint --changed
```

`pluginfinity lint` reads the source, not a build:

- each skill's `SKILL.md` body
- each other `.md` file in a skill directory
- each agent's body

It skips frontmatter, code, HTML comments and link destinations. It counts a body token as one word.

| Rule | Level | Reports |
| :-- | :-- | :-- |
| `semicolon` | finding | Each semicolon in prose |
| `long-sentence` | finding | A sentence over 25 words, with its count |
| `synonym-rotation` | finding | A second verb for one action in a file, such as `verify` after `check` |
| `merge-leftover` | finding, advisory | In a page under a skill, not in `SKILL.md` or an agent: a `Related skills` heading is a finding, and "this skill" or "that skill" is an advisory |
| `joined-clauses` | advisory | A sentence of 15 words or more with ", and", ", but", ", so" or ", or" |
| `passive-voice` | advisory | A form of "be" and a past participle |
| `present-perfect` | advisory | "has", "have" or "had" and a past participle |

- **A finding is something you can point at. An advisory is a pattern that is sometimes wrong:** "is required" is reported as passive and is fine.
- **The command exits 0 whatever it finds.** `--max <n>` makes it exit 1 when there are more than `n` findings. To stop the count growing, set it to today's count and lower it as you fix pages. It never counts an advisory.
- **`--advisory` lists the advisory findings.** Without it only their count is shown.
- **`--changed` checks only the files git reports as changed or untracked.** Use it after an edit, when the whole plugin's count is noise.
- **Under an agent the output is one JSON object** with `totals` and, for each file, its `words`, its `density` and every finding. A finding has its `rule`, `level`, `line`, `column`, `match`, `text` and `message`. `text` is the whole sentence. `density` is the file's findings for each 1,000 words.
- **A table cell is checked as prose.** When a table holds data, such as one row for each package, turn the rules off around it:

  ```markdown
  <!-- pluginfinity:lint-off semicolon long-sentence -->

  | Package | Ships |
  | :-- | :-- |
  | `x` | parse; stringify; edit |

  <!-- /pluginfinity:lint-off -->
  ```

- **A marker names the rules it turns off.** With no rule it turns off every rule. Each marker is on a line of its own, and one that is never closed runs to the end of the file. No build keeps a marker.
- **Turn `synonym-rotation` off around a domain term,** such as a Schema "check" in a page that also says "verify". A verb inside the markers is not counted as a use.
- **It does not read hook scripts**, so text a hook prints is yours to check.
- **A clean result means the patterns found nothing.** It does not show that the page is clear, or that a rewrite kept its meaning. Read the page.
