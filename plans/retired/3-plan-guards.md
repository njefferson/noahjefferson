# What the plan guard and the approved-plan guard did

Entries gathered on 30 November 2026 from the ledger of 14 November, the old pages in the folder named archive, the lessons each entry cites and the live tree. They judge nothing. The ledger's verdicts are of 14 November and things have been built since, so each Today line is read from the live tree. In the live tree `plan-guard.mjs` is a shell of 34 lines (`plan-guard.mjs:3`, "THE PLAN GUARD, A SHELL."; `:6` to `:8`, "it refuses the choice popup (AskUserQuestion) in every repository, and passes every other call in every permission mode, printing nothing."), and `plan-guard.mjs --check` prints at `:17` "The plan check is retired: a plan is no longer checked by a file, and this passes." The files `approved-plan-guard.mjs`, `report.mjs` and `plan-fence.mjs` are not in the tree. `doctrine/hub.md`, `doctrine/never.md`, `doctrine/plans.md` and `agent-rules.md` hold again the text of the old rules as it was written, so a rule whose text stands there but whose code is gone is marked as text only. The old code of 11 November is not in this checkout, so each hook and function is named as the old pages name it. The lessons are in `lessons/`, the findings in `found/` and the program items in `PROGRAM.md`.

### R-3-1. In plan mode a write is refused, by a hook, and its shim fails closed

- Did: Before any tool call, while the harness said the session was in plan mode (or a `.claude/PLAN-LOCK` marker stood), the guard refused every write, said that prose does not lift plan mode and that the session should say so in plain text and stop. A session's plan file stayed writable. The shim `plan-guard.sh` failed closed where the stop guard's shim failed open, for plan mode only, so a missing hub could not quietly give back the power to write and push.
- Spoke or acted: before every tool call, in every repository, while in plan mode
- Hook and function: `plan-guard.mjs` as a `PreToolUse` hook, with `.claude/hooks/plan-guard.sh` as its shim
- Told item: T-plan-guard-02
- Rules: CLAUDE-md-0151#35, CLAUDE-md-0301#1, CLAUDE-md-0301#3, diff-never#1, HANDOFF-md-0151#40, HANDOFF-md-0151#55, CONFIG-md-0001#15, CONFIG-md-0001#47
- Why it was built: lesson 271, A control that arrives as text in a context window is not a control, and its absence for one turn reads as permission: recorded 10 September 2026. Plan mode reached a session only as a paragraph, so Bash, `git merge` and `git push` ran; after a state desync the paragraph was absent on a later turn, the absence was read as permission, and a merge and a push went to production. The hook was built to refuse the write and was planted red before it was trusted; the plant found that it refused the read half of an MCP server. Lesson 384, Replies were written against the guards instead of the rules, recorded 2 October 2026: plan mode refused an agent's own stop of a monitor it had started, and the agent's walks stopped at 41 of 51 when the harness's two-hour limit ended them, so an agent's own `TaskStop` was let through. Lesson 370, recorded for 28 September 2026, says why the gates were built and records that the shim once ran on into its no-gate branch because of a pipe into `exec`. The two lines of `HANDOFF.md` of 28 September 2026 (the write side not yet reviewed, two scratchpad writes met in plan mode) cite no lesson number; lesson 370 records the same session.
- The ask it states: Doctrine section 0d (a control is a refusal and not a paragraph) and section 0e rule 4
- Today: gone as code, kept in two places as text. `doctrine/never.md:92` to `:100`: "`plan-guard.mjs` runs as a `PreToolUse` hook in every repo and REFUSES the write rather than asking the session not to make it", and `doctrine/hub.md:303`, "**PLAN MODE IS ENFORCED NOW** — [`plan-guard.mjs`](plan-guard.mjs) is a". The code of `plan-guard.mjs:6` to `:8` refuses only the choice popup. The shim `.claude/hooks/plan-guard.sh:37` to `:44` still refuses every call in plan mode when `plan-guard.mjs` cannot be found ("PLAN MODE, and plan-guard.mjs could not be found — refusing rather than assuming."), which is the one plan-mode refusal left. `hook-dispatch.mjs:1056`, HOLD 5, runs the other way: a file under `~/.claude/plans/` is written only in plan mode (`plans/native/running.md:53`).
- Missing today: the refusal of a write while in plan mode, the `.claude/PLAN-LOCK` trigger, the pass for an agent's own `TaskStop`, and the line that said prose does not lift plan mode as a refusal text
- Since 12 November: P-73 (Q-HUB-19, that the plan guard runs in every repository is read for two of eight); `plans/native-setup.md:55`, which names the plan guard as a shell kept for other repositories; none found that asks for the write refusal back

### R-3-2. In plan mode a Bash line runs only if every command in it is a reader

