# Repository hygiene

`build --check` compares every file in `builds/` with a fresh build:

- its content, byte for byte
- for a file copied from the source, its executable bit

Other permission bits are never compared. So a umask, or a hook that runs `chmod +x` on every script, does not
fail the check. Anything that rewrites `builds/` after the build does fail it.

## Formatters

**Exclude `builds/**` from formatters that write.** Biome `--write` collapses short arrays in built JSON, and
`markdownlint --fix` rewrites built Markdown. Add `builds/**` to:

- Biome's ignored files
- the markdownlint ignores
- any lint-staged pattern that runs either one

## File modes

**A mode flip is fixed by a rebuild, not by the source mode.** A copied file keeps its source file's mode, and
`build --check` compares the executable bit. So a hook that sets or clears that bit on the source leaves the
committed build stale until you run `pluginfinity build`. Two such hooks are common:

- lint-staged running `chmod -x` on `*.sh`
- husky running `chmod +x` after a commit, a merge or a checkout

Source scripts need no particular mode. `644` is fine with the default `scripts.invoke: "bash"`.

## Versions

**Rebuild after `changeset version`.** Every manifest copies `version` from the plugin's `package.json`. After a
version bump, run `pluginfinity build` and commit `builds/`, for example in the script that runs
`changeset version`.

When you migrate, retarget any changesets `versionFiles` entry that wrote into a hand-written `plugin.json`.
Do one of these:

- drop the entry and rebuild
- point it at `builds/claude/.claude-plugin/plugin.json` and `builds/copilot/plugin.json`, which then match what
  the next build writes
