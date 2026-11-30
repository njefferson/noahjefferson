# What the stop guard, the pending guard and the reply guard did

Entries gathered on 30 November 2026 from the ledger of 14 November, the old pages in the folder named archive, the lessons each entry cites and the live tree. They judge nothing. The ledger's verdicts are of 14 November and things have been built since, so each Today line is read from the live tree. In the live tree `stop-guard.mjs` is a guard of 123 lines that refuses a final reply for four faults (`stop-guard.mjs:3`, "THE STOP GUARD: HOLD 4, THE REPLY."; `:9` to `:13`: a feeling named, a promise for a later turn, a go-word asked for on the open line, and no state line), lists every fault of one reply in one refusal and passes after two refusals in one chain (`:30`, `:114` to `:116`). The files `pending-guard.mjs` and `reply-guard.mjs` are not in the tree. A part of the pending guard's count of the queue was lifted into `hook-dispatch.mjs` (`hook-dispatch.mjs:458`, "The typed messages still waiting in the harness's queue (lifted from the retired pending guard's count of the queue)."), which holds the main thread while a typed message waits (`hook-dispatch.mjs:351`, `WAITING_TEXT`). `doctrine/hub.md` and `doctrine/plans.md` hold again the text of the old rules as it was written, so a rule whose text stands there but whose code is gone is marked as text only. The old code of 11 November is not in this checkout, so each hook and function is named as the old pages name it. The lessons are in `lessons/`, the findings in `found/` and the program items in `PROGRAM.md`.

### R-4-1. A reply that admits waiting must open with the stop declaration, and a stop declared at a seam of an approved plan

- Did: At the Stop event the guard read the reply just written. Where the reply said the work was still running (for example "I'm waiting on it" about a background poll) and did not open with the declaration "Stopping here, waiting on you for X", it refused the stop with exit 2 and fed the message back. Where the session had to stop, the declaration had to be the first line, never buried at the end of a long report. A later wording of 28 September 2026 changed the instructed words to "Stopping here: open for you is X".
- Spoke or acted: at a stop
- Hook and function: `stop-guard.mjs` as a `Stop` hook, with `.claude/hooks/stop-guard.sh` as its shim; the declaration as the old pages name it under Doctrine section 11c
- Told item: T-stop-guard-19
- Rules: CLAUDE-md-0151#26, CLAUDE-md-0151#27, CLAUDE-md-0151#28, doctrine-plans-md-0901#27, doctrine-plans-md-0901#31, doctrine-plans-md-0901#32, doctrine-plans-md-0901#33
- Why it was built: no lesson number is cited; the old page of Doctrine section 11c gives the reason in its own words. On 22 August 2026 a session finished a phase of an approved multi-phase plan, reported and went idle at the phase boundary to be told to continue, for the third time in one session. The rule was written and broken the same day: the reply ended "I'm waiting on it" about a background CI poll and went quiet, the fourth time and the second after the rule stood in two instruction files. The cost named is hours nobody was watching, because a session that stops without saying so cannot be told from one that is working. The page adds that the guard is narrow on purpose (it fires only on a reply that admits waiting and omits the declaration), that a hook firing on every turn would be switched off, that it honours `stop_hook_active` so it cannot loop and that it fails open when the hub is not beside the repository.
- The ask it states: Doctrine section 11c (an approved plan is standing authority and a phase boundary is a seam in the work)
- Today: in part, as text. `doctrine/hub.md:263` holds the old line: "here, waiting on you for X* — because "I'll hold" at the end of a long report", and `doctrine/hub.md:268` holds "**So it is a `Stop` hook now, not a paragraph** — [`stop-guard.mjs`](stop-guard.mjs),". The code at `stop-guard.mjs:9` to `:13` refuses four other faults, and `plans/native/running.md:60` and `:61` name them; none of them is an admitted wait or a missing declaration. `stop-guard.mjs:55` keeps the pattern `STOPPING_HERE` only to let a declared line pass the go-word test. `plans/native/running.md:71` and the state line of R-4-10 carry the stop in other words.
- Missing today: the refusal of a reply that admits waiting without the declaration, the exit-2 hold on a stop with the work still running, and the requirement that a declared stop be the first line
- Since 12 November: Q-HUB-292 (a stop declared at a refusal that names the next call is let through; filed 7 November, before the rebuild); Q-HUB-343 (a sentence that denied any wait was read as asserting one); lesson 481 (a pause awaiting a go-word needs an accepted way to be said); none found that asks for the declaration back

### R-4-2. The stop guard as a hook of every repository, failing open, and the escalation from a paragraph to a hook