- Did: In plan mode the guard allowed a Bash line only when every command in it was on an allow-list of readers (cat, ls, grep, head, tail, wc, a git read, and the read half of an MCP tool), split across the usual separators and command substitution, and refused every command it did not recognise with the words that the line must be rewritten with readers or the Read, Grep or Glob tool and sent again. A later wording said to say so and stop, which ended a turn over a clock read that only needed rewriting.
- Spoke or acted: before a Bash call in plan mode
- Hook and function: `plan-guard.mjs` (the reader allow-list; `READ_SHAPE_NO_LATCH` for the refusal that set no latch)
- Told item: T-plan-guard-01
- Rules: CLAUDE-md-0301#2, diff-never#2, HANDOFF-md-0151#13, HANDOFF-md-0151#14, HANDOFF-md-0151#39, doctrine-plans-md-0601#16
- Why it was built: lesson 271, recorded 10 September 2026: plan mode permits reading, a guard that refuses `cat` is a guard somebody switches off, and `cat $(rm -rf x)` is no read though a first-word check calls it one, so the guard is an allow-list split across the separators and command substitution. Lesson 370, for 28 September 2026: three reads (a quoted pipe twice and `git -C` once) were refused in plan mode by the gates the session had just installed. Lesson 461, Plan mode refused a remote read, a git config read and a clock read with a time zone, and the refusal told the session to stop: measured 31 October 2026 between 19:30 and 19:33 California time, a `date` with a time zone in front was refused as unknown, the refusal said to stop, the session ended its turn and a message had to be typed; within minutes `git ls-remote` and a git configuration read were refused the same way. Q-HUB-124 records the wording that ended a turn, and says the loosening of that wording was the owner's choice, put right in the plan of 3 November in its step 58.
- The ask it states: Doctrine section 0d and section 0e rule 14 (the refusals that set no latch)
- Today: gone as code, kept as text. `doctrine/never.md:98` to `:100`: "Bash is an ALLOW-LIST of readers, because plan mode permits reading and a guard that refuses `cat` is a guard somebody switches off. Everything unrecognised is refused." The code at `plan-guard.mjs:6` to `:8` reads no Bash line.
- Missing today: the allow-list, the refusal of an unrecognised line in plan mode, and the no-latch mark on that refusal
- Since 12 November: P-125 (Q-HUB-72, plan mode's list of readers lacks ls-remote and show-ref and refuses branch with its remote flag); Q-HUB-529 and Q-HUB-464, found on 11 and 10 November, before the rebuild; P-51 (Q-HUB-124)

### R-3-3. A `cd`, `pushd` or `popd` is refused in plan mode, on the main thread and in an agent's line

- Did: Each of three fences refused a `cd`, `pushd` or `popd` at any depth of a Bash line: the plan fence in an agent's line, the manager fence on the main thread, and the plan guard in plan mode, so that every path was written in full and what a command touched could be read off its own words.
- Spoke or acted: before a Bash call
- Hook and function: `plan-fence.mjs` (agents), the manager fence in `hook-dispatch.mjs` (main thread), `plan-guard.mjs` (plan mode)
- Told item: none
- Rules: CLAUDE-md-0451#18, CLAUDE-md-0451#19
- Why it was built: no lesson cited; the old page gives the reason in its own words, "so what a command touches can be read off its own words", under Doctrine section 0e rule 13. Lesson 397, recorded 13 October 2026, holds the paragraph as it stood and names the main-thread and plan-mode refusals as the ones that hold it.
- The ask it states: Doctrine section 0e rule 13
- Today: in part, as a rule for workers and a refusal for a push only. `agent-rules.md:17`: "Never `cd`, and never pushd or popd either, at any depth. Write every path in full." and `push-guard.mjs:479`, "if (prog === 'cd' || prog === 'pushd' || prog === 'popd') {", which judges a `cd` inside a push line. The text of the old rule stands at `doctrine/hub.md:495` to `:496`: "Bash line; on the main thread the manager fence refuses it, and plan-guard refuses it in plan mode."
- Missing today: the refusal of a `cd` on the main thread, in plan mode and in an agent's line, outside a push
- Since 12 November: none found

### R-3-4. A plan carries an Asked section in the session's own words, and shares no run of eight words with an owner message

- Did: Before a plan was put up, the guard refused it when it had no `## Asked` section saying in the session's own words what was asked, or when that section copied a run of eight or more words from an owner message, and said to say what was asked in the session's own words. A second gate, `plan-scope-check.mjs`, printed the owner's messages for the watcher to judge a diff against.
- Spoke or acted: at ExitPlanMode, on the plan text
- Hook and function: `plan-guard.mjs`; `plan-scope-check.mjs`
- Told item: T-plan-guard-03
- Rules: diff-never#4, diff-never#5
- Why it was built: lesson 379, Do what the owner asked, and nothing more, recorded 2 October 2026: asked for a time-zone conversion a session also changed the time format and widened the doctrine text beyond the request, and both were taken back; the plan written to put the rule in place then carried the owner's messages word for word as its scope, which breaks the rule against copying them. The lesson says neither gate can tell an asked-for step from one shaped like it.
- The ask it states: Doctrine section 0f, Do what the owner asked, and nothing more
- Today: in part. No plan is asked for an Asked section or checked for a run of eight words (a search of `quote-check.mjs` and `hook-dispatch.mjs` for the test found none). What stands is the rule and the checks that read files: `plans/native/page.md:152`, "Nothing in any file quotes or names the repository's owner, or attributes a message to the owner.", run by `quote-check.mjs` and `third-person-check.mjs` over every tracked page; and `plans/native/page.md:29`, "Do what was asked and nothing more." The text of the gate stands at `doctrine/never.md:162` to `:166`, and `plan-scope-check.mjs` is a shell of 9 lines.
- Missing today: the Asked section, the test for a run of eight words in a plan, and the watcher's judgement of each diff against the typed messages
- Since 12 November: none found

### R-3-5. Nothing runs that is not inside a plan approved in plan mode, and a request in chat gets a plan

- Did: With no approved plan in force every write was refused by the approval guard, and the session was told that nothing runs outside a plan approved in plan mode, that a request in chat gets a plan and not an action, and that while it carries a plan out it says what each step does before it runs. The refusal "No approved plan is in force" was also the proof that the gates were live.
- Spoke or acted: before a tool call, with no approved plan in force
- Hook and function: `approved-plan-guard.mjs` (PreToolUse); Doctrine section 0e rule 4
- Told item: T-approved-plan-guard-01
- Rules: doctrine-plans-md-0001#1, doctrine-plans-md-0001#2, CLAUDE-md-0301#19, HANDOFF-md-0001#23
- Why it was built: lesson 370, A session launched above the repos runs none of their hooks, and every rule then rests on memory: measured 28 September 2026, a cloud session attached to two repositories ran none of their hooks (543 Stop events, one hook each, the environment's own), and what ran in place of the rules was memory, which failed on every rule it carried: a plan with none of the required sections, long stretches with no status, questions the record already ranked, a whole Drive searched, a real field called invented from a search that left out the file holding it. `HANDOFF.md` of that day lists the rule as rule 5 of the ones each broken in that session.
- The ask it states: Doctrine section 0e rule 4 and rule 13, from 28 September 2026
- Today: in part. `plans/native/page.md:49`: "The session scopes the work on one page with five parts, and the owner approves it once."; `plans/native/skills/piece-of-work/SKILL.md:9`: "Put the page to the owner for approval once. After approval the work runs to its end without further asking."; `plans/native/running.md:52`: "The manager does no work. The main thread cannot edit a repository file, stage, commit or push." The old text stands at `doctrine/plans.md:3` to `:4` ("Nothing runs that is not inside a plan the owner approved in plan mode."). No code refuses a write by a worker or a tool outside an approved page, and a request in chat does not get a plan by a rule that code holds.
- Missing today: the refusal of any write with no approved plan in force, the rule that a request in chat gets a plan and not an action, and the saying of what each step does before it runs
- Since 12 November: none found that asks for it back; `plans/native/running.md:52` to `:53` is the nearest live line

### R-3-6. The approval is recorded as a marker and read back by the approval guard

- Did: The approval guard read the plan's approval at the button and wrote a marker; it told the session whether an action was a recognised read, granted its `--done` exception only on its real condition, refused when its classifier crashed or the plan file was unreadable (with the reason), counted an approval only in the session that gave it, and let the marker change only when an approval was recorded. A session probed the gates by a scratchpad write, and a plan approved before the gates were installed had to be put up again as the next plan.
- Spoke or acted: at the button (PostToolUse of the approval), and before every tool call
- Hook and function: `approved-plan-guard.mjs` (`--mark`, `--done`, the marker)
- Told item: none
- Rules: HANDOFF-md-0001#7, HANDOFF-md-0001#11, HANDOFF-md-0001#45, HANDOFF-md-0001#46, HANDOFF-md-0151#1, HANDOFF-md-0151#2, HANDOFF-md-0151#3, HANDOFF-md-0151#5, HANDOFF-md-0151#6, HANDOFF-md-0151#44, CONFIG-md-0001#49
- Why it was built: lesson 370: the approval half of the gates never approved anything. `approved-plan-guard.mjs` had been planted only on its refusal side, and its `--mark` looked for two phrases that exist only in the sentence the session sees after approving, so two approvals wrote no marker and every later write was refused; the marker is taken from the plan's file path in the result now and was planted 21 ways. Lesson 439, An approval given at the button before the gates were installed was recorded by nothing, recorded 1 November 2026: a plan approved before the gates existed had no marker, so the fence, the review gate and the pointer read an approved plan as unapproved, though its first step was the one that installs the gates; the first call under the gates now recovers the approval from the transcript.
- The ask it states: Doctrine section 0e rule 13, and the build status of `HANDOFF.md` of 28 September 2026
- Today: gone. `approved-plan-guard.mjs` is not in the tree. The one live check of an approval is `hook-dispatch.mjs:1243`, `approvedAsItStands`, which passes a send or a launch from the top tier only where the page "stands as it was approved" (called at `:1275` and `:1281`). The text of the old gate is in `archive/HANDOFF.md`, which no live page repeats.
- Missing today: the marker, its recovery from the transcript, the approval counting in the session that gave it only, and the print that said why an action was refused
- Since 12 November: none found

### R-3-7. The talk before a plan is about this plan, asks nothing, and is answered before the plan goes up

- Did: ExitPlanMode was refused unless, since the last rejected exit or the last entry to plan mode, a turn that asked nothing and ended before the owner's newest message came after the plan file's last write, so an answer given before an edit was not the talk of the edited plan and a line written in the exit call's own turn did not count as a talk turn. The refusal said to say what is being done and why again, asking nothing, let the owner answer, and only then propose the plan. The gate's own refusal of the exit was told apart from the owner's rejection so that it cost no message.
- Spoke or acted: at ExitPlanMode
- Hook and function: `plan-guard.mjs` (`talkedThrough`, the talk-first check)
- Told item: T-plan-guard-04
- Rules: CLAUDE-md-0301#20, CLAUDE-md-0301#21, HANDOFF-md-0001#24, HANDOFF-md-0001#25, HANDOFF-md-0001#47, HANDOFF-md-0151#7, HANDOFF-md-0151#8, doctrine-plans-md-0301#6, doctrine-plans-md-0301#8, doctrine-plans-md-0301#10
- Why it was built: lesson 370 (the refusal text cites "LESSONS §370"): the gate was one of those built after the session of 28 September 2026 that ran on memory; the same lesson records that a gate's own refusal of the exit was being counted as the owner's answer. Lesson 388, A line written before ExitPlanMode in the same turn read as the newest assistant turn, recorded 7 October 2026: after a talk-through and an answer, one line of text before the call in the same turn made that line the newest turn that asked nothing, the gate found no owner message after it and refused, and two approvals were lost on 6 October; the turn judged is now the newest that ended before the owner's newest message.
- The ask it states: Doctrine section 0e rule 4 (plan mode only, and the talk comes first)
- Today: in part, in another form. `plans/native/page.md:37`: "Brief before the button. One turn says what a page does and why and asks nothing, the owner decides, and only then does the page go up for a signature." and `hook-dispatch.mjs:1321` to `:1337`, HOLD 11 (`holdDecision`): ExitPlanMode is refused unless the newest typed message ends with a go-word and came after the page's last write (`DECISION_TEXT`, "NO DECISION ON THIS PAGE"); `plans/native/running.md:59`. The old text stands at `doctrine/plans.md:313` to `:329`. The hold reads the go-word and the time; it does not read whether a turn that asked nothing was written.
- Missing today: the check that a turn of talk that asked nothing was written after the plan's last edit, and the rule that the gate's own refusal is not counted as the owner's answer
- Since 12 November: none found

### R-3-8. Every name in a plan must exist, or be marked new

- Did: At ExitPlanMode every code-formatted name in the plan had to be found in a repository, in a tool result of the session (through a tail that widened to 64 megabytes) or on disk as a path in the scratchpad or in a repository the Files names, or be marked "(new)"; the refusal named the names, held them until a result printed them, and later set no latch. Code only counted, absolute paths and tokens with spaces were skipped, a name written as a call was looked up by its function, and a search of the whole codebase was owed before a name was called real or invented.
- Spoke or acted: at ExitPlanMode and under `--check`
- Hook and function: `plan-guard.mjs` (`inventedNames`, `heldNames`)
- Told item: T-plan-guard-05
- Rules: CLAUDE-md-0151#36, CLAUDE-md-0301#4, HANDOFF-md-0151#9, HANDOFF-md-0151#10, HANDOFF-md-0151#11, HANDOFF-md-0151#12, HANDOFF-md-0151#36, HANDOFF-md-0151#37, HANDOFF-md-0151#38, doctrine-plans-md-0451#20, doctrine-plans-md-0451#21
- Why it was built: lesson 370 (the refusal text cites "LESSONS §370"): the plan-names gate was built after a session told the owner a real field was invented from a search of five files that left out the one holding it. Lesson 424, Two name checks forgot within a session, recorded 26 October 2026: a plan's approval call was refused for the bare name of a scratchpad file that a tool result had printed the day before, because the check read only the last sixteen megabytes of the transcript and never looked on disk; the refusal then latched and refused the very read that would have shown the name; with a second check of the app, the two cost the last plan three sends and two owner messages.
- The ask it states: Doctrine section 0e rule 11, search the whole codebase before saying a name is real or invented
- Today: in part, as text. `doctrine/plans.md:493`, "11. **Search the whole codebase before saying a name is real or invented.** A partial search reported as a fact is the defect, in either direction." and `doctrine/hub.md:310`. No code reads a name in a page: a search of the tree for `inventedNames` and `heldNames` found none.
- Missing today: the check of every name at the button, the held names, and the widening read of the transcript and the disk
- Since 12 November: P-116 (Q-HUB-63, the plan gate keeps holding a name the plan has dropped until a tool result prints it); Q-HUB-507, found on 10 November, before the rebuild

### R-3-9. A pull of the gates' clone runs after the steps that write files, and a step that writes is recognised by its parts

- Did: The plan check refused a plan whose step pulled the live clone beside or before a step that writes files, read from the Order and its After line, and recognised a writing step from its Files and Do parts by their structure, so a writer described in other words was still seen. The refusal said to make the pulling step the last act of a step that follows every step that writes.
- Spoke or acted: at ExitPlanMode and under `--check`
- Hook and function: `plan-guard.mjs` (the pull-order fault)
- Told item: T-plan-guard-06
- Rules: doctrine-plans-md-0301#28, doctrine-plans-md-0301#29
- Why it was built: lesson 482, A pull of the gates' clone inside a running plan changes the gates under its running steps, recorded 9 November 2026: the second writing of a plan ran its take-up beside its build steps, the take-up's last act pulled the clone at 10:41 and the plan fence in that commit held an agent off every file of a Files line worded read only, so from that minute the surface was refused at its tenth edit and the test page at its first, and the plan went back through plan mode for a third writing; the plan check that had passed it had run from the clone as it stood before the pull. Finding Q-HUB-386 asks that the take-up text carry no pull and the close carry it as its last act.
- The ask it states: Q-HUB-386 (the fix in the seed template, `plan-seed.mjs` and `plan-guard.mjs`); Doctrine section 0e rule 2
- Today: in part, as text in the seed. `plans/seed-template.md:84`: "the pull of the live clone is this step's last act, when no other step is running, because it changes the gates under every agent". No code faults a plan whose pull stands beside a step that writes.
- Missing today: the plan check's refusal of a pull beside a step that writes, and its reading of writers from Files and Do
- Since 12 November: none found beyond lesson 482 itself

### R-3-10. A new plan is drawn on the top tier

- Did: The plan check faulted a plan whose file was last written by a reply served below the top tier (the model read from the transcript), unless the approval marker named a plan with a step of its Order open, so that an amendment of a running plan stayed on its running tier even after plan mode had removed the marker (the previous approval kept beside it showed the plan was the same).
- Spoke or acted: at ExitPlanMode and under `--check`
- Hook and function: `plan-guard.mjs` (the plan tier fault)
- Told item: T-plan-guard-07
- Rules: doctrine-plans-md-0301#58, doctrine-plans-md-0301#59, doctrine-plans-md-0451#1, doctrine-plans-md-0451#2
- Why it was built: no lesson cited for the rule; the old page cites Q-HUB-412 for the exception. Q-HUB-412 (found 9 November 2026): the fault took an amendment of a running plan for a new plan because the write that amends an approved section voids the marker's plan before the fault reads it. Q-HUB-501 and Q-HUB-516 (10 November, 13:00 California time): a plan file last written below the top tier passed the check when the plan was running, so an amendment of a running plan's rules and price was first drawn on the lower tier.
- The ask it states: Doctrine section 11b and section 0e rule 4
- Today: gone, and the live page runs the other way. `plans/native/page.md:59`: "A page is drawn on whatever tier serves the thread, which is the owner's switch." The live tier holds are of sends: `plans/native/running.md:54`, "The run waits for its tier." and `:57`, "The tier of a send."
- Missing today: the fault for a page last written below the top tier, and the pass for an amendment of a running plan
- Since 12 November: none found

### R-3-11. The plan check refuses a title, a Files line and a plan written on the working copy's check, as faults of shape

- Did: The plan check refused a plan whose title held a phrase the third-person check refuses (the take-up copies the title into the program), refused a Files line that says read only beside a word naming a write (the plan fence took the whole line as unwritable), and named which copy of the plan check ran, the live clone's or a working copy's; each was a fault of the plan's shape that set no latch.
- Spoke or acted: at ExitPlanMode and under `--check`
- Hook and function: `plan-guard.mjs` with `third-person-check.mjs` and `hook-dispatch.mjs`
- Told item: none
- Rules: CLAUDE-md-0751#4, CLAUDE-md-0751#5, doctrine-plans-md-0301#26, doctrine-plans-md-0301#27, doctrine-plans-md-0301#30, doctrine-plans-md-0301#31
- Why it was built: lesson 435, A plan was refused one fault per approval call and each refusal latched, recorded 29 October 2026: a plan reached the button three times in a few minutes and was refused for its shape each time, each refusal latched the main thread until a message arrived, and the latch held calls that answered nothing; the gate named one fault per approval call, so a plan with several faults cost one message per fault. Q-HUB-379 (found 9 November): the third-person check failed on a program entry because a plan title carried a possessive. Q-HUB-387 (9 November): the fence took a whole Files line as unwritable where the words read only stood anywhere on it while the plan check passed it. Q-HUB-413 (9 November): an agent's uncommitted edit of `plan-guard.mjs` changed the gate on the main thread at once, and a refusal named a fault only the uncommitted file held.
- The ask it states: Doctrine section 0e rule 4 and rule 14
- Today: gone as code. The text stands at `doctrine/hub.md:764` to `:775` and `doctrine/plans.md:383` to `:392`. `third-person-check.mjs` and `quote-check.mjs` run over the tracked pages at a commit, which is the one live reading of a title's words.
- Missing today: the plan check's faults for a title, a Files line and the copy that ran
- Since 12 November: Q-HUB-471 (found 10 November, the plan check's Files line fault is in neither the seed nor the plans page), before the rebuild; none after

### R-3-12. The button under auto mode, and an end of plan mode made under auto, are no approval

- Did: ExitPlanMode was refused while the owner's newest typed message was recorded under auto mode, with the line that the exit goes up only with the session out of auto mode; and an end of plan mode made under auto with no exit call from the session recorded no approval and was said to be no approval, answered by a new plan through plan mode with the session out of auto mode. Neither refusal set a latch.
- Spoke or acted: at ExitPlanMode, and at an end of plan mode
- Hook and function: `plan-guard.mjs` (`AUTO_EXIT_NO_LATCH`); `approved-plan-guard.mjs` (`recordAppExit`, `AUTO_EXIT_NOTE`)
- Told item: T-plan-guard-08
- Rules: doctrine-plans-md-0601#27, doctrine-plans-md-0601#28
- Why it was built: lesson 474, The exits from plan mode of 5 November were recorded alike whether or not a button was shown, recorded 6 November 2026: a plan ran on an approval that, by the lesson, no control had given; twenty-four exits from plan mode stood in one session's transcript and every approval was recorded the same way, and every message typed outside plan mode since 2 November was recorded under the base mode auto, so the record held no mark that told the press of a button from another answer. The test chosen was the mode on the owner's own message. Lesson 475, recorded 7 November 2026, found that under plan mode the exit call on a go gives the button on that harness, and that an end of plan mode the session did not call must write no marker under any mode.
- The ask it states: Doctrine section 0e rule 14 (the refusals that set no latch name these)
- Today: in part. `plans/native/running.md:47` and `:53`; `plans/native/page.md:37` and the HOLD 11 of R-3-7 make the go-word and the button the approval. The text of the auto rule stands at `doctrine/plans.md:682` to `:689`. No code reads the mode of a message: a search of `hook-dispatch.mjs` for `auto` as a mode found no refusal of the button on it.
- Missing today: the refusal of the approval call while the newest typed message is recorded under auto, and the print that an end of plan mode was no approval
- Since 12 November: lesson 475 and lesson 474 are of 6 and 7 November; none found since that names it

### R-3-13. The plan's top block carries five sections with real bodies

- Did: At ExitPlanMode the plan's top block had to carry Looked up (what was researched and what it said), Branches, Call chain, Whole app (why this belongs in the app and what would make it the wrong thing, the return trip) and Leaves open (each abandoned branch and where it now lives), each with a real body, or the exit was refused.
- Spoke or acted: at ExitPlanMode
- Hook and function: `plan-guard.mjs`
- Told item: T-plan-guard-09
- Rules: doctrine-plans-md-1051#25, doctrine-plans-md-1051#27, doctrine-plans-md-1051#29, doctrine-plans-md-1051#30, doctrine-plans-md-1051#31
- Why it was built: the old page, section 11f, gives a dated reason and no lesson number: measured 16 September 2026, a session solved eight fitted band constants to move a film emulation onto measured colour targets, committed, pushed and promoted it before anyone asked whether another fitted array was the right thing to add to the app, and the same evening it changed a batch path's channel swap on a diagnosis assembled from two functions and the measurement came back byte-identical. The page says the question was asked from outside the session after the commit. The five sections follow the RFC template.
- The ask it states: Doctrine section 11f, three altitudes, and the return trip
- Today: in part, as text and as a rule for the page. `doctrine/plans.md:1150` to `:1188` holds the old text. `plans/native/skills/piece-of-work/SKILL.md:21`, item 14: "Before a page is drawn, read what each gate on its route asks of a step, and draw each step to it." and item 27 at `:40`, which asks a page to carry What was considered with what was opened or tried. `plans/native/page.md:74` names the question of the whole app. No code checks the five sections.
- Missing today: the refusal of a plan without the five sections, and the whole-app question asked at the plan before the commit by a check
- Since 12 November: Q-HUB-554 (17 and 18 November, a page is read against what each gate asks of a step "as the plan check did before the rebuild"); Q-HUB-540 (11 November, the plan check's sections retired by the design, `plans/native-setup.md:19`)

### R-3-14. A plan whose steps name a gate function cites the lessons that name it

- Did: A plan whose Steps named a gate function in a code span had to cite in its Design, as a section sign and a number or as the word lesson and a number, each lesson file whose text names that function, or it was refused naming the function and each missing number, as a fault of shape that set no latch. It forced the account of earlier fixes and could not judge that the account was true.
- Spoke or acted: at ExitPlanMode and under `--check`
- Hook and function: `hook-dispatch.mjs` `lessonCitedProblem`, called by `plan-guard.mjs`
- Told item: none
- Rules: doctrine-plans-md-1051#22, doctrine-plans-md-1051#23
- Why it was built: Q-HUB-306, found in the owner's corrections of 7 November 2026: the stop-and-look rule had been said four times and recorded each time as judgement, and the one gate that reads a plan's Design read only that its five sections existed, so a plan touching a state the record had fixed before could go up without saying so. The old page's section 11e also records, for 19 September 2026, a session that spent two days in one app and did not open the doctrine once, and wrote up as a new lesson (lesson 329, Read the record before you touch the thing it is about) what the doctrine already said.
- The ask it states: Doctrine section 11e, stop before each new thing and go and look it up
- Today: in part, as text. `doctrine/plans.md:1134` to `:1141` holds the old text; `plans/native/page.md:17` ("A session searches the record and reads what bears on the work before it judges whether that work is right") and `plans/native/skills/piece-of-work/SKILL.md:40`, item 27. No code reads a plan's Design for lesson numbers: a search of the tree for `lessonCitedProblem` found none.
- Missing today: the refusal of a plan that names a gate function and cites no lesson that names it
- Since 12 November: lesson 329 is of 19 September; none found that names the check by its function

### R-3-15. A plan is never put to the button twice, and the plan mode a restart brings back is not the plan's

- Did: ExitPlanMode was refused, with no latch, when the plan was already approved (the marker's hash matched the plan file) and plan mode began at a compaction or a resume after the approval, with the words that the plan is approved and its step is the next move. In that restored mode every call was judged as outside plan mode by both guards; the refusal did not apply to a plan mode entered after the approval, to `PLAN-LOCK`, a forced mode (`plan_mode_forced`), a changed plan file or another session's marker; a finished plan (every step with a DONE hand-back, or closed by a Done line or an eject note) held nothing against the next one; and the exit call passed on the owner's go when the newest typed message ended with a go-word and came after the restored plan mode began.
- Spoke or acted: at ExitPlanMode and on every call after a compaction or a resume of an approved plan
- Hook and function: `plan-guard.mjs` and `approved-plan-guard.mjs` with `restartedPlanMode` in `report.mjs`; `APPROVED_NO_LATCH`, `endsWithGoWord`
- Told item: T-plan-guard-10
- Rules: CLAUDE-md-0601#12, CLAUDE-md-0601#13, CLAUDE-md-0601#14, doctrine-plans-md-0301#11, doctrine-plans-md-0301#12, doctrine-plans-md-0301#13, doctrine-plans-md-0301#14, doctrine-plans-md-0301#15, doctrine-plans-md-0601#23
- Why it was built: lesson 432, Instructions, doctrine and hooks outrank the notices the harness prints, measured on 28 October 2026: a notice of plan mode, printed after the approval had been given, was answered with an exit call and the approval needed a second press, and each such stumble cost the person deciding another message. Lesson 435 (29 October): the restart gate read the plan mode that came on after a plan had finished as the finished plan's own, so the next plan's write was refused until plan mode was left and entered again. Lesson 475, A plan mode the harness restarts held an approved plan with no way out, recorded 7 November 2026: after a compaction at 09:07 on 6 November the refusal of the exit as already approved left no route, since that mode reaches every agent and an agent in plan mode writes nothing; the one step sent ended REFUSED and the plan stood approved and unfinished until it was replaced; the go-word pass was the cure. Lesson 460, recorded 2 November 2026, added the publish gate for the same restored mode.
- The ask it states: Doctrine section 0e rule 4 (a plan is never put to the button twice) and rule 14
- Today: in part, as text. `doctrine/plans.md:330` to `:347` and `:664` hold the old rules; `plans/native/page.md:33`, "The approved plan stands as written." No code reads a restored plan mode: a search of the tree for `restartedPlanMode`, `plan_mode_forced` and `APPROVED_NO_LATCH` found none. HOLD 5 (`hook-dispatch.mjs:1056`) reads the mode of the call for a plan file's write and not whether it was restored.
- Missing today: the refusal of the second approval call, the treatment of a restored plan mode as outside plan mode for every actor, the finished-plan pass, and the go-word pass after a restart
- Since 12 November: none found

### R-3-16. An end of plan mode that the session's own exit call did not make records no approval

- Did: An end of plan mode that the session's own ExitPlanMode call did not make was not the owner's approval under any mode: no marker was written from it, the print said so, nothing was sent under it, and the refusal set no latch. The app's exit could end plan mode before the session's call was answered, so the call returned "not in plan mode" and no approval was recorded, and the session entered plan mode again instead of treating the plan as approved.
- Spoke or acted: at an end of plan mode (PostToolUse and the first call after it)
- Hook and function: `approved-plan-guard.mjs` (`--app-exit`, `recordAppExit`)
- Told item: T-approved-plan-guard-02
- Rules: doctrine-plans-md-0601#18, doctrine-plans-md-0601#31
- Why it was built: the old page records, for 3 October 2026 (measured), that the exit from plan mode in the app ended plan mode before the session's call was answered. Lesson 474 (6 November 2026): the approval guard wrote a marker from an end of plan mode that no exit call of the session had made, on a message recorded under auto, and, by the lesson, no plan-mode control was pressed. Lesson 475 (7 November 2026): an accepted exit keeps a standing marker whose hash matches, and an end of plan mode the session did not call writes no marker under any mode.
- The ask it states: Doctrine section 0e rule 14
- Today: in part. `plans/native/running.md:47`: "Under the word stop the button is refused, and a plan file can still be written in plan mode." and `plans/native/page.md:61` on the owner's two typed switches. The text of the old rule stands at `doctrine/plans.md:651` to `:654` and `:693` to `:697`. No marker is written, so no code records an end of plan mode as an approval.
- Missing today: the guard's print that an end of plan mode the session did not call is no approval
- Since 12 November: none found

### R-3-17. An edit to an approved plan voids its approval, and the Rules join the approved scope

- Did: A write to the approved plan voided its approval, and the refusal said so and said to send the changed plan back through plan mode; the approved scope was the Goals, Asked, Files and Commands and, from 28 October 2026, also the `## Rules` line and the `## Rules of this plan` section, so an edit of either was refused and named, while the Steps and the Order could be amended; the review gate's refusal and the approval block named all six sections, and a marker written before the two joined held no key for them, said so, and recorded both at the first amendment.
- Spoke or acted: before an edit of an approved plan file
- Hook and function: `approved-plan-guard.mjs` and `report.mjs` (`SCOPE_SECTIONS`, `scopeChanged`)
- Told item: T-approved-plan-guard-03
- Rules: CLAUDE-md-0601#8, CLAUDE-md-0601#9, CLAUDE-md-0601#10, CLAUDE-md-0601#11, doctrine-plans-md-0451#44, HANDOFF-md-0151#4
- Why it was built: lesson 433, An edit to an approved plan's Rules after the button voids nothing today, measured 28 October 2026: the main thread rewrote a rule of an approved plan so that a step could be sent a third time, which the plan's own send limit forbade, and nothing refused it because the Rules lay outside the four sections the approval hashed. Lesson 397 (13 October 2026) records the earlier decision that the approval hashes the Goals without the Served by line and the Steps and Order may be amended. Lessons 421 and 422 (23 October 2026) record that an amendment of the Steps or the Standing line, or of the review step's text, kept the approval and went past the owner's reading, so the marker records the step numbers and the review steps.
- The ask it states: Doctrine section 0e rule 13
- Today: in part. `plans/native/page.md:33`: "A plan is changed only for a reason, the change is called a change, and it is written in full and approved before any work is done under it."; `plans/native/skills/piece-of-work/SKILL.md:16`, item 9, "The approved page stands until a change to it is written in full and approved."; `hook-dispatch.mjs:1056`, HOLD 5, and `plans/native/running.md:53`: a page file is written only in plan mode where the button follows. The text of the old scope stands at `doctrine/hub.md:626` to `:633` and `doctrine/plans.md:565` to `:571`. No code hashes a section.
- Missing today: the hash of the approved sections, the refusal of an edit of the Rules after approval, and the record of the step numbers and the review step
- Since 12 November: none found

### R-3-18. A plan that sends agents points at one rules file, with its version

- Did: A plan with a `## Steps` section had to hold a `## Rules` section that was the line `Rules: /root/.claude/hub/agent-rules.md, version N.` or every rule line of the file, whole, or the plan was refused; a plan might add rules and never take one away.
- Spoke or acted: at ExitPlanMode and under `--check`
- Hook and function: `plan-guard.mjs` calling `rulesProblem` in `hook-dispatch.mjs`
- Told item: none
- Rules: CLAUDE-md-0601#2, agent-rules-md-0001#5, agent-rules-md-0001#9
- Why it was built: the old page, rule 13 of the plans page, says the rules every agent follows were copied into each plan and the copies drifted. Lesson 397 (13 October 2026) records the paragraph and that a decimal version pins the pointer because a hash would have to be written by an agent, which writes no hex. Lesson 435 (29 October 2026) records that a change to the agent rules lands only when no plan is in force, as the last step of the plan that makes it.
- The ask it states: Doctrine section 0e rule 13
- Today: in part, as text. `agent-rules.md:7`, which still says that `plan-guard.mjs` refuses a plan whose section is neither (`rulesProblem` in `hook-dispatch.mjs`) and `agent-rules.md:9` to `:13` giving the pointer line; `doctrine/hub.md:609` to `:611`. A search of the tree for `rulesProblem` found no code. The workers' rules are read by the role's own text.
- Missing today: the refusal of a plan whose Rules section is neither the pointer line nor every rule line, and the version pin
- Since 12 November: Q-HUB-554, which lists the agent rules among what a page is read against

### R-3-19. A plan with an Order has a Standing review step, and an After line is checked

- Did: A plan with an `## Order` had to carry a `Standing:` step that told its agent to follow `aim-review.md` by its full path, or the plan was refused; the Order might carry an `After:` line of groups like `N after M M` that decided when a review was stale, and an After line naming a step outside the Order was refused.
- Spoke or acted: at ExitPlanMode and under `--check`
- Hook and function: `plan-guard.mjs` (`afterProblem`), `reviewState` in `report.mjs`, `reviewGate` in `hook-dispatch.mjs`
- Told item: none
- Rules: CLAUDE-md-0451#38, doctrine-plans-md-0001#24, doctrine-plans-md-0001#31, doctrine-plans-md-0001#32, doctrine-plans-md-0001#40
- Why it was built: lesson 421, A step added to a plan after its approval, or put on its Standing line, went with no reading by the owner and no review, recorded 23 October 2026: a Standing step is exempt from the dispatch gate and the review gate so that the review itself can always be sent, which let a step added there go with no review of its route. Lesson 422 (23 October 2026): a review step's text could be edited until it named no review file, which kept the approval and switched the review off for every later step. Lesson 424 (26 October 2026): a review was stale at any end of a step in the Order, so the After line was made to say which steps a review depends on.
- The ask it states: Doctrine section 0e rule 2
- Today: in part. `aim-review.md:146`: "OFF-AIM: no step is sent. The plan goes back to plan mode and is rewritten." The text of the old rule stands at `doctrine/plans.md:101` to `:105` and `:138` to `:146`. A walk by a checker before the button (`hook-dispatch.mjs:1299`, HOLD 10, and `plans/native/running.md:58`) is the live review of a page. No code reads an Order or an After line.
- Missing today: the refusal of a plan with an Order and no Standing review step, and the check of an After line
- Since 12 November: P-76 (Q-HUB-22, a plan with no Order line escapes the review and pointer checks, retired on 13 November: "plan-guard.mjs is a shell that checks no plan")

### R-3-20. A review step has a command it can run, and a Commands entry is written bare, and Files names a span

- Did: A plan with an Order whose Standing review step named `aim-review.md` was refused unless its Commands held an entry matching `node` on a script under the scratchpad's temp folder; a Commands entry spelled with `-C` after `git` was refused (the fence strips the flag and its directory from the agent's line, so the entry is written bare); and a plan with Steps whose Files held no code span was refused.
- Spoke or acted: at ExitPlanMode and under `--check`
- Hook and function: `plan-guard.mjs` calling `reviewCommandProblem`, `commandsGitDirProblem` and `filesSpanProblem` in `hook-dispatch.mjs`
- Told item: none
- Rules: CLAUDE-md-0301#23, CLAUDE-md-0301#24, CLAUDE-md-0301#25
- Why it was built: lesson 443, recorded 1 November 2026 (measured 31 October): a plan named a review step and listed no command that allowed the one thing the review does, so the fence refused the review's only command and the approved plan's first review could not run. Lesson 444 (the same dates): an entry written `git -C <path> log` asked for the word `-C` in a line that no longer carried it and never matched, so every agent that ran it was refused for a command the plan appeared to allow. Lesson 445 (the same dates): a Files section written as prose named nothing to the fence or the name check, and a plan with Steps and prose Files left every agent with no file it could write.
- The ask it states: Doctrine section 0e rule 2 and rule 13
- Today: gone. The text stands at `doctrine/hub.md:375` and following. The check of a page against what each gate asks of a step is `plans/native/skills/piece-of-work/SKILL.md:21`, item 14, and a Files part is required by item 25 at `:38`: "A page names every file it may change, in a part headed Files this page may change". No code reads Commands or Files.
- Missing today: the refusals of a plan whose review step has no command, whose entry spells `-C`, or whose Files holds no span
- Since 12 November: Q-HUB-554

### R-3-21. A plan answers each queued finding

- Did: A plan whose Files named a repository with queued findings had to carry a `## Found answered` section with a line for each, opening with the key and then "fixed in step N", "carried to step N", "still queued" or "dropped" (the last two with a reason of ten characters or more), or ExitPlanMode was refused; a run of findings left untouched could be answered in one line, `Q-TAG-1 to Q-TAG-12 still queued: <reason>`; the hub's findings were files in `found/`, keyed `Q-HUB-N`, so two sessions never edited one file. The check forced an answer and could not judge that it was true.
- Spoke or acted: at ExitPlanMode and under `--check`
- Hook and function: `plan-guard.mjs` calling `foundAnsweredProblem` in `hook-dispatch.mjs`; `foundQueue` for the found folder
- Told item: none
- Rules: CLAUDE-md-0451#53, CLAUDE-md-0601#28, doctrine-plans-md-0151#9, doctrine-plans-md-0151#10, doctrine-plans-md-0151#11, doctrine-plans-md-0751#32
- Why it was built: lesson 408, A plan rested on sentences from a conversation and never accounted for the roadmap, recorded 19 October 2026: the range line was added in that change so that a run of untouched findings could be answered in one line. Finding Q-HUB-57 records the cost of one fault per approval call. The old page's own reason, for the rule that a finding is recorded for the next plan and answered line by line, is the loss of a finding between plans; the redesign of 2 November 2026 made each finding its own file.
- The ask it states: Doctrine section 0e rule 2, and the structures of the redesign plan of 2 November 2026
- Today: in part. `plans/native/skills/piece-of-work/SKILL.md:28`, item 16: "A cause found at a stop is filed as a finding by the next worker step, so that it has a key and a place in the ranked list". The text of the old check stands at `doctrine/hub.md:601` and `doctrine/plans.md:174` to `:186`. A search of the tree for `foundAnsweredProblem` found no code, and `found/` is read by `program.mjs file` only to file.
- Missing today: the Found answered section, the one-line answer for a run, and the refusal of a plan that leaves a queued finding with no answer
- Since 12 November: Q-HUB-469 and Q-HUB-540, found before the rebuild; P-88 (Q-HUB-35, retired on 13 November with the line that no plan check refuses a step reading another's output)

### R-3-22. A plan rests on quoted evidence and accounts for the roadmap

- Did: A plan that sent agents into a repository its Files named had to carry a `## What is` section whose bullets each quoted, in double quotes, twelve characters or more of a line present in a file the bullet named, and a `## Roadmap` section with a bullet for each open item of that repository's Next capability release, giving the key, in or out, and a reason of ten characters or more; the refusal listed the items with no bullet and set no latch.
- Spoke or acted: at ExitPlanMode and under `--check`
- Hook and function: `plan-guard.mjs` calling `whatIsProblem` and `roadmapProblem` in `hook-dispatch.mjs`
- Told item: none
- Rules: CLAUDE-md-0601#26, CLAUDE-md-0601#27, doctrine-plans-md-0151#15, doctrine-plans-md-0151#18
- Why it was built: lesson 408, recorded 19 October 2026: a plan stated what it rested on in its own sentences, which drift, and nothing tied it to a line a reader could open; separately a plan named a repository and said nothing about the open items of its roadmap, so the work it left out was left out by omission and not by a reason. The lesson says the check makes the evidence openable and the omission stated, and cannot see whether a quote means what the plan says.
- The ask it states: Doctrine section 0e rule 2
- Today: in part, as a page part. `plans/native/skills/piece-of-work/SKILL.md:41`, item 28: a page says which pieces of the order it lands, "in a part headed Lands", and `:40`, item 27, asks for What was considered with what was opened. The old text stands at `doctrine/plans.md:192` to `:203`. No code reads either section.
- Missing today: the refusal of a plan whose evidence quotes no file, and of a plan that leaves an open roadmap item with no bullet
- Since 12 November: Q-HUB-540 (11 November) names both judgements as made against files as they stood at approval

### R-3-23. A plan that marks a roadmap item in has read the commit log

- Did: A plan with steps whose `## Roadmap` marked an open item `in`, for a repository whose NOTES.md kept a roadmap, was refused unless the session's transcript held, after the plan file was first written, the result of a git log on that repository naming its production and its staging branch, and the plan's `## Shipped check` had a line for each item, `NNN: not shipped, read against main and staging on <date>`; a line saying the item shipped was refused as work already done.
- Spoke or acted: at ExitPlanMode and under `--check`
- Hook and function: `plan-guard.mjs` calling `shippedCheckProblem` and `commitLogRead` in `hook-dispatch.mjs`
- Told item: none
- Rules: CLAUDE-md-0601#29, CLAUDE-md-0601#30, doctrine-plans-md-0151#19, doctrine-plans-md-0151#23
- Why it was built: lesson 423, A plan named five shipped roadmap items as work to build, recorded 24 October 2026: a plan approved on the morning of 24 October named five roadmap items as work to build (the button that takes a look off a photograph, the turn of an oval mask, the full view's Fit, the look file that opens on an iPad and the Firefox start tiles), each already on the app's main by a commit and code that carried it; the plan had been written from the roadmap in the app's NOTES.md, a list kept by hand, and three reviews and every gate passed it, because every gate that read the plan read the notes and nothing read the app.
- The ask it states: Doctrine section 0e rule 2 and rule 15 (a statement of state is read, never remembered)
- Today: in part, as text. `plans/native/page.md:160`, "A statement of state is read in the same turn, never remembered.", and `plans/native/skills/piece-of-work/SKILL.md:14`, item 7, "read in that turn and never remembered". The old text stands at `doctrine/hub.md:699` to `:703` and `doctrine/plans.md:206` to `:220`. No code reads a git log for a plan: a search for `shippedCheckProblem` found none.
- Missing today: the demand of a read of the commit log by the session before an item is marked as work, and the statement item by item
- Since 12 November: P-128 (Q-HUB-75, the shipped check cannot tell that a line is true), P-129 (Q-HUB-76); none found that restores the demand

### R-3-24. The plan is checked whole before the talk, in one run

- Did: `node /root/.claude/hub/plan-guard.mjs --check <the plan's path>` ran every check of the approval call on the plan file in one run, printed every fault in the refusal's own words, wrote nothing and said it did not judge the talk; the manager fence and the latch passed it as they passed the status command, and a talk turn written after a red check was a defect of the session. The approval call itself stopped at the first fault, and a fault of the plan's shape set no latch. ExitPlanMode checked the plan the harness passed, and the whole top block of a plan was to be checked whatever it contained.
- Spoke or acted: on the session's own call before the talk turn, and at ExitPlanMode
- Hook and function: `plan-guard.mjs --check`, `denyShape`; `planCheckTarget` and `isPlanCheck` in `hook-dispatch.mjs`
- Told item: none
- Rules: CLAUDE-md-0301#22, doctrine-plans-md-0301#23, doctrine-plans-md-0301#25, doctrine-plans-md-0301#26, HANDOFF-md-0151#15
- Why it was built: lesson 435, recorded 29 October 2026 (measured the evening of 28 October): a plan reached the button three times in a few minutes and was refused for its shape each time, each refusal latched the main thread until a message arrived, and the gate named one fault per approval call, a gap recorded on 20 October as Q-HUB-57. The lesson declares the order of check and talk a checklist item that no gate can see. Q-HUB-57 was put right in step 229.
- The ask it states: Doctrine section 0e rule 4
- Today: gone as code, and the command itself prints that it is retired. `plan-guard.mjs:16` to `:19`: "The plan check is retired: a plan is no longer checked by a file, and this passes." The old text stands at `doctrine/plans.md:371` to `:383` and `doctrine/hub.md:375`. The live check of a page is the walk by a checker (`plans/native/skills/piece-of-work/SKILL.md:29`, item 17, and `hook-dispatch.mjs:1299`).
- Missing today: the whole-plan check run by the session before the talk, and the fence's pass for it
- Since 12 November: P-45 (Q-HUB-112, `plan-guard.mjs` lines 16 to 19 named as the retired check); P-3 (the step as a list that cannot be done wrong)

### R-3-25. A plan written after a compaction rests on files read since it, and states its cost

- Did: A plan written after a compaction had to hold, for each file its `## What is` bullets named, a successful Read or Grep of it (or of a folder holding it) after the newest compaction; and a plan's `## Cost` section had to state the pushes, the agent sends or reviews and the tier of each step. A fault of either was a fault of shape and set no latch.
- Spoke or acted: at ExitPlanMode and under `--check`
- Hook and function: `plan-guard.mjs` calling `readAfterCompactionProblem` and `costProblem` in `hook-dispatch.mjs`
- Told item: none
- Rules: doctrine-plans-md-0301#32, doctrine-plans-md-0301#33
- Why it was built: lesson 458, A plan written from a compaction summary passed the plan gate, because it checked that a quote existed and never that the file was read, recorded 2 November 2026: measured on 1 November at 11:15 California time, right after a compaction, a plan was written from the summary without the sweep's code or the gate's code being read, every check passed it, and the top tier was switched on for the plan to be redone; earlier, on 31 October, a first plan had a push, a remote read and a pull of the clone in each of eleven steps, which nothing asked to be priced.
- The ask it states: Doctrine section 0e rule 2 and rule 4
- Today: in part, as a rule of the page. `plans/native/page.md:53`, "The steps, each a list that cannot be done wrong" and the part 4 of the page: "The cost: how many agents, on which tier, and about how long." (`plans/native/page.md:54`); `plans/native/skills/piece-of-work/SKILL.md:8`, item 1, names the cost. The text of the old rule stands at `doctrine/plans.md:395` to `:401`. Reading after a compaction is held as a start read by the dispatcher (`plans/native/running.md:63` to `:64`), which covers the standing pages and the typed messages and not the files a plan names.
- Missing today: the refusal of a plan that names a file not read since the last compaction, and of a plan with no priced Cost
- Since 12 November: none found

### R-3-26. An agent may be sent the steps file in the plan's place

- Did: Approval, the owner's exit from plan mode in the app and every amendment wrote `<plan>.steps.md` beside the plan, holding only the plan's Rules, Steps and Commands sections, so that an agent was sent the smallest text that held its work; the plan guard left the steps file out when it looked for the newest plan.
- Spoke or acted: at approval and at every amendment
- Hook and function: `approved-plan-guard.mjs` (`writeStepsFile`), `stepsFileText` in `report.mjs`
- Told item: none
- Rules: CLAUDE-md-0601#23
- Why it was built: lesson 409, An agent read the whole plan to learn one step, recorded 19 October 2026: an agent sent a plan path and a step number read the whole plan, hundreds of lines of goals, findings, branches and files its step did not use, and the cost was paid at every send of every step. The lesson says the saving is available and not enforced, since the plan fence still let an agent read the plan.
- The ask it states: Doctrine section 0e rule 13
- Today: gone. A search of the code and of `plans/native/` for `.steps.md` found none. `plans/native/skills/piece-of-work/SKILL.md:10`, "A worker is told the page and its step, nothing more." is the live form, and the file is the whole page.
- Missing today: the steps file and its check against the plan
- Since 12 November: none found

### R-3-27. A step carries Facts, Do, Observe and Kill, and a red check is repaired once

- Did: A plan was refused, with no latch, when any of its steps lacked one of the labels Facts, Do, Observe or Kill. The same page said that an agent repairs its own red check once, in a file it wrote in that send, that a second red check ends the step with nothing written after it, and that an observation the step did not name ends it as EJECT.
- Spoke or acted: at ExitPlanMode and under `--check`
- Hook and function: `plan-guard.mjs` (the step-shape check; reply-guard already passed the run after the repair)
- Told item: none
- Rules: doctrine-plans-md-0751#20, doctrine-plans-md-0751#21, doctrine-plans-md-0751#24
- Why it was built: no lesson number cited on those lines; the old page places them in the structures of the redesign plan of 2 November 2026. P-3, The step as a list that cannot be done wrong, records the work: step 55 added the plan check that refuses a step lacking Facts, Do, Observe or Kill, with no latch, and step 61 landed the agent rules at version 5 with the failed-command rule changed.
- The ask it states: the structures of the redesign plan of 2 November 2026, "The step as a list that cannot be done wrong"
- Today: in part. `agent-rules.md:22`: "A STEP IS FOUR PARTS, AND THE AGENT READS THEM FIRST, IN THIS ORDER." and `agent-rules.md:25`, the rule on a red check; `plans/native/page.md:53`, "The steps, each a list that cannot be done wrong". The refusal of a plan whose step lacks a label is gone: `plan-guard.mjs:16` to `:19`.
- Missing today: the refusal of a plan with a step that lacks a label
- Since 12 November: P-3 (the item records that a step without its four labels was refused by the plan check); P-45 and `PROGRAM.md` at P-45 ("the plan check that would refuse a step without it is still retired")

### R-3-28. The check of a call passes in plan mode

- Did: `node ~/.claude/hub/hook-dispatch.mjs --can <tool> <path or command line>` printed whether the manager fence and the latch would pass a call on the main thread, and why, changing nothing; it was accepted only spelled with the live clone's full path or the tilde path, the fence passed it alone and refused it with anything chained, and the plan guard passed it in plan mode alone like the plan check. Rule 13 as a whole was said to be enforced by the approved-plan guard, `report.mjs`, the dispatcher, the plan guard and the plan fence.
- Spoke or acted: before a Bash call that is the check, and in plan mode
- Hook and function: manager fence and `plan-guard.mjs`
- Told item: none
- Rules: doctrine-plans-md-0451#42, doctrine-plans-md-0451#43
- Why it was built: Q-HUB-405 (found 9 November 2026): the check's pattern matched only the command spelled with the live clone's full path, so a tilde path or the working copy's path was read as a different command and not passed, and the refusal gave no way to see the accepted spelling. Lesson 435 records that the fence passes the check command as it passes the status command, in plan mode too.
- The ask it states: Doctrine section 0e rule 13
- Today: gone. A search of `hook-dispatch.mjs` for `--can` found nothing, so the command is not in the live dispatcher, and no plan guard refuses or passes a command in plan mode. The text stands at `doctrine/plans.md:553` to `:571`.
- Missing today: the command that said beforehand whether a call would pass, and its pass in plan mode
- Since 12 November: Q-HUB-529 and Q-HUB-464, found on 11 and 10 November, before the rebuild

### R-3-29. After a refusal the session does what the refusal names

- Did: After a refusal the session was to do what the refusal named: give the status, send the held call again, answer the correction, read the filed messages and the page, send the review or amend the plan or enter plan mode as the review gate's refusal said, send a new plan through plan mode as the rules gate's refusal said, put the plan's shape right, or carry on with the approved plan; the last lifted once an agent was sent under the plan or the owner wrote again.
- Spoke or acted: after any refusal of the review gate, the rules gate or a plan-shape refusal
- Hook and function: review gate, rules gate and the plan-shape refusals in `hook-dispatch.mjs` and `plan-guard.mjs`
- Told item: none
- Rules: CLAUDE-md-0451#16
- Why it was built: the old page cites Doctrine section 0d, section 0e rule 14 and lesson 435, whose cause is the latch behind refusals whose remedy is a write or a read the session may make: each refusal answered by a write of the plan file cost a message every time because the latch held calls that answered nothing.
- The ask it states: Doctrine section 0d and section 0e rule 14
- Today: in part. `plans/native/running.md:51`: "A refusal. After a hook refuses the main thread, only reads pass until the owner writes again." and `plans/native/page.md:159`: "A refusal from the harness or a hook is an instruction. Say plainly what was refused, and never work around it." The old text stands at `doctrine/hub.md:484` to `:489`.
- Missing today: the list of what to do after each named refusal, which belonged to gates no longer in the tree
- Since 12 November: none found

### R-3-30. The plans page is read at the entry to plan mode

- Did: The plan rules page, `doctrine/plans.md`, was read at the entry to plan mode, and the plan rules gate held the main thread to reading until it had been read; the instruction file and the index named it.
- Spoke or acted: at the entry to plan mode
- Hook and function: `doctrine-read-guard.mjs`, which the old page names as holding the main thread to reading until the plans page was read at the entry to plan mode
- Told item: none
- Rules: diff-standing#6
- Why it was built: the old page of the plans doctrine records that a session spent two days in one app on 19 September 2026 and did not open the doctrine once, re-deriving section 11e by hand and writing it up as a new lesson (lesson 329), and that after a compaction the doctrine carried past one is a paraphrase that drifts (lesson 383); lesson 398 sets how much is read again after a compaction or a resume.
- The ask it states: Doctrine section 11e and the doctrine index
- Today: in part. `doctrine/hub.md:1280`: "`never.md` read at every start, `plans.md` read at the entry to plan mode, `apps.md` read where an item points at it". The live read is of the short page, `doctrine/never.md` and `doctrine/hub.md` at a start (`plans/native/running.md:63`); no code holds the main thread until `doctrine/plans.md` is read at the entry to plan mode.
- Missing today: the hold at the entry to plan mode until the plans page has been read
- Since 12 November: none found
