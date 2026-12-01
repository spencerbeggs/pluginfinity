#!/usr/bin/env bats
# The trigger harness, run against a stand-in for `claude` that prints a
# transcript fixture. The fixtures are written by hand to Claude Code's
# stream-json shape; no test here makes a model call.

bats_require_minimum_version 1.5.0

HARNESS="$BATS_TEST_DIRNAME/../skills/pluginfinity/scripts/trigger-harness.sh"
FIXTURES="$BATS_TEST_DIRNAME/fixtures"

setup() {
	mkdir -p "$BATS_TEST_TMPDIR/bin"
	# The stand-in prints the fixture named for the query: a query that
	# holds "skill" loads the skill, one that holds "agent" delegates.
	cat >"$BATS_TEST_TMPDIR/bin/claude" <<STUB
#!/usr/bin/env bash
printf '%s\n' "\$*" >>"$BATS_TEST_TMPDIR/calls"
case "\$2" in
*skill*) cat "$FIXTURES/skill-loaded.jsonl" ;;
*agent*) cat "$FIXTURES/agent-delegated.jsonl" ;;
*fail*) exit 1 ;;
*) cat "$FIXTURES/nothing-fired.jsonl" ;;
esac
STUB
	chmod +x "$BATS_TEST_TMPDIR/bin/claude"
	PATH="$BATS_TEST_TMPDIR/bin:$PATH"
	printf '# a comment\nload the skill for me\n\n' >"$BATS_TEST_TMPDIR/pos-skill"
	printf 'ask the agent to review\n' >"$BATS_TEST_TMPDIR/pos-agent"
	printf 'what time is it\n' >"$BATS_TEST_TMPDIR/neg"
}

harness() {
	run --separate-stderr bash "$HARNESS" "$@" --negatives "$BATS_TEST_TMPDIR/neg" \
		--transcript-dir "$BATS_TEST_TMPDIR/transcripts"
}

@test "--dry-run prints the plan and runs no client" {
	harness --skill alpha --positives "$BATS_TEST_TMPDIR/pos-skill" --dry-run
	[ "$status" -eq 0 ]
	[ "${#lines[@]}" -eq 2 ]
	[ "$(jq -c . <<<"${lines[0]}")" = '{"query":"load the skill for me","expected":true,"runs":3,"dry_run":true}' ]
	[ "$(jq -r .expected <<<"${lines[1]}")" = false ]
	[ ! -e "$BATS_TEST_TMPDIR/calls" ]
}

@test "--skill counts a Skill tool call that names the skill, with or without the plugin prefix" {
	harness --skill alpha --positives "$BATS_TEST_TMPDIR/pos-skill" --runs 2
	[ "$status" -eq 0 ]
	[ "$(jq -c . <<<"${lines[0]}")" = '{"query":"load the skill for me","expected":true,"triggered":2,"runs":2,"rate":1}' ]
	[ "$(jq -c '[.triggered, .rate]' <<<"${lines[1]}")" = '[0,0]' ]
	[ "$(wc -l <"$BATS_TEST_TMPDIR/calls")" -eq 4 ]
}

@test "--skill does not count a different skill, or an agent delegation" {
	harness --skill beta --positives "$BATS_TEST_TMPDIR/pos-skill" --runs 1
	[ "$(jq -r .triggered <<<"${lines[0]}")" = 0 ]
	harness --skill helper --positives "$BATS_TEST_TMPDIR/pos-agent" --runs 1
	[ "$(jq -r .triggered <<<"${lines[0]}")" = 0 ]
}

@test "--agent counts a delegation to the agent, and not a skill load or a different agent" {
	harness --agent helper --positives "$BATS_TEST_TMPDIR/pos-agent" --runs 1
	[ "$status" -eq 0 ]
	[ "$(jq -c '[.triggered, .rate]' <<<"${lines[0]}")" = '[1,1]' ]
	[ "$(jq -r .triggered <<<"${lines[1]}")" = 0 ]
	harness --agent help --positives "$BATS_TEST_TMPDIR/pos-agent" --runs 1
	[ "$(jq -r .triggered <<<"${lines[0]}")" = 0 ]
	harness --agent alpha --positives "$BATS_TEST_TMPDIR/pos-skill" --runs 1
	[ "$(jq -r .triggered <<<"${lines[0]}")" = 0 ]
}

@test "--agent counts the Task tool of older releases" {
	sed 's/"name":"Agent"/"name":"Task"/' "$FIXTURES/agent-delegated.jsonl" >"$BATS_TEST_TMPDIR/task.jsonl"
	FIXTURES="$BATS_TEST_TMPDIR"
	cp "$BATS_TEST_TMPDIR/task.jsonl" "$BATS_TEST_TMPDIR/agent-delegated.jsonl"
	setup
	harness --agent helper --positives "$BATS_TEST_TMPDIR/pos-agent" --runs 1
	[ "$(jq -r .triggered <<<"${lines[0]}")" = 1 ]
}

@test "--plugin-dir and --max-turns reach the client" {
	harness --skill alpha --positives "$BATS_TEST_TMPDIR/pos-skill" --runs 1 --max-turns 5 --plugin-dir "$BATS_TEST_TMPDIR"
	[ "$status" -eq 0 ]
	grep -q -- "--max-turns 5 --plugin-dir $BATS_TEST_TMPDIR" "$BATS_TEST_TMPDIR/calls"
}

@test "a client that fails and writes no transcript exits 3" {
	printf 'make it fail\n' >"$BATS_TEST_TMPDIR/pos-fail"
	harness --skill alpha --positives "$BATS_TEST_TMPDIR/pos-fail" --runs 1
	[ "$status" -eq 3 ]
	[[ "$stderr" == *"wrote no transcript"* ]]
}

@test "usage errors exit 2: neither or both of --skill and --agent, a prefixed name, a missing file" {
	harness --positives "$BATS_TEST_TMPDIR/pos-skill" --dry-run
	[ "$status" -eq 2 ]
	harness --skill alpha --agent helper --positives "$BATS_TEST_TMPDIR/pos-skill" --dry-run
	[ "$status" -eq 2 ]
	harness --agent my-plugin:helper --positives "$BATS_TEST_TMPDIR/pos-agent" --dry-run
	[ "$status" -eq 2 ]
	harness --skill alpha --positives "$BATS_TEST_TMPDIR/absent" --dry-run
	[ "$status" -eq 2 ]
}