- Did: The guard was wired per repository in `.claude/settings.json` as a `Stop` hook through a `stop-guard.sh` shim that exited 0 when the hub's path was not beside the repository, so it failed open where the plan guard's shim failed closed, and the difference was deliberate. The old pages count its size and refusal sites (1,156 lines and 17 refusal sites at the baseline of CONFIG.md) and say the stop guard reads background task lists from the Stop hook's input, so no settings file wires anything for them. The rule behind it: a rule that keeps being broken is escalated from a written instruction to a hook that refuses the act, because an instruction in a file never once refused what it forbade.
- Spoke or acted: at a stop, in every repository
- Hook and function: `stop-guard.mjs`, `.claude/hooks/stop-guard.sh`, the dispatcher's wiring of the Stop event (`hook-dispatch.mjs --install`)
- Told item: none
- Rules: CLAUDE-md-0151#28, CLAUDE-md-0151#29, CONFIG-md-0001#14, CONFIG-md-0001#36, CONFIG-md-0001#50
- Why it was built: lesson 370, A session launched above the repos runs none of their hooks, and every rule then rests on memory: measured 28 September 2026 on a cloud session attached to two repositories and launched in their parent directory, which had no settings file. The transcript held 543 Stop events and every one ran only the environment's own git check, so the stop guard ran zero times and nothing refused the session's departures from its rules (no status for long stretches, a plan without its sections, questions the record already ranked, a private folder declared unreadable without the connector's own download). The lesson's answer was one dispatcher wired at user level, which runs the family guards however a session is rooted. The escalation line itself rests on the four incidents of lesson-less Doctrine section 11c (R-4-1) and on `branch-guard.mjs`, where the same words are used.
- The ask it states: Doctrine section 11c and section 0e (an instruction in a file never once refused what it forbade)
- Today: back in part. `doctrine/hub.md:309` holds "`stop-guard.sh` beside it fails open, and the difference is deliberate." and `doctrine/hub.md:268` the Stop-hook line. The file `.claude/hooks/stop-guard.sh` stands, and `stop-guard.mjs:23` says "Other repositories still call this file by this path from their own Stop hooks, so the path stays." `CLAUDE.md:25` says what the guard refuses today. The line of `doctrine/hub.md` that says the escalation (an instruction in a file never once refused the commit it forbade) stands at `doctrine/hub.md:272`.
- Missing today: the background-task read from the Stop input and the 17 refusal sites; the shim's contents were not read for this entry
- Since 12 November: P-19 and P-20 are named by the baseline; Q-HUB-541 (the design of the native setup retires the latches and the queue, so no fix is placed in the guard); none found that asks for the user-level wiring of the Stop event back

### R-4-3. The first reply after a compaction says that a compaction happened and at what time

- Did: The dispatcher recorded a compaction with its time. The first status after it printed the time in California time and the status page carried it under its updated line. The stop guard refused the first reply after the compaction whose first line did not say that a compaction happened and at what time, and gave the words to use ("Compacted at HH:MM California time ..."); the line could share the first line with a stop declaration and a follow-up that carried it discharged the refusal, once.
- Spoke or acted: at a stop, on the first reply after a compaction
- Hook and function: `stop-guard.mjs` (the notice's check), `hook-dispatch.mjs` and `report.mjs` `markCompacted`
- Told item: T-stop-guard-01
- Rules: CLAUDE-md-0751#15, CLAUDE-md-0751#16
- Why it was built: lesson 416, After a compaction only the newest ten of the owner's messages were in front of the session and nothing said it had been compacted: recorded 20 October 2026. Lesson 385 had bounded what a compaction brings back to the newest ten messages and a file of the rest; the session still rebuilt settled instructions from the summary, and after one compaction the day's asks were found only by reading the transcript by hand in three pages. The session also went on in the voice it had before the compaction, so a reply written from a summary reached the reader with nothing saying it was one. The lesson added the filed recall, a gate that held the main thread to reading the file, and the notice in the first reply's first line.
- The ask it states: Doctrine section 11e (the doctrine is read at every start and after every compaction) and lesson 416's general form (a print bounds what is shown; a gate bounds what is acted on before the whole has been read)
- Today: in part. The filed typed messages and the hold until they are read stand in code: `hook-dispatch.mjs:14` and `:728` to `:1042` (`recallFile`, `fileTypedMessages`, `recallDueLines`), and `CLAUDE.md:26` says the dispatcher holds the main thread to reads "until the file as it then stood has been read". The text stands at `doctrine/hub.md:810`. A search of the live `.mjs` files for "Compacted at" finds nothing, so the first-line notice and the stop guard's refusal of its absence are gone.
- Missing today: the recorded time of a compaction, its print in California time in the first status, the status page's line and the refusal of a first reply that does not say it
- Since 12 November: lesson 486 and plans/native/page.md:16 (a session works from the typed messages whole after a compaction); none found that asks for the notice back

### R-4-4. On the top tier under an approved plan, the first line names the tier and says whether the work needs it

- Did: While an approval marker stood, the stop guard refused the first reply after the serving model changed to a top-tier id (an id carrying the two names the status print judged top tier) unless its first line named the tier and said whether the work needed it. It refused once for each change, gave the words to use, and said that a session cannot change its own model, so the line was how a switch got decided. The status print named the serving model, read from the model field of the newest main-thread reply and never from a key inside a tool's input.
- Spoke or acted: at a stop, on the first reply after the serving model changed to a top-tier id under an approved plan
- Hook and function: `stop-guard.mjs`, with `report.mjs` `servingModel` and `modelLine`
- Told item: T-stop-guard-02
- Rules: CLAUDE-md-0601#22, diff-never#11
- Why it was built: lesson 434, The manager on the top tier after a switch needed a line that says whether the work does: measured 28 October 2026. The manager's turns ran on the top tier for four hours of execution after a switch, though the main thread only sends agents and checks their results, which Doctrine section 11b says needs no more than a lesser tier. The session never said so, and the statement that the tier was not needed reached the record only after the work was over. The rule was already in the doctrine; what was missing was a place in the reply where a switch had to be accounted for, at the moment the tier changed.
- The ask it states: Doctrine section 11b, "Push work DOWN a tier"
- Today: in part. `plans/native/running.md:77` holds "A session cannot change its own model, and says plainly when the work in front of it does not need the top tier." and `doctrine/never.md:385` still holds the text of the old rule ("approval marker is in force, the stop guard refuses the first reply after the"). The code at `stop-guard.mjs:9` to `:13` has no tier test, and a search of the live `.mjs` files for "names the tier" finds nothing.
- Missing today: the first-line statement of tier and need, once per change, and the status print's naming of the serving model; no first-line rule
- Since 12 November: PROGRAM.md line 782 names "the tier gate, in hook-dispatch.mjs and the tier line of stop-guard.mjs" as the gate whose job an open item does; the item's own words were not opened for this entry beyond that line

### R-4-5. A stop is refused while a background command or workflow the session started is still running, and a running agent does not hold the turn

- Did: The guard read every task the session had launched (a background command, a workflow) and refused every stop while one had no notification ending it and no `TaskStop`, a declared stop or not. A running agent was not counted, because the harness's completion notice brings the session back. A task that `TaskStop` answered as not found, and a task launched before the newest start of source startup or resume (a container restart ends every process, a compaction does not), no longer held the stop. From 5 November 2026 the hold read the `background_tasks` list of the Stop input first and the transcript lister only without it.
- Spoke or acted: at a stop, with a task the session started still running
- Hook and function: `stop-guard.mjs`, with `report.mjs` `runningTasks` and `agentEnd`
- Told item: T-stop-guard-03
- Rules: CLAUDE-md-0301#28, CLAUDE-md-0301#29, CLAUDE-md-0301#30, doctrine-plans-md-0151#24, doctrine-plans-md-0151#25, doctrine-plans-md-0151#26, doctrine-plans-md-0151#27
- Why it was built: lesson 381, Work running in the background is the work, recorded 2 October 2026: the five-minute status rule was enforced only by a clock that refuses a tool call, and a session that ends its turn makes no tool call, so the session ended turns with "Stopping here" while two review workflows, a look re-fit and a long render ran, and gave no status for ninety minutes and then for another thirty, until a message asked. Amended 4 October 2026: an agent counted among the held tasks kept the main thread in its turn between statuses, and a foreground wait ran past the Bash limit at 07:05 on 3 October and became one more task, each wait costing a turn of the main thread's model. Lesson 440, A task lost in a container restart held the stop guard for good, recorded 1 November 2026 and measured 31 October: the lister ended a task only on a notification or a stop line, a restart sends neither, so the guard refused every stop for work that no longer existed and the only way out was talk around the refusal.
- The ask it states: Doctrine section 0e rule 2 and rule 3 (work running in the background is the work; a running agent does not hold the turn)
- Today: in part, as text. `doctrine/hub.md:387` holds "session started is still running, it does not end its turn (`stop-guard.mjs`" and `doctrine/plans.md:221` the old rule's heading words. `stop-guard.mjs:92` returns at once for an agent and the code reads no task list. `CLAUDE.md:25` lists what the guard refuses today and background work is not in it.
- Missing today: the refusal of a stop while a started task runs, the `background_tasks` read, the not-found and restart exits, and the plant that measured the harness's cap
- Since 12 November: P-19 and P-20 (named by CONFIG.md); Q-HUB-255 (the list held the stop on a shell an agent started, which kept the main thread in three waits on 5 November); PROGRAM.md line 796 names "the stop guard's hold for running background work, which reads running tasks through report.mjs" as the gate whose job an open item does and line 806 the cap of eight consecutive continuations; lesson 381's amendment of 5 November states the cap; none found that asks for the hold back as a plan of its own

### R-4-6. A wait between statuses ends when an owner message is written

- Did: `report.mjs --wait` returned within its poll interval when an owner message was written to the transcript after the wait began, its first line saying an owner message arrived at its California time and the message printed under it, with an agent's end and a progress note's change remaining its other conditions. The page marks the rule as enforced whole by the stop guard.
- Spoke or acted: during a wait, before a stop
- Hook and function: `report.mjs --wait`, and `stop-guard.mjs` as the page's whole enforcer
- Told item: none
- Rules: doctrine-plans-md-0151#32
- Why it was built: no lesson cited; the old page names Q-HUB-296, found in a third block of 7 November 2026 at 09:08 California passed in from a studio session: the wait sat its full limit while messages arrived. Lesson 381 (R-4-5) records the wait itself: each wait cost a turn of the main thread's model and the wait ran past the Bash limit on 3 October 2026.
- The ask it states: Doctrine section 0e rule 3
- Today: gone as code, kept as text. `doctrine/plans.md:257` holds "**The wait ends when the owner writes.** `report.mjs --wait` returns within". `report.mjs` is not in the tree, and the wait is no longer used.
- Missing today: the wait and its return on a typed message
- Since 12 November: Q-HUB-296; none found that asks for the wait back

### R-4-7. A statement of the state of a task, a branch, a push or a file is read in the same turn, or says "I think"

- Did: The guard refused a reply that said what state a task, an agent, a branch, a push, a deploy, a file, a workflow, a run, a commit, a build, a release, CI, a pipeline, a worktree, the working copy or a remote was in when no tool result had come back in that turn, and named the sentence. It passed when the sentence said "I think" and the reply asked whether to run the check, or when checking would be a big job and the question went first. The page says it could not tell which read backs which sentence, so one read let every claim in the reply through, and it read words, so a claim worded in a way its patterns did not know passed.
- Spoke or acted: at a stop, on a reply that states a state with no tool result in the turn
- Hook and function: `stop-guard.mjs` (the statement-of-state test)
- Told item: T-stop-guard-04
- Rules: CLAUDE-md-0451#20, CLAUDE-md-0451#21, doctrine-plans-md-0601#47, doctrine-plans-md-0601#48, doctrine-plans-md-0601#49, doctrine-plans-md-0751#1, doctrine-plans-md-0751#2, doctrine-plans-md-0751#3
- Why it was built: no lesson cited; the old page gives the date "Added 2026-10-02" under Doctrine section 0e rule 15 and names no incident. Lesson 370 records, for 28 September 2026, that a session told a reader a real field was invented from a search of five files that left out the one holding it, and that it declared a private folder unreadable without trying the connector download that worked first time; the HANDOFF rules of that day (rule 13, search the whole codebase) are the nearest named cause, and the old page of rule 15 does not cite them.
- The ask it states: Doctrine section 0e rule 15
- Today: in part, as text and a rule. `plans/native/page.md:160` holds "- A statement of state is read in the same turn, never remembered." and `plans/native/page.md:134` "A statement of state or of safety is read from the files before it is made and is never guessed". The old text stands at `doctrine/hub.md:500` ("otherwise the sentence says "I think" and the reply offers the check, or the") and `doctrine/plans.md:749`. `stop-guard.mjs` holds no test of state.
- Missing today: the refusal of a statement of state with no tool result in the turn, the named list of states, and the "I think" way out
- Since 12 November: Q-HUB-369 (the state-line refusal judged plan mode from one payload key, filed 9 November); Q-HUB-447 (a numbered option that proposed a plan was refused as a statement of state, filed 9 November); both name the old guard's behaviour before the rebuild; none found that asks for the test back

### R-4-8. The owner is never handed a step a session can do, nor sent to settings, a menu, a start-up script, a permission rule or an install

- Did: The guard refused a reply that handed a step to the owner that a session could do, or sent the owner to settings, a menu, a setup script, a permission rule or an install, and said to try every route first, do it, and ask only for what only the owner can do and what is doable in the app with a tap or a reply.
- Spoke or acted: at a stop, on a reply that hands a step to the owner
- Hook and function: `stop-guard.mjs` (shape 5 as the HANDOFF page names it)
- Told item: T-stop-guard-05
- Rules: HANDOFF-md-0001#38, HANDOFF-md-0001#39, doctrine-plans-md-0451#22, doctrine-plans-md-0451#23
- Why it was built: no lesson cited; HANDOFF.md of 28 September 2026 lists it as rule 14 of the rules "each one broken in that session", the session lesson 370 records (a cloud session launched above its repositories, run on memory, which asked questions the record already ranked). The page says the judgement no pattern sees stays with the session.
- The ask it states: Doctrine section 0e rule 12 (look at everything from the owner's side)
- Today: in part. `plans/native/page.md:34` holds "When work stops on something only the owner can do, say so as a need: that work is stopped, what is needed and where it is done, why, what it holds up, and what is not known." The old text stands at `doctrine/plans.md:497` and `:499`. `doctrine/apps.md:307` is the heading "5b. When a tool fails, diagnose it — never hand the owner the blame". No code refuses the shape.
- Missing today: the refusal of a reply that hands the owner a step or names settings, a menu, a script, a permission rule or an install, and the tablet-app test (a tap or a reply)
- Since 12 November: none found that names the shape as a gap

### R-4-9. A reply never says "waiting on you", "you owe", or that nothing is open while the session is paused on the owner

- Did: The guard refused a reply that said "waiting on you", "waiting for you" or "you owe", whether or not it declared a stop, and a reply that said nothing was open while the session was paused. The accepted words were "Open for you: <the specific decision>", and the list held decisions only, never a pause. A third shape was added to the guard on 28 September 2026 (stop-guard BUILT at commit d578392 and its wording changed at a later commit).
- Spoke or acted: at a stop
- Hook and function: `stop-guard.mjs` (shape 3 as the HANDOFF page names it)
- Told item: T-stop-guard-06
- Rules: HANDOFF-md-0151#20, HANDOFF-md-0151#21, doctrine-plans-md-0451#6, doctrine-plans-md-0451#9, doctrine-plans-md-0451#10
- Why it was built: no lesson cited at the rule; HANDOFF.md of 28 September 2026 lists it as rule 7 of the rules each broken in that session. Lesson 481, A pause awaiting a go-word or the button is a state the reply says in a fixed line, and is never a decision listed as nothing, recorded 9 November 2026 and measured on 8 and 9 November, says what the shape cost later: every reply's end said nothing was open while the session was paused on a go-word or the button, and the stop guard refused any sentence that named the owner as the one a thing waits on, so the session had no accepted way to say it was paused, and the reader read back through each reply to learn why the session had stopped.
- The ask it states: Doctrine section 0e rule 6
- Today: in part, as text. `doctrine/plans.md:459` holds the rule and `:467` the list's meaning; `doctrine/hub.md:778` holds "nothing pending. "Open for you" lists decisions only. (Doctrine §0e rule 6.)". `stop-guard.mjs` refuses none of the phrases. `plans/native/page.md:34` says a need is never written as a choice.
- Missing today: the refusal of the blame shapes and of a pause listed as nothing open
- Since 12 November: Q-HUB-343 (a sentence that denied any wait was read as asserting one); lesson 481

### R-4-10. Every reply ends with a state line in a fixed form, and a stop is declared in the first line

- Did: The guard required every reply to end with one line in a fixed form: paused pending the go-word, paused pending the button on the plan, paused pending the answer to the choice above, running with the step and nothing pending, or finished with nothing pending. A stop was declared in the first line as "Stopping here" and then paused pending what lifts it, or finished with nothing pending. The wording of the lines was given to the session in the refusal.
- Spoke or acted: at a stop, on the end of every reply
- Hook and function: `stop-guard.mjs` (the state line, under an approved plan and in plan mode)
- Told item: T-stop-guard-16
- Rules: doctrine-plans-md-0451#7, doctrine-plans-md-0451#8
- Why it was built: lesson 481 (R-4-9), recorded 9 November 2026: a reply could not say it was paused, so the fixed line was made the accepted words. The old page of the rule cites no lesson, and the form was added to the guard with the dispatcher's end-of-turn reminder in November.
- The ask it states: Doctrine section 0e rule 6
- Today: back, in a shorter form. `stop-guard.mjs:12` and `:29` hold "const STATE_LINE = /^State:\s*(?:finished|paused|running)\b/i;" and `:109` refuses a last line that is not one; `plans/native/running.md:61` holds "A final reply whose last line does not open with State and say finished, paused or running is refused as a fifth fault." The old page's three paused forms, the running form with the step and the "Stopping here" first line are not told; `doctrine/plans.md:459` to `:466` and `doctrine/hub.md:778` hold their text.
- Missing today: the fixed forms of the pause (go-word, button, the choice above), the step number in the running form, and the declared stop in the first line
- Since 12 November: Q-HUB-369 and Q-HUB-391 (a line opening with the word State and a colon was counted as a repeated line, put right by step 151 on 9 November); lesson 481

### R-4-11. A reply never asks for a plan's approval in chat

- Did: The guard refused a reply that asked for a plan's approval in chat, declared stop or not. Approval was only the plan-mode button, which ExitPlanMode puts in front of the owner; a chat turn before a plan says what is being done and why and asks nothing.
- Spoke or acted: at a stop
- Hook and function: `stop-guard.mjs`, beside the talk-first check of `plan-guard.mjs`
- Told item: T-stop-guard-07
- Rules: HANDOFF-md-0001#26, HANDOFF-md-0151#22
- Why it was built: no lesson cited; HANDOFF.md of 28 September 2026 lists it as rule 5 of the rules each broken in that session and records the refusal as added at a later commit of the same day. The pages give no incident beyond the rule's own text.
- The ask it states: Doctrine section 0e rule 4 (plan mode only, and the talk comes first)
- Today: in part. `plans/native/running.md:71` holds "Approval is only the button. A typed word approves nothing.", and `plans/native/page.md:59` states that the button follows a checker's walk. No code refuses the reply.
- Missing today: the refusal of a reply that asks for approval in chat
- Since 12 November: none found that names it

### R-4-12. A reply never names a feeling, promises conduct for a later turn, or asks for a go-word under a correction

- Did: The guard refused, once and with the reason, a reply that named what the owner felt, promised conduct for a later turn, or whose first line asked for a go-word while the newest message was a correction. Fenced code was set aside, and a gate-hold sentence ("held until...") was not read as an ask. A go-word asked for by a sentence that instructs the owner to give one was refused, and the guard judged it before the declaration, because a declared stop excuses stopping and never the shape of the reply.
- Spoke or acted: at a stop
- Hook and function: `stop-guard.mjs` `managingShape` with the lists `EMOTION`, `PROMISE` and `GO_ASK`
- Told item: T-stop-guard-08, T-stop-guard-09, T-stop-guard-10
- Rules: CLAUDE-md-0601#34, CLAUDE-md-0601#42, CLAUDE-md-0601#43, CLAUDE-md-0601#44
- Why it was built: lesson 406, A reply named the owner's feeling or promised conduct or asked for a go-word under a correction, recorded 19 October 2026: a correction is answered by saying what was wrong and what was done, and three shapes did something else with the turn: naming a feeling answers nothing the message asked, a promise is words about a later turn, and a reply that opens by asking for a go-word while a correction stands parks the turn for a nod when the work the correction does not touch could have gone on. The lesson says the lists are the owner's to extend and were written from the shapes seen, not measured over a session's replies.
- The ask it states: Doctrine section 0e rule 3
- Today: back, in a narrower wording. `stop-guard.mjs:104` refuses "it names a feeling of the owner's.", `:105` "it promises conduct for a later turn.", and `:107` "it asks the owner for a go-word."; the patterns are lifted from the old guard (`stop-guard.mjs:20`). `CLAUDE.md:25` and `plans/native/running.md:60` say the same. The ledger lists three of these as no longer told; the live code tells each of them. What is not told is the condition "while the owner's newest message is a correction" (`stop-guard.mjs:107` tests the open line whatever the newest message is) and the once-only refusal. `doctrine/hub.md:739` and `:710` hold the old text.
- Missing today: the test that a correction stands before the go-word refusal, and the refusal's once-only form
- Since 12 November: Q-HUB-343; the redesign record's requirement on the owner's feeling and on a promise stands on the short page (`plans/native/page.md:80`, "The owner's feeling is neither named nor managed.")

### R-4-13. A reply never asks the owner for the next work

- Did: The guard refused a reply that asked the owner what to build next. The ranked roadmap in the repository's notes names the next work; the session takes it from there, the top items in parallel, and never hands the owner a question the record already answers.
- Spoke or acted: at a stop
- Hook and function: `stop-guard.mjs`
- Told item: T-stop-guard-11
- Rules: doctrine-plans-md-0751#41
- Why it was built: lesson 380, Act from the owner's goal and the record, and verify once, recorded 2 October 2026: a morning went to one audit run whose every group was implemented, adversarially checked, gated and rendered on its own, and development on the roadmap stopped behind it. Asked to hurry, the session kept every step, then offered to drop verification, then asked for the next item to build while the notes ranked fifty-two. The gate catches the two reply shapes; the rest stays judgement.
- The ask it states: Doctrine section 0g
- Today: in part, as text. `doctrine/plans.md:882` holds "`stop-guard.mjs` refuses a reply that asks the owner for the next work". `plans/native/page.md:34` and the short page's rule that the session is the project manager and carries the plan cover it in words; `stop-guard.mjs` does not test it.
- Missing today: the refusal of a reply that asks for the next work
- Since 12 November: none found that names it as a gap

### R-4-14. A reply never offers to drop verification to save time

- Did: The guard refused a reply that offered to drop verification to speed the work. Speed comes from cutting what is unnecessary; verification runs once over the integrated release, before anything reaches staging, and the per-step checks are the ones to cut.
- Spoke or acted: at a stop
- Hook and function: `stop-guard.mjs`
- Told item: T-stop-guard-12
- Rules: doctrine-plans-md-0751#40, doctrine-plans-md-0751#42
- Why it was built: lesson 380 (R-4-13), recorded 2 October 2026: after the audit run held development back, the session, asked to hurry, offered to drop verification altogether. The fix was structural: every group implemented without per-step checks, integrated onto one branch and verified once over the whole before staging.
- The ask it states: Doctrine section 0g
- Today: in part. `doctrine/plans.md:878` holds the rule's words and `plans/native/page.md:57` states that a checker opens the real output before a push. The ledger names `doctrine/apps.md:330` for section 6, which was not reopened for this entry. No code refuses the offer.
- Missing today: the refusal of an offer to drop verification
- Since 12 November: none found

### R-4-15. A reply never carries bold lead-ins on four paragraphs or three bold headers

- Did: The guard refused a bolded lead-in on four consecutive paragraphs and a reply sectioned under three or more bold headers, and told the session to rewrite as prose, keeping the finding and what it costs and cutting the shape. The other slot habits of the page (the closing reflection, the three-item list for one finding, self-deprecation, the status recap when nothing moved) were left to the session because no pattern tells them from honest twins.
- Spoke or acted: at a stop
- Hook and function: `stop-guard.mjs`
- Told item: T-stop-guard-13
- Rules: doctrine-plans-md-0901#2, doctrine-plans-md-0901#7
- Why it was built: lesson 384, Replies were written against the guards instead of the rules, recorded 2 October 2026: the stop hook refused a reply that opened four paragraphs in a row with a bolded lead-in, a slot Doctrine section 2 lists by name, and each rule was in the doctrine before the reply was written; the session found it out from the refusal. The lesson's reading is that the refusal is a defect of the reply and the first line of defence is writing the reply to the rules. The old page adds that the slots section was written the evening a session used every one of them with the section loaded in its context.
- The ask it states: Doctrine section 2, the slots
- Today: in part, as text. `doctrine/plans.md:905` and `:918` hold the old lines. `stop-guard.mjs` tests no bold. No live page asks for prose over bold lead-ins other than the docs checks.
- Missing today: the refusal of the two shapes
- Since 12 November: none found

### R-4-16. A host list goes one host per line in one fenced block

- Did: The guard refused a reply where a line outside a fenced block held three or more hostnames or a line inside one held two or more (a hostname being labels joined by dots whose last label was on a short list that keeps a file name from matching), and said a host list goes one host per line in one fenced block.
- Spoke or acted: at a stop
- Hook and function: `stop-guard.mjs`
- Told item: none
- Rules: doctrine-plans-md-0901#19
- Why it was built: no lesson cited; the old page names Q-HUB-293, found in a third block of 7 November 2026 at 09:08 California: a list of ten hosts for the environment's allow-list went out as one sentence and was retyped one per line.
- The ask it states: Doctrine section 2, the rule that anything meant to be pasted is one fenced code block
- Today: in part, as text. `doctrine/plans.md:962` holds the rule and `plans/native/page.md:157` the never-rule "Anything meant to be pasted is one fenced block." `stop-guard.mjs` tests no hostname.
- Missing today: the mechanical refusal and its list of endings
- Since 12 November: Q-HUB-293 (built in a later plan, before the rebuild)

### R-4-17. An open choice is the first thing in a reply until it is answered

- Did: The guard refused a reply whose numbered options carried the recommended marker anywhere but the opening of the reply (at most two lines above its first item, a stop declaration and one lead-in), and a marked option in a later list. It found a choice only by that marker, so a choice written as prose passed.
- Spoke or acted: at a stop
- Hook and function: `stop-guard.mjs`
- Told item: T-stop-guard-15
- Rules: CLAUDE-md-0751#7, CLAUDE-md-0751#8
- Why it was built: lesson 384 (R-4-15), recorded 2 October 2026: a reply put its numbered options, one marked recommended, beneath a long report and the choice was missed; Doctrine section 2 already said a report ends in decisions, and nothing said where in a reply an open choice stands or checked it.
- The ask it states: Doctrine section 2
- Today: in part, as text and a rule. `plans/native/page.md:32` holds the rule that a choice is brought with the recommended option first. The old text stands at `doctrine/hub.md:779` and `:782`. That the choice is the first thing in the reply is not told, and `stop-guard.mjs` holds no test of options.
- Missing today: the placement of an open choice and the refusal of a marked option anywhere else
- Since 12 November: Q-HUB-426 (a choice named a route that had not been tried; the fix asks the stop guard or the reply guard to refuse it); lesson 465 is cited by the old page for a choice served fifteen times; none found that asks for the placement back

### R-4-18. A turn that ends with steps of an approved plan left, and no agent running, is refused

- Did: With an approved plan in force, the guard refused a stop when a step of its Steps had no agent hand back, no agent the session launched was running, and the reply neither opened with a choice for the owner nor declared the stop in its first line with what was open. The main thread then sent the next step or the same step again. A waiting owner message, a standing stop, a standing latch and a standing correction in a plan with no review step let the stop through. With an Order the pointer replaced the count: a stop was refused while the pointer was not none, and the dispatch gate refused any step but the pointer's and a Standing step.
- Spoke or acted: at a stop, under an approved plan
- Hook and function: `stop-guard.mjs`, reading the pointer of `report.mjs` and the approved plan
- Told item: T-stop-guard-17
- Rules: CLAUDE-md-0451#30, CLAUDE-md-0451#31, CLAUDE-md-0451#32, CLAUDE-md-0451#35
- Why it was built: lesson 381 (R-4-5), amended 4 October 2026: a turn that ended with steps of an approved plan left and nothing running handed back work the plan had already given, and on that date nothing refused it. An agent that ended at a refusal or an interruption returned nothing, so its step still counted as left and the main thread sent it again; a waiting message, a correction and a latch let the stop through because each leaves the session no other move.
- The ask it states: Doctrine section 0e rule 2
- Today: in part, as text. `doctrine/hub.md:526` holds "REFUSED.** With an approved plan in force, `stop-guard.mjs` refuses a stop" and `:542` the pointer's line. `plans/native/skills/piece-of-work/SKILL.md:9` ("After approval the work runs to its end without further asking.") says it in words, and the run script carries the steps. The stop guard has no plan reader and no pointer.
- Missing today: the refusal of a turn that ends with steps left, the pointer's `next: step N`, and the exceptions that let the stop through
- Since 12 November: Q-HUB-478 (the guard called the pointer with no set of running steps; filed 10 November); PROGRAM.md line 120 (step 55 made EJECT a hand-back word and let the stop guard accept the declaration) and line 140 (one phase predicate for the dispatcher and the stop guard); none found that asks for the refusal back after the run script

### R-4-19. A turn that ends with Found lines not written into the queue is refused

- Did: With the pointer at none, the guard refused a stop while a Found line sorted as queued in the manager notes alone had no key, because such a line is lost when the session ends. It told the session to send an agent to write each into the queue under a new key and write the key into the Found line.
- Spoke or acted: at a stop, with the pointer at none
- Hook and function: `stop-guard.mjs` with `foundQueue` of `hook-dispatch.mjs`
- Told item: T-stop-guard-18
- Rules: none
- Why it was built: no lesson cited and no rule of the ledger describes it; the old page of Doctrine section 0e names `foundQueue` in `hook-dispatch.mjs`, "read by `plan-guard.mjs` and `stop-guard.mjs`", for the finding queue of one file for each finding.
- The ask it states: the section on one file for each finding, and several sessions on one hub, as the old page names it
- Today: gone. A search of the live files finds no queue check at a stop. `stop-guard.mjs:9` to `:13` lists the four faults.
- Missing today: the refusal of a stop with an unrecorded Found line
- Since 12 November: Q-HUB-334 (the close's report named filed findings as a range, which the guard's demand for a key beside each line could not take; filed 8 November); Q-HUB-541 (sixty Found lines were edited one by one at the close of an app's plan on 11 November, and the design of the native setup retires the queue as a queue of work)

### R-4-20. A refused reply that comes back unchanged, and a reply with several faults

- Did: Where a follow-up sent the refused reply again, the guard refused it with the words that said so. Past the harness's cap of consecutive continuations it passed the stop with "STOP PASSED — the transcript shows N stop refusals since the last tool call, and the harness's cap is M". A reply with several faults was refused once with every fault listed together, so one follow-up could correct all of them.
- Spoke or acted: at a stop, on a follow-up to a refusal
- Hook and function: `stop-guard.mjs`
- Told item: T-stop-guard-20, T-stop-guard-21
- Rules: none
- Why it was built: lesson 381 (R-4-5), amendment of 5 November 2026: the harness continues a turn after a Stop hook refuses it and, after a documented eight continuations in a row, overrides the next refusal and ends the turn in silence, which is the shape the guard exists to refuse; a plant mode refused nine stops in a row to measure the cap in this container (P-20). The guard added no repeat refusal after seven since the last tool call and refused at most twice in one chain. Q-HUB-338, filed 8 November 2026, records the cost of one fault per turn: a reply with a missing compaction line, a missing tier line and three bold headers cost three follow-ups.
- The ask it states: the plan of 4 and 5 November 2026 (P-19, P-20), as lesson 381 names them
- Today: back. `stop-guard.mjs:16` to `:18` and `:114` to `:116` hold "Every fault of one reply is listed in one refusal" and "after two refusals in one chain of stops ... it passes with one line saying so", with a line opening "STOP PASSED: this chain of stops has already had". The old lines about the unchanged repeat and the cap's number differ.
- Missing today: the refusal of an unchanged repeat and the cap's number in the passing line
- Since 12 November: Q-HUB-338 (every fault listed in one refusal; the live guard does it); Q-HUB-391; PROGRAM.md line 806 (the cap measured once in this container)

### R-4-21. A latched session may stop, and outside a plan the stop guard's refusals run on prose only under an approved plan

- Did: The stop guard let a latched session stop, so a refusal of another guard never held the session in a turn it could not leave. It ran its refusals on a reply's prose under an approved plan only and kept four always on, while sends of agents and workflows stayed judged in every state and the approved-plan, push, Drive, keep-information and pending-message guards kept running outside a plan.
- Spoke or acted: at a stop, with a latch standing or outside an approved plan
- Hook and function: `stop-guard.mjs` with the dispatcher's phase predicate
- Told item: none
- Rules: doctrine-plans-md-0601#44, doctrine-plans-md-0751#28
- Why it was built: no lesson cited at the rule; the page states that a Stop refusal never latches and that the latch holds the main thread and every agent (Doctrine section 0e rule 14), the rule of a refusal that latches until the next message. Lesson 478, A refusal's words naming an ordinary condition were read as a misread mode and cost two latches and two owner messages, is the lesson that records what a latch cost; the structure of 2 November 2026 is where the old page puts the four always-on refusals.
- The ask it states: Doctrine section 0e rule 14 and the structures of the redesign plan of 2 November 2026
- Today: in part, as text. `doctrine/plans.md:742` holds "`stop-guard.mjs` lets a latched session stop." The live guard acts on the main thread only and exits 0 for an agent (`stop-guard.mjs:92`) and judges the four faults whatever the plan state.
- Missing today: the statement about a latch (no live page describes a latch) and the split of always-on and plan-only refusals
- Since 12 November: Q-HUB-541 (the design retires the latches); lesson 478

### R-4-22. A request to a host that declined and whose reply was not read is refused, and no route is another identity

- Did: The next request to a host whose reply at 400 or above had not been read was refused, with the reply's own words quoted back, until a reading recorded words present in that reply and a route the reply allowed (api, negotiate, tdm, author-copy, open-index, later, owner). A request in another identity toward a host that declined a script was refused outright, whatever the reading said. A host was recorded as declined by the proxy on curl's CONNECT failure with a 403 or the proxy's no-rule line, and the status printed the hosts declined since the last status, one per line in one fenced block.
- Spoke or acted: before a request, a fetch or a Bash call that runs a web client
- Hook and function: `reply-guard.mjs` as a family guard of `hook-dispatch.mjs`, and `report.mjs` for the status line
- Told item: T-reply-guard-01, T-reply-guard-02, T-reply-guard-04
- Rules: CLAUDE-md-0151#39, CLAUDE-md-0301#7, doctrine-plans-md-0451#11, doctrine-plans-md-0451#12, CONFIG-md-0001#58
- Why it was built: lesson 374, A reply that declines says why and how to ask; a session that files it as an obstacle goes around it and never reads it, recorded 1 October 2026: one research pass met five declining replies and read none as instructions. pixinsight.com answered 406 and a checking agent retried in a browser's identity and based a verdict on that read; sciencedirect.com's 403 carried a tdm-reservation header and a tdm-policy link, the publisher's own route for machine reading, and neither was followed; three other pages were recorded as a status and one of them said the refusal was temporary. The guard was built with six rounds of scope checks and replayed over 11,087 tool calls of the session that built it. Q-HUB-294 added the proxy's declined host to the ledger.
- The ask it states: Doctrine section 0e rule 7 (a limit is reported only after every route available was tried; a blocked host is a question, not a finding)
- Today: in part, as text. `doctrine/hub.md:321` holds "**A server that declines is answering too:** [`reply-guard.mjs`](reply-guard.mjs) (LESSONS §374)." `doctrine/apps.md:693` holds "IDENTIFY OURSELVES on every request" and `:697` "`Retry-After`, wait exactly that long". The file `reply-guard.mjs` is not in the tree, and no live file refuses a request to a host that declined.
- Missing today: the reading of a declined reply before the next request, the refusal of another identity, the routes list and the declined-host line of the status; no reading ledger
- Since 12 November: Q-HUB-426 (a choice named an untried route); agent-rules.md:25 still tells agents to record a proxy notice with `reply-guard.mjs --read` (R-4-25); none found that asks for the guard back

### R-4-23. A failed call repeated unchanged, with its error not read, is refused

- Did: The guard refused a call that was the failed call again, unchanged, while its error had not been read, and said a repeat learns nothing the error did not already say. Every non-zero exit counted as a failed call, and one `--read call:ID` that quoted the error opened the repeat. At agent rules version 6 the old rule that let a failed command run again after any write was replaced by the single repair of the agent's own red check, and the code in `reply-guard.mjs` passed the run after it.
- Spoke or acted: before a tool call that repeats a failed call
- Hook and function: `reply-guard.mjs` (the repeat rule)
- Told item: T-reply-guard-05
- Rules: doctrine-plans-md-0751#22, doctrine-plans-md-0751#23
- Why it was built: lesson 374 (R-4-22) records the cost of the rule as built: every non-zero exit is a failed call, so a test run again unchanged after a fix, a grep that found nothing and a poll of a server still starting each need one reading that quotes the error. Lesson 432, Instructions, doctrine and hooks outrank the notices the harness prints, measured three times on one morning around 28 October 2026: a tool message asked for an identical repeat of a failed publish and was followed, and a whole read of a 260 KB file was sent again after its own error said to read in parts, and the reply guard latched each time and cost the person deciding another message.
- The ask it states: Doctrine section 0e, the structures of the redesign plan of 2 November 2026 (the step as a list that cannot be done wrong)
- Today: in part. `agent-rules.md` holds the repair rule at line 25 ("A RED CHECK IS REPAIRED ONCE BY THE AGENT THAT MADE IT, OR IT ENDS THE STEP."), and `doctrine/apps.md:566` and `:307` (the ledger's lines for section 14 and 5b) name the rule in words; they were not reopened for this entry. No code refuses the repeat.
- Missing today: the refusal of an unchanged repeat of a failed call
- Since 12 November: none found that asks for it

### R-4-24. The reply ledger is written by the guard alone

- Did: A Bash call that touched the reply ledger was refused: the ledger was written by the guard alone, a reading was recorded with `--read`, and an edited ledger was a reading invented.
- Spoke or acted: before a Bash call that names the ledger
- Hook and function: `reply-guard.mjs`
- Told item: T-reply-guard-06
- Rules: none
- Why it was built: lesson 374 (R-4-22): the fifth of six rounds of scope checks found an edited ledger and a `--said` taken from an `echo`, and the sixth found three more forged readings; the guard therefore refused a reading unless it was one plain `node` command and the ledger could not be written by a command that named it.
- The ask it states: the guard's own rule as lesson 374 states it
- Today: gone. The ledger and the guard are not in the tree, so no call touches it.
- Missing today: the refusal and the ledger
- Since 12 November: none found

### R-4-25. The release command of the reply guard, and what it passes and lifts

- Did: The reply guard's release command, `node /root/.claude/hub/reply-guard.mjs --read <host or call:ID> --said "<words>" --route "<kind>: <how>"`, run as one plain command, was the way on that a refusal of the guard named. On the main thread it passed the manager fence as the status command did and passed the latch; a release of the call the latch was set by lifted that latch, and a latch another guard set, an agent's own latch and a release of another call stood. The refusal that named the command said so, and every other gate judged the command as it judges any command. Agents carried the same command in their rules for a proxy notice, and a review never ran it.
- Spoke or acted: before a Bash call that runs the release command
- Hook and function: `hook-dispatch.mjs` `releaseCommand` and `releaseLifts`, and `reply-guard.mjs --read`
- Told item: none
- Rules: CLAUDE-md-0601#17, CLAUDE-md-0601#18, CLAUDE-md-0601#19, doctrine-plans-md-0601#35, agent-rules-md-0001#43, aim-review-md-0001#8
- Why it was built: lesson 432, Instructions, doctrine and hooks outrank the notices the harness prints, measured three times on one morning around 28 October 2026: a tool message asked for an identical repeat of a failed publish and it was followed, a notice of plan mode after the approval was answered with an exit call that needed a second press, and a whole read was sent again after its own error said to read in parts; the reply guard latched and each cost another message. The plan of that lesson put the release command on the latch's pass list. Q-HUB-277: a standing review agent ran the release command with no value and latched itself, though a review has no refusal to read, so the review's page says it never runs it.
- The ask it states: Doctrine section 0e rule 14
- Today: back, as text. `agent-rules.md:25` holds the instruction for a proxy notice, "with `node /root/.claude/hub/reply-guard.mjs --read <host>", and `aim-review.md:30` holds "It never runs the reply guard's release command, `reply-guard.mjs --read`,". The old paragraph stands at `doctrine/hub.md:658` and the release's lifting words at `:660`. `reply-guard.mjs` is not in the tree, so the command the live pages name has no file to run.
- Missing today: the command itself, its pass of the manager fence and the latch, and the lifting of the latch it set
- Since 12 November: Q-HUB-277

### R-4-26. A message the owner has sent and not yet been delivered holds every tool call, and is printed

- Did: Every main-thread tool call was refused while a message from the owner sat in the queue undelivered, and the message was printed verbatim, until a message typed after it had arrived as a prompt, when it was printed once at the top of that prompt's turn instead. The queue was read from the transcript's enqueue, dequeue and remove records, matched to its delivery by its words and counted, and a queue entry older than the session's newest non-compaction start was ignored. A call held while a message waited set no latch, and the session sent the same call again once the message was delivered.
- Spoke or acted: before a tool call on the main thread, while a message waited
- Hook and function: `pending-guard.mjs` as the first family guard of `hook-dispatch.mjs`
- Told item: T-pending-guard-01
- Rules: CLAUDE-md-0301#33, CLAUDE-md-0301#34, CONFIG-md-0001#53, doctrine-plans-md-0151#49, doctrine-plans-md-0301#5, doctrine-plans-md-0601#2
- Why it was built: lesson 376, What was read stays written, and a message already sent is answered before the next tool call, recorded 1 October 2026: the transcript records each message the moment it is sent, but it reaches the session later, and the longest waits are during long runs of tool calls, exactly when an instruction that changes the work is most expensive to miss. On 4 October 2026 a message the queue lost, timed 08:32 California, held every call through three turns while messages typed after it had already arrived as prompts, and the hold cleared only when the same words were sent again; the guard then counted a message as given once a later one had arrived. The pending guard and the plan guard also deadlocked a plan's approval once, because a rejected exit call was recorded as a failed call.
- The ask it states: Doctrine section 0e rule 3
- Today: in part, in code lifted from the guard. `hook-dispatch.mjs:458` to `:466` holds the count of the queue ("lifted from the retired pending guard's count of the queue") and `hook-dispatch.mjs:351` the refusal line "MESSAGE WAITING: ... in the queue and not yet delivered to the session"; `plans/native/running.md:45` says the hold prints the waiting message and what lifts it. `doctrine/hub.md:401` holds the old text and `doctrine/plans.md:308` to `:312` the lost-message rule. `pending-guard.mjs` is not in the tree.
- Missing today: the release of the hold once a later message has arrived as a prompt, and the print once at the top of that prompt's turn; the dispatcher's lines read were not compared case by case
- Since 12 November: PROGRAM.md lines 1230 and 1232 (the pending-message guard was searched for and not found on 13 November and read on 14 November: the page and the dispatcher's word hold are back, `pending-guard.mjs` and its test of a queued message are not); Q-HUB-491 (the line printed at each prompt read an agent's hand-back as a stop); Q-HUB-584

### R-4-27. A subagent stops when a message that opens with the word STOP is pending

- Did: When the pending message opened with STOP, the guard refused the subagents' calls as well as the main thread's, telling the subagent to run nothing more and return what it had, saying it was stopped.
- Spoke or acted: before a tool call of a subagent, while a STOP message waited
- Hook and function: `pending-guard.mjs`
- Told item: T-pending-guard-02
- Rules: none
- Why it was built: lesson 376 (R-4-26) records that a pending message opening with STOP refuses subagents' calls as well, and the guard's enforcement line states it. The lesson cites no separate incident for the subagent half.
- The ask it states: Doctrine section 0e rule 3 and the word stop of the 2 November 2026 requirements
- Today: in part, in code. `hook-dispatch.mjs:334` holds "const STOP_TEXT =`STOP: the newest typed message is the word stop by itself, or has it as a whole sentence, and does not end with a go-word, so every call is held, the main thread's and every agent's.", and `hook-dispatch.mjs:353` the same for a waiting message. The words to the subagent ("return what you have now, saying it was stopped") are not told.
- Missing today: the instruction to a subagent to return what it has and say it was stopped
- Since 12 November: Q-HUB-491; Q-HUB-584 (the hold does not take the word stop as a stop where a negative stands directly before it)

### R-4-28. Held work is sent again only in a turn that follows a go-word, and the printed line says what passes

- Did: At the next prompt the dispatcher printed "HELD WORK: N calls were refused while a message from the owner waited" and said the work is held, not dropped. The calls were sent again in the turn that followed a go-word. A task notification, a scheduled message and an agent's hand-back were not messages from the owner, so they counted neither as a go-word nor as a correction. The line printed at each message said what passes in the form that fits it: after a go-word held work may go, under a correction the list, and under the word stop with no go-word at its end only what the stop refusal lists.
- Spoke or acted: at the next prompt, and at each message
- Hook and function: `hook-dispatch.mjs` and `pending-guard.mjs`
- Told item: T-pending-guard-03
- Rules: doctrine-plans-md-0151#45, doctrine-plans-md-0151#46, doctrine-plans-md-0301#1, doctrine-plans-md-0301#2, doctrine-plans-md-0301#3
- Why it was built: lesson 376 (R-4-26), recorded 1 October 2026, for the held-and-resent shape: the message that waited behind tool calls had to be answered before the next call. The old page of Doctrine section 0e rule 3 adds that the correction check had nothing behind it and was broken four times on 4 October 2026, and that nine corrections in a row that day were worked through on the session's own reading of what was meant; the check used to hold reads too, and on 6 October 2026 a question one file answered cost a refusal, a doctrine re-read and a go-word.
- The ask it states: Doctrine section 0e rule 3
- Today: in part, as text and code. `doctrine/plans.md:300` holds "The line printed at each message says what passes in the form that fits it:" and `:304` "Held work (LESSONS §376) is sent again only in a turn that follows a go-word." `plans/native/running.md:45` says "a later typed message that ends with a go-word, or an approval at the button, lifts the hold once it is delivered." The held-work count and its "HELD WORK" print were not found by a search of the live `.mjs` files.
- Missing today: the count of held calls and the print that lists them at the next prompt
- Since 12 November: Q-HUB-491 (the printed line read an agent's hand-back that named the stop guard's file as a stop; filed in the plan of 10 November)

### R-4-29. A message the harness never delivered is printed once, word for word, at the top of the turn of the prompt that overtook it

- Did: At the next prompt, a message from the owner that the session was never given was printed word for word, once, at the top of that prompt's turn, with the instruction to answer every point in each before anything else and, if one said something was done wrong, to answer it and run nothing else that turn. After a compaction the newest ten of the messages since the previous one were printed verbatim before anything else, and all of them were filed for the main thread to read whole.
- Spoke or acted: at the next prompt, and at a start after a compaction
- Hook and function: `pending-guard.mjs --skipped`, and `compact-recall.mjs`
- Told item: T-pending-guard-04
- Rules: CLAUDE-md-0301#35, doctrine-plans-md-0151#48, doctrine-plans-md-0301#4
- Why it was built: lesson 376 (R-4-26): the queue takes by priority, so a message could be passed over, and `hook-dispatch.mjs` therefore printed each message so passed over once at the top of the next prompt's turn, where it was answered instead of dropped. A compaction keeps a paraphrase, so the transcript's messages are printed first; lesson 416 (R-4-3) records that the print was bounded to ten on 5 October 2026 by lesson 385 and that the whole stretch was then filed.
- The ask it states: Doctrine section 0e rule 3
- Today: in part. The filing of every typed message whole stands in code (`hook-dispatch.mjs:732` to `:804`, `recallFile`, `fileTypedMessages`), and `CLAUDE.md:26` says so. `doctrine/hub.md:406` and `doctrine/plans.md:306` hold the old text. A search of the live `.mjs` files for the words of the print ("never given") finds nothing, and no code prints a passed-over message at the top of a turn.
- Missing today: the once-only print at the top of the prompt that overtook a message, and the instruction to answer it first
- Since 12 November: lesson 486 and `plans/native/page.md:16` (the record is carried whole, and a session works from the typed messages)

### R-4-30. Every point in a message from the owner is replied to

- Did: A session replied to every point in a message from the owner. A message saying something was done wrong was a full stop: it was answered and nothing else ran in that turn. The correction check of the dispatcher held every new start on the main thread while the newest message was a correction (a message that did not end with a go-word of a declared list), and let reads of the record pass.
- Spoke or acted: at each message and before each tool call
- Hook and function: the correction check in `hook-dispatch.mjs`, with `pending-guard.mjs`
- Told item: none
- Rules: doctrine-plans-md-0151#33
- Why it was built: no lesson number at the rule; the old page says the rule had nothing behind it and was broken four times on 4 October 2026, and that on the same day nine corrections in a row were worked through on the session's own reading of what was meant. The list of go-words (go, ok, continue, approved, yes) is declared and the owner's to extend, and a first version took a go-word only as the whole message.
- The ask it states: Doctrine section 0e rule 3
- Today: in part. `doctrine/plans.md:263` holds the rule's words ("3. **Reply to every point in a message from the owner.**"). `plans/native/running.md:44` to `:49` hold the word-stop and the message holds of the dispatcher, and `CLAUDE.md:23` says the dispatcher holds the main thread "under the owner's word (the word stop, or a message with no go-word, delivered or still waiting)". The held list of calls that pass under a correction is not found in the live files.
- Missing today: the correction check's list of what passes and the reading of the owner's newest message from the transcript between tool calls; the live hold was not compared line by line
- Since 12 November: Q-HUB-491; Q-HUB-584
