# What the dispatcher did before an agent or a step was sent, and on the main thread's own calls

Entries gathered on 30 November 2026 from the ledger of 14 November, the old pages in the folder named archive, the lessons each entry cites and the live tree. They judge nothing. The ledger's verdicts are of 14 November and the dispatcher has been built again since, so each Today line is read from the live tree. The live dispatcher, `hook-dispatch.mjs`, is 1469 lines and runs ten holds in a fixed order (`:1343` to `:1354`); the old one was 3614 lines with 31 refusal sites. The old pages are in the folder named archive: the instruction file as `archive/CLAUDE-2026-11-12.md`, the plans page as `archive/doctrine-plans.md`, the review file and the agent rules as `archive/aim-review.md` and `archive/agent-rules.md`. The old code of 11 November is not in this checkout, so each hook and function is named as the old pages name it.

### R-2-1. An agent's prompt is the plan's path and a step number, and nothing else

- Did: The dispatch gate refused an agent, or a message to one, whose prompt was anything but the approved plan's path and the number of a step in its Steps, so that everything an agent was told stood in the plan the owner read. A prompt that was the path of the steps file and a step number was accepted in the plan's place, and refused when the file was missing or was not exactly what the plan in force gives, so an agent was never sent a copy that had drifted.
- Spoke or acted: before an agent or a message to an agent was sent, on the main thread
- Hook and function: `hook-dispatch.mjs` `dispatchGate`, with `sentStep` and `stepsFileProblem` for the steps file; `approved-plan-guard.mjs` `writeStepsFile` and `report.mjs` `stepsFileText` wrote the file
- Told item: T-hook-dispatch-24
- Rules: doctrine-plans-md-0451#37, doctrine-plans-md-0451#32, CLAUDE-md-0601#24
- Why it was built: lesson 409, An agent read the whole plan to learn one step: recorded 19 October 2026, an agent sent a plan path and a step number read the whole plan, hundreds of lines of goals, findings, branches and files its step did not use, and the cost was paid at every send of every step. The fix wrote `<plan>.steps.md` beside the plan at approval and at each amendment, holding only the Rules, Steps and Commands sections, and let the gate accept it as the prompt; the lesson says the saving was available and not enforced, since the plan fence still let an agent read the plan. The prompt-only rule itself is rule 13 of the plans page, marked as added on 2 October 2026, and gives its own reason: everything an agent is told is in the plan the owner read. No lesson is cited for that part.
- The ask it states: Doctrine section 0e rule 13 (the main session is a manager; an agent's prompt is only the approved plan's path and a step number)
- Today: in part. `plans/native/skills/piece-of-work/SKILL.md:10`: "A worker is told the page and its step, nothing more." The live dispatcher reads a prompt of that shape only to let the top tier send it: `hook-dispatch.mjs:1277`, "const m = /^(\S+) step \d+$/.exec(String(p.tool_input?.prompt ?? '').trim());" in `isRunSend`, and `:1214` to `:1219`, `isWalkSend`, for "the path of a file directly under ~/.claude/plans/, a space and the word walk". No code refuses an agent send of any other prompt from a lesser tier, and the steps file is not written by any file of the tree (a search for `.steps.md` in the code and in `plans/native/` found none).
- Missing today: the refusal of an agent or a message whose prompt is not a path and a step number, on any tier; the steps file and its check against the plan
- Since 12 November: none found that names this gate by its function; the worker's role at `plans/native/roles/worker.md:11` tells the worker to read the agent rules by their path

### R-2-2. A custom agent type is refused

- Did: The dispatch gate refused an agent of a custom type and told the session which built-in types it could send, because a custom type carries instructions of its own that the owner has not read.
- Spoke or acted: before an agent was sent, on the main thread
- Hook and function: `hook-dispatch.mjs` `dispatchGate`
- Told item: T-hook-dispatch-25
- Rules: doctrine-plans-md-0451#39
- Why it was built: no lesson cited; the old page gives the reason in the same sentence as the rule: "because a custom type carries instructions of its own", in rule 13 added on 2 October 2026.
- The ask it states: Doctrine section 0e rule 13
- Today: gone, and the live design runs the other way. The worker and the checker are custom agent types that the dispatcher writes at the user level: `hook-dispatch.mjs:117`, "The folder the harness lists custom agents from for every project: the user-level agents folder." and `:129`, `installRoles`. What is refused instead is a send that names a model above the sonnet tier: `hook-dispatch.mjs:1120` to `:1125`, "SEND NAMES A HIGHER TIER: the send names the model ... which is above the sonnet tier. The roles carry their tier, so the send goes again with no model named." and `plans/native/running.md:57`.
- Missing today: the refusal of a custom type and the list of types to send instead
- Since 12 November: none found

### R-2-3. No agent is sent while no approved plan is in force, and a plan edited after approval grants nothing

- Did: With no approved plan in force the dispatch gate refused every send and told the session to enter plan mode, write the plan and put it to the button, or to answer from the files. A plan counted only while its hash matched the one recorded at approval, so a plan edited after approval granted nothing. The refusal was made to print the same lines as the status, because after approval at the button in the app the gate once refused with only the words "no approved plan is in force" and the session could not see why.
- Spoke or acted: before an agent was sent, on the main thread
- Hook and function: `hook-dispatch.mjs` `dispatchGate`; the approval marker was written by `approved-plan-guard.mjs`
- Told item: T-hook-dispatch-26
- Rules: doctrine-plans-md-0451#40
- Why it was built: finding Q-HUB-123 (of 1 November 2026): the dispatch gate's refusal with no approved plan in force latched the main thread and cost a message at 09:17 and another at 20:09 California time on 1 November; the plan of 3 November put it right in its step 58 by making that refusal set no latch. The hash rule has no lesson cited; lesson 433, An edit to an approved plan's Rules after the button voids nothing today (measured 28 October 2026), is the nearest: the main thread rewrote a rule of an approved plan so that a step could be sent a third time, and nothing refused it because the Rules section lay outside what the approval hashed.
- The ask it states: Doctrine section 0e rule 13 and rule 14 (the list of refusals that set no latch names this one, answered by entering plan mode)
- Today: in part. `plans/native/skills/piece-of-work/SKILL.md:8` to `:9`: "Scope the work on one page with five parts ..." and "Put the page to the owner for approval once." and `plans/native/page.md:33`, "A plan is changed only for a reason, the change is called a change, and it is written in full and approved before any work is done under it." In code the hash rule has a live form for the top tier only: `hook-dispatch.mjs:1243` to `:1249`, `approvedAsItStands`, passes a send or a launch only where the page "stands as it was approved" (`ok.text.trim() === now.trim()`). Nothing refuses a send from a lesser tier for want of a plan.
- Missing today: the refusal of a send with no plan in force, on a lesser tier; the line that said to enter plan mode
- Since 12 November: none found that names the refusal

### R-2-4. A workflow is refused, and the plan's own script is accepted only behind a constant

- Did: The dispatch gate refused every Workflow call, so that no script of the session's carried instructions the owner had not read. Lesson 403 added a narrow acceptance, kept off by the constant `WORKFLOW_SCRIPTS_ACCEPTED`: a Workflow whose inline script was byte for byte the plan's `## Script` section, with the hash the approval marker held, starting only agents told a literal plan path and a step that serves a goal. It stayed off until a probe showed that the plan fence holds an agent a workflow runs.
- Spoke or acted: before a Workflow call, on the main thread
- Hook and function: `hook-dispatch.mjs` `dispatchGate`, `WORKFLOW_SCRIPTS_ACCEPTED`, `scriptProblem`
- Told item: T-hook-dispatch-27
- Rules: CLAUDE-md-0301#55, CLAUDE-md-0451#2, CLAUDE-md-0451#3
- Why it was built: lesson 403, A plan's own script may run its steps with no turn of the manager between them, but only the script the owner read, byte for byte, and only behind a constant that stays off: recorded 18 October 2026, every step went through the manager's turn (a send, a status, a review, the next send), each turn cost credit and time, and the harness's Workflow tool could run agents in order with none between them; it had been refused outright because a script carries instructions the owner has not read. The lesson built the acceptance and left it off, since nothing yet showed the plan fence held an agent a workflow starts, and it says none of it had run against a real Workflow call. Lesson 400 is cited on the same line for the reads gate (see R-2-15).
- The ask it states: Doctrine section 0e rule 13
- Today: gone, and the live design is the reverse of the refusal. The hub's run script is launched with the Workflow tool: `hook-dispatch.mjs:1103` to `:1104`, "the walk of a page (`isWalkSend`) and for the hub's run script launched for an approved page, or a step of that page once the script has been launched (`isRunSend`)", `:1275`, "if (tool === 'Workflow') { const page = launched(p.tool_input); return !!page && !!approvedAsItStands(p, page); }", and `plans/native/running.md:54` and `:55`. `plans/native/skills/piece-of-work/SKILL.md:31`: "After the button the run is a script the harness runs". The text of the old rule stands in `doctrine/hub.md:455` and `:458`.
- Missing today: the check that the script is the plan's own section, hashed at approval; the check that every agent the script starts is told a literal path and a step that serves a goal; the probe that the constant waited on. The live pass checks the script's path or its whole text against the installed file and that the page stands as approved.
- Since 12 November: none found

### R-2-5. The main session is a manager and does no work itself

- Did: On the main thread the manager fence refused every tool except a short list. The main session planned, sent agents, checked each result against the approved plan and the owner's messages and reported, and implementation, tests, commits, pushes and workflow dispatches were done by agents. A call on the main thread was one that carried no agent id.
- Spoke or acted: before every tool call of the main thread
- Hook and function: `hook-dispatch.mjs` the manager fence (`managerFence`)
- Told item: T-hook-dispatch-28
- Rules: CLAUDE-md-0301#49, doctrine-plans-md-0451#24, doctrine-plans-md-0451#27, doctrine-plans-md-0451#28
- Why it was built: no lesson cited for the fence itself; rule 13 of the plans page is marked as added on 2 October 2026 and says the main session does no work itself and that a result that does not match the plan goes back. The paragraph of the instruction file that carries it ends with the lessons 400 and 403, which are for its reads and its workflow parts (R-2-7 and R-2-4).
- The ask it states: Doctrine section 0e rule 13, the instruction file's line "THE MAIN SESSION IS A MANAGER, AND DOES NO WORK ITSELF"
- Today: back, in part, and set in code. `hook-dispatch.mjs:34` to `:36`: "3. the manager does no work: on the main thread, a write of a file that is neither directly under ~/.claude/plans/ nor in the session scratchpad, a git command that changes a repository, and a Bash line that writes a file outside the scratchpad by a redirect, sed -i or tee, are refused. An agent is not held by it." The code is `holdManager`, `:692` to `:709`, and its refusal opens "MANAGER DOES NO WORK" (`:344` to `:346`). `plans/native/running.md:52`: "The manager does no work. The main thread cannot edit a repository file, stage, commit or push. A worker does the step." and `plans/native/skills/piece-of-work/SKILL.md:6`. The text of the old rule stands in `doctrine/hub.md:437` and `doctrine/plans.md:502`.
- Missing today: the refusal of every tool outside the list; the old fence refused a tool by its kind and the live hold refuses a write, a changing git command and a redirect. The check of each result against the plan and the owner's messages is not made by code.
- Since 12 November: P-126 (Q-HUB-73), which names the manager fence's history read; none found that names the fence's refusal of tools by kind

### R-2-6. What else the manager fence let the main thread do

- Did: Besides reads, the fence passed a short list of calls on the main thread. `SendUserFile` of files in the session scratchpad and of no other path, so that a choice between pictures carried its pictures in the same message as the question. `Artifact` publishing the status page and nothing else, or reading, listing or opening a page, and never its quickstart action. The status command. A write to a plan file directly under `~/.claude/plans/`, to the status page's source, or to the manager's notes for it, `status/manager.txt` in the session scratchpad, which `report.mjs` rendered on the page as plain text with one item to a line. `EnterPlanMode` and `ExitPlanMode`, so that a plan could be amended after it landed. The wait between statuses, `node ~/.claude/hub/report.mjs --wait` exactly.
- Spoke or acted: before every tool call of the main thread
- Hook and function: `hook-dispatch.mjs` the manager fence, with `isManagerNotes` for the manager's notes file
- Told item: none
- Rules: CLAUDE-md-0301#53, doctrine-plans-md-0451#31, doctrine-plans-md-0451#33, doctrine-plans-md-0451#34, doctrine-plans-md-0451#35, doctrine-plans-md-0451#36, CLAUDE-md-0451#45, doctrine-plans-md-0151#1
- Why it was built: no lesson cited for the list; the old page gives each reason beside its item: `SendUserFile` so a choice between pictures carries its pictures (Doctrine section 2), `ExitPlanMode` and `EnterPlanMode` so a plan can be amended after it lands, and the manager's notes as the one place the manager writes what no agent's report holds. Lesson 420, A main-thread call outside the record latched the run: recorded 20 October 2026, the fence refused a main-thread call that was not of the record, the reply guard's own remedy included, and the refusal latched the session, so one miss ended the main thread's route until a message arrived; it made the refusal list what passes.
- The ask it states: Doctrine section 0e rule 13 and rule 2 (the status page and the manager's notes)
- Today: gone as a list. The live hold refuses only a write outside plans and the scratchpad, a changing git command and a redirect, so `hook-dispatch.mjs:82` to `:83`, `READS`, and every other tool pass: a send of a file to the owner, an Artifact call and a plan-mode call are not held. `report.mjs` is not in the tree, so no status page or manager notes file is made. The text stands in `doctrine/hub.md:450` and `doctrine/plans.md:151`, `:524` and `:527`.
- Missing today: nothing holds `SendUserFile` to the scratchpad; the manager's notes file and the status page are not made by any file
- Since 12 November: none found

### R-2-7. The main thread reads only the record

- Did: A read on the main thread (Read, Grep, Glob and each file a Bash line names) passed only of the record: the approved plan and every file directly under `~/.claude/plans/`, the session scratchpad, the hub's doctrine and lessons, the review file and the agent rules, each repository's notes and plan pointers and the decision records, the session's own transcript and the tool results the harness saved beside it. A read of an app's source, or of the GitHub connector's file contents or code search, was refused with a reason that said to send an agent, and set no latch. A read that named no file, a tool search or a web read passed.
- Spoke or acted: before each read on the main thread
- Hook and function: `hook-dispatch.mjs` the manager fence, with `plan-guard.mjs` classifying a read
- Told item: T-hook-dispatch-29
- Rules: CLAUDE-md-0301#52, doctrine-plans-md-0451#29, doctrine-plans-md-0451#30
- Why it was built: lesson 400, The manager read the preview of a saved print: recorded 18 October 2026, a status print of about 120 KB reached the main thread as a preview of about 2 KB, the whole text saved in the session's tool-results folder, and that folder, the science file and the decision records of the apps were outside the list, so the manager worked from the preview. The lesson widened the list by those three on three conditions: the list adds no risk, a path outside it stays refused, and the reads made are watched. The refusal of a read of an app's source is rule 13 itself; no lesson is cited for that.
- The ask it states: Doctrine section 0e rule 13
- Today: gone. `hook-dispatch.mjs:695`, "if (p.agent_id || READS.has(tool)) return null;" and `:82` to `:83`, `READS` (Read, Glob, Grep and the other reads), so the live hold refuses no read. The text of the old rule stands in `doctrine/hub.md:443` and `doctrine/plans.md:513`. `plans/native/running.md:63` holds the main thread to reads only until the standing pages are read, which is a different hold.
- Missing today: the refusal of a read of an app's source on the main thread, with the reason to send an agent; the list of the record
- Since 12 November: none found

### R-2-8. The plan's priced sends, and a send past them refused

- Did: A plan that sent agents held a rule line, `Sends priced: N`. The dispatcher printed the count of sends at each prompt and refused any send past N, and raising N needed the button, because the plan went back through plan mode with the causes of the overrun named. The seed template filled the number: the steps of the Order, one review at the first send, and two more sends for each round, so that a failed step could have a review and a second send.
- Spoke or acted: before an agent or a step was sent, and at each prompt for the count
- Hook and function: `hook-dispatch.mjs` `dispatchGate`; `plan-seed.mjs` filled the number; `plan-guard.mjs` `costProblem` asked for a Cost section
- Told item: T-hook-dispatch-30
- Rules: CLAUDE-md-0301#27, doctrine-plans-md-0301#34
- Why it was built: the two old lines cite no lesson. They stand in the paragraph that cites lesson 458, A plan written from a compaction summary passed the plan gate, and no plan priced its run: measured on 1 November 2026, with an earlier plan of 31 October that had a push, a remote read and a pull of the clone in each of eleven steps and nothing asked it to say what it cost. Found by search, lesson 483, A plan's end is not the goal and a run past its price is a defect (recorded 10 November 2026): four waves of 9 November ran 13, 17, 14 and 32 sends against 6, 7, 7 and 20 priced, each overrun written into the notes as an outcome, and the lesson says a price that nothing refuses past is a forecast. Lesson 433 records that on 28 October a rule of an approved plan was rewritten so that a step could be sent a third time, which the plan's own send limit forbade.
- The ask it states: Doctrine section 0e rule 2 (the plan prices its run)
- Today: in part, as text only. `plans/native/page.md:30`: "Say what a long run will cost before it starts." and `:53`: "4. The cost: how many agents, on which tier, and about how long." and `:25`. The Sends priced line stands in the template: `plans/seed-template.md:7`, "Sends priced: {PRICED}. The plan is {ORDERN} steps and one review at its first send ..." and in `doctrine/hub.md:385` and `doctrine/plans.md:401`. Nothing counts sends, prints the count or refuses a send past a number: `plan-seed.mjs` is not in the tree, and the live dispatcher holds no cap.
- Missing today: the count at each prompt; the refusal past N; the plan's return through plan mode with the causes named. The seed's filled number is not made.
- Since 12 November: P-521 (Q-HUB-472), closed unbuilt on the ground that the page of five parts has the cost as its part 4; P-528 (Q-HUB-479, the seed does not fill the number); lesson 483 is of 10 November and is the one that records the gate

### R-2-9. A fresh agent clears the plan's first move and each move after a stop

- Did: A plan with an Order had a Standing step that told its agent to follow the review file. The main thread named the next move, any step of the plan, and sent the review. The review gate then refused the move unless the newest review's hand-back began after the end of every agent for a step in Order, after the plan's last write and, while a correction stood, after the owner's newest message; opened ON-AIM ROUTE-CLEAR; named the step sent as next; and named the step of the newest end. Since step 58 of the redesign plan the gate judged only the plan's first send, the first send after a hand-back opening EJECT, FAILED or REFUSED (or an agent that ended with none), and the first send after a correction. The verdict was read from the reviewer's own transcript and never from a file. A missing, running, stale or unreadable review refused naming the review step, and with a review step in the plan and the session's agents unreadable no step was sent. None of these refusals latched.
- Spoke or acted: before a step was sent
- Hook and function: `hook-dispatch.mjs` `reviewGate`, `reviewDue`; `report.mjs` `reviewState`
- Told item: T-hook-dispatch-31
- Rules: CLAUDE-md-0001#18, CLAUDE-md-0451#39, doctrine-plans-md-0001#33, doctrine-plans-md-0001#35, doctrine-plans-md-0001#36, aim-review-md-0001#5, aim-review-md-0001#40
- Why it was built: lesson 397, Nine paragraphs a gate enforces whole left the doctrine, is the one the instruction file cites for the paragraph (with Doctrine section 0e rules 2, 3 and 13): recorded 13 October 2026, the approval's hash stopped counting the line that maps steps to goals, so a plan that needed one more step no longer voided its approval, and the review-gate and dispatch-gate paragraphs were moved out of the doctrine by one line each. Lesson 424, Two name checks forgot within a session, is cited for the After line: recorded 26 October 2026, a review was stale whenever any step in Order ended, and the lesson let a plan's After line say which steps depend on which, so the end of a sibling step left a review current. Lessons 407 and 417 (19 and 20 October 2026) built the gate that demanded a written judgement before each send; step 58 of the redesign plan removed it, and the page says the wall line and the review answer their reason.
- The ask it states: Doctrine section 0e rule 2, and the owner's core ask that a fresh agent clears a plan's first move and every move after an eject, a failure, a refusal or a correction
- Today: gone as a gate. The text stands: `aim-review.md:24` to `:27`, "It began after everything it judges: after the end of every agent for a step in Order, after the plan's last write, and, while a correction from the owner stands, after that message was typed." and `:141` to `:142`, "ON-AIM ROUTE-CLEAR naming `next M`, with `step N` the step of the newest end in Order: step M may be sent, and no other step.", and `doctrine/plans.md:110` to `:124`, `doctrine/hub.md:36` and `:551` to `:563`. The page's own check before the button is live in code: a checker that changed nothing walks the page, and the button is refused until it passes (`hook-dispatch.mjs:1299` to `:1302`, HOLD 10; `plans/native/running.md:58`). `aim-review.md:7` still names `reviewState` and `reviewGate`, which are not in the tree.
- Missing today: a review before the first send of a run and before the send after an eject, a failure, a refusal or a correction; the freshness test of the verdict (began after every end, every write and the newest message); the reading of the verdict from the reviewer's transcript; the refusal when the agents cannot be read. The live run script stops at the first step that does not end as it should (`plans/native/skills/piece-of-work/SKILL.md:31`), which is a stop and not a review.
- Since 12 November: P-532 (Q-HUB-483, the instruction file and the plans page give two rules for the gate; its read of 14 November says the gate itself is not in the code). Lesson 476, recorded 7 November 2026 before the rebuild, records the review gate refusing two steps sent beside the cleared one.

### R-2-10. The next step is read from a pointer, and a plan with no review step is held to it

- Did: Where the plan had an Order and no review step, the dispatch gate refused any step but the pointer's N and the plan's Standing steps, and the refusal printed N, so the next step was read and never chosen. N was the first step in Order with no hand-back opening DONE. A hand-back opening REFUSED or FAILED left N where it was, and a DONE counted whatever call of the agent had been refused before it. An unreadable session or a plan with no Order had no pointer. Where the plan had a review step, the pointer was not enforced and the review gate decided which step went.
- Spoke or acted: before a step was sent
- Hook and function: `hook-dispatch.mjs` `dispatchGate`; `report.mjs` `pointerState`, `pointerBlock`, `pointerOf`, `agentEnd`
- Told item: none
- Rules: doctrine-plans-md-0451#38
- Why it was built: lesson 436, A hand-back that opened DONE was counted as a refusal because a call was refused before it: measured over three plans, the last on 28 October 2026, an agent finished its step, wrote its report, made one more call that the fence refused, and handed back DONE; the status printed a finished step as ended by a refusal and the pointer stayed at the finished step, so the main thread sorted the step by hand from the report file, which is the judgement the pointer exists to remove. The fix counts an end by the word its hand-back opens with. The pointer itself is rule 2 of the plans page and cites no other lesson.
- The ask it states: Doctrine section 0e rule 2 (the status prints the pointer; the main thread keeps no memory of the plan)
- Today: gone. `report.mjs` is not in the tree, and no live file prints a pointer. The nearest live text: `plans/native/page.md:59` ("After the button the run is a script the harness runs: it sends each step to its worker or its checker and stops at the first step that does not end as it should."), and the run script itself, `plans/native/run-page.js`. The old rule stands in `doctrine/plans.md:75` to `:100` and `:536` to `:545`.
- Missing today: the pointer's print and the refusal of a step out of order; under the run script the order is the script's list of steps and nothing refuses a send by hand
- Since 12 November: none found

### R-2-11. A review that reads OFF-AIM sends no step

- Did: When the current review's first line read OFF-AIM, the plan was aimed at the wrong thing, so the gate refused the step with the plan-mode wording and told the session to rewrite the plan from the review's reasons. The refusal did not latch.
- Spoke or acted: before a step was sent, after a review's hand-back
- Hook and function: `hook-dispatch.mjs` `reviewGate`
- Told item: T-hook-dispatch-32
- Rules: aim-review-md-0001#42
- Why it was built: no lesson cited at the line in `aim-review.md`; the file's own opening gives the cause: a move chosen from memory of the plan drifts, a plan aimed at the wrong thing runs to its end, and a fresh agent that wrote neither the plan nor the work reads the move against the owner's aim first. Lesson 397 is cited for the gate as a whole (R-2-9).
- The ask it states: the review file, "What it hands back"
- Today: gone as a refusal; the verdict word stands as text. `aim-review.md:146`: "OFF-AIM: no step is sent. The plan goes back to plan mode and is rewritten." The nearest live behaviour is the stop of the run: `plans/native/page.md:63`, "A step that meets what its page did not foresee ejects, and the run stops there."
- Missing today: the dispatcher's reading of the first line and the refusal naming the plan-mode route
- Since 12 November: none found

### R-2-12. A review that reads ROUTE-REFUSED sends no step

- Did: When the review's first line read ROUTE-REFUSED, a command or write of the step it read would be refused by a guard, so the gate refused the step, said to amend the plan's Steps or Order from the commands the review named, and said to send the review again. The amendment kept the approval while the Goals, Asked, Files and Commands stood. The refusal did not latch.
- Spoke or acted: before a step was sent, after a review's hand-back
- Hook and function: `hook-dispatch.mjs` `reviewGate`
- Told item: T-hook-dispatch-33
- Rules: aim-review-md-0001#41
- Why it was built: no lesson cited at the line. Lesson 423, a plan named five shipped roadmap items as work to build, extended the review's route check in the same file with a Sequence rule on 24 October 2026: a reviewer refuses a route that puts two steps in sequence when they share no repository and no dependency. The aim-review opening says that a command a guard refuses is otherwise found by the agent that runs it.
- The ask it states: the review file, "What it hands back"
- Today: gone as a refusal; the text stands. `aim-review.md:143` to `:145`, "ROUTE-REFUSED: step M is not sent. The plan's Steps or Order are amended from the commands the verdict names, which keeps the approval while Goals, Asked, Files and Commands stand, and the review is sent again." Before the page goes up each step is read as its worker will meet it (`plans/native/skills/piece-of-work/SKILL.md:19`) and a checker walks the page (`:29`), and the run stops at a step that is refused (`:30`).
- Missing today: the refusal at the send; the reading of a verdict by the dispatcher
- Since 12 November: none found

### R-2-13. No step is sent while the plan pins another version of the agent rules

- Did: A plan that sent agents had a Rules section holding the pointer line `Rules: /root/.claude/hub/agent-rules.md, version N.` or every rule line of the file. While the version the plan pinned was not the file's, the rules gate sent no step and did not latch, so the agents followed the rules the plan was approved with. A change to the agent rules landed only when no plan was in force, as the last step of the plan that made it, so that no plan moved to a new rules version without the button; a send refused for a stale version was answered by a new plan through plan mode that pinned the current version. The instruction file also listed this refusal among the remedies after a refusal.
- Spoke or acted: before a step was sent
- Hook and function: `hook-dispatch.mjs` `rulesGate`, `rulesPinProblem`; `plan-guard.mjs` `rulesProblem` at the button
- Told item: T-hook-dispatch-34
- Rules: CLAUDE-md-0301#64, CLAUDE-md-0451#17, CLAUDE-md-0601#3, agent-rules-md-0001#6, CLAUDE-md-0301#65
- Why it was built: lesson 435, A plan was refused one fault per approval call and each refusal latched: recorded 29 October 2026 from the evening of 28 October, a plan reached the button three times in a few minutes and was refused for its shape each time, each refusal latching the main thread until a message arrived; the lesson also set the rule that a change to the agent rules lands only when no plan is in force, since the Rules line had been part of the approved scope since lesson 433, so an amendment could not carry a new version. Lesson 433 (measured 28 October 2026): a rule of an approved plan was rewritten so a step could be sent a third time, and nothing refused it because the Rules section was outside the hashed scope. Lesson 404, A refused agent could not write its own report (recorded 18 October 2026): the shared rules were one file that a plan points at, and an agent met them only if it chose to read them, so the plan fence made its first call the Read of the rules. The old page also cites lessons 410 and 415 for the rules-first refusal, which belong to the plan fence.
- The ask it states: Doctrine section 0e rule 13 and rule 14 (the list of refusals that set no latch names the rules gate, answered by a new plan)
- Today: gone as a gate, and the pointer line has gone with it. `agent-rules.md:7` still says "While the file's version is not the plan's, the dispatch gate (`rulesGate`) sends no step" and still holds the line "A change to the rules below raises the version, and lands only when no plan is in force"; it names `plan-guard.mjs` as the guard that refuses a plan whose section is neither. No live code reads a rules version: a search of `hook-dispatch.mjs` and `plans/native/run-page.js` found none. What replaces the pointer is the role: `plans/native/roles/worker.md:11`, "Then read the agent rules whole, at /root/.claude/hub/agent-rules.md. They bind as the short page says." and `plans/native/roles/checker.md:11` for the review file. The old rule's text stands in `doctrine/hub.md:482` to `:489` and `:612`.
- Missing today: the refusal of a send on a stale pin, and the rule that a change to the agent rules lands only with no plan in force, which is text in `agent-rules.md:7` and has no code
- Since 12 November: none found that names the gate; `agent-rules.md:7`, read for this entry, still names `rulesGate` and `plan-guard.mjs`

### R-2-14. A step that was not in the plan at approval needs the owner's button

- Did: The approval marker recorded the plan's step numbers and the numbers on the Standing line. The dispatch gate and the review gate refused three things, each without a latch: a step number that was not in the Steps at approval, with a sentence saying the step needs the owner's button; a Standing step that was not on the Standing line at approval; and a Standing step that was neither the review nor a route check named as one in its own first line. Every send, a Standing one included, was refused while no Standing step named the review file by its full path any more. An edit of a recorded step's text or of the Order of the recorded steps kept the approval, as did an edit of the Steps, the Order or the Served by line, which a fresh review cleared; an edit of the other Goals, Asked, Files or Commands voided it.
- Spoke or acted: before a step was sent
- Hook and function: `hook-dispatch.mjs` `approvalSetProblem`, `reviewRecordProblem`; `report.mjs` `approvedStepSet`
- Told item: T-hook-dispatch-35
- Rules: CLAUDE-md-0451#37, CLAUDE-md-0451#40, doctrine-plans-md-0001#38, doctrine-plans-md-0001#39, doctrine-plans-md-0451#41
- Why it was built: lesson 421, A step added to a plan after its approval, or put on its Standing line, went with no reading by the owner and no review: recorded 23 October 2026, an edit of the Steps or the Order keeps the approval by design, so that a review's ROUTE-REFUSED is answered without a new button, and that left two ways past the owner's reading: a step added after approval that nobody had read and that the gate sent whenever the Served by line named it, and a step put on the Standing line, which is exempt from both gates so that the review can always be sent, and so went with no review of its route. The marker held only a hash, and a hash moves with every amendment. Lesson 397 (13 October 2026) is cited for the Served by line left out of the hash.
- The ask it states: Doctrine section 0e rules 2, 3 and 13
- Today: in part. `plans/native/page.md:33`: "A plan is changed only for a reason, the change is called a change, and it is written in full and approved before any work is done under it." and `hook-dispatch.mjs:1243` to `:1249`, `approvedAsItStands`, which lets the top tier launch the run only for a page that stands as it was approved. The text of the old rules stands in `doctrine/plans.md:129` to `:138` and `:548` to `:552`.
- Missing today: the record of the step numbers and the Standing numbers at approval; the refusal of a step outside them; the rule that the Standing line gains no step. The live test is of the whole page's text, so an added step changes the text and passes no launch, which is not the same test as a step-number record.
- Since 12 November: none found

### R-2-15. A refused or failed read of the record holds every send until it is read

- Did: A Read of a file of the record that a hook refused, or that failed, was written to a per-session record. The status named it until a Read had returned on that file, and the reads gate sent no step, a Workflow included, while one was named. It did not latch, because reading the file was the way out. A file that does not exist was not recorded, nor a refused read outside the record, nor an agent's.
- Spoke or acted: before a step was sent
- Hook and function: `hook-dispatch.mjs` `readsGate`, `noteRefusedReadCall`; `report.mjs` `readsBlock`, `unreadRefusals`
- Told item: T-hook-dispatch-36
- Rules: CLAUDE-md-0301#54, CLAUDE-md-0451#1
- Why it was built: lesson 400, the manager read the preview of a saved print and a read that was refused was never read again: recorded 18 October 2026, a refused read left nothing behind, so the next step went on the strength of what was missing, the same shape as a held call that is not printed again. The lesson says the check cannot see a part of a long file standing for a whole read, and a read made through Grep or Bash. Lesson 435 (29 October 2026) made the reply guard's refusal of the main thread's Read of the record set no latch, since the reads gate already holds every send until that file is read.
- The ask it states: Doctrine section 0e rule 13
- Today: gone. The text stands in `doctrine/hub.md:452` to `:454` and `doctrine/plans.md:643` to `:644`. The live read hold at a start is another thing: `hook-dispatch.mjs:12` to `:17`, HOLD 0, holds the main thread to reads until the standing pages are read; it records no refused read and holds no send.
- Missing today: the record of a refused or failed read of a file of the record and the hold of sends until a Read returns on it
- Since 12 November: none found. Lesson 476, recorded 7 November 2026 before the rebuild, records the first send of a run held by thirty refused reads of earlier closed plans, a turn of thirty reads.

### R-2-16. A step that serves no goal is not sent

- Did: The dispatch gate refused a step that the plan's `Served by:` line named no goal for, because the step then served none, and said so by step number.
- Spoke or acted: before a step was sent
- Hook and function: `hook-dispatch.mjs` `dispatchGate`, reading the plan's `Served by:` line
- Told item: T-hook-dispatch-37
- Rules: none
- Why it was built: lesson 397, Nine paragraphs a gate enforces whole left the doctrine, cites the line: recorded 13 October 2026, a step added or renumbered has to be named on the Served by line before the dispatch gate will send it, and a plan that needed one more step edited a hashed line and voided its approval; the approval was changed to leave that line out of the Goals hash, and the lesson says the dispatch gate still refuses a step the line does not name.
- The ask it states: the plan's goals and its Served by line, Doctrine section 0e
- Today: gone as a refusal. `agent-rules.md:24`: "THE WALL LINE IS ONE SENTENCE ... whether the step still serves the plan's goal 1" is the live form, answered in every report; and `plans/native/page.md:53` makes the page's steps and result part of the page the owner approves.
- Missing today: the refusal of a step with no goal named
- Since 12 November: none found

### R-2-17. A step has its four parts, and a plan's step without them is refused

- Did: The gate demanded that every step not on the Standing line had Facts (the asks and the facts it depends on, restated), Do (the exact actions), Observe (what must be seen for the step to be done) and Kill (what ends it with nothing further written).
- Spoke or acted: before a step was sent, and at the button for the plan
- Hook and function: `hook-dispatch.mjs` the dispatch gate's plan-shape check; `plan-guard.mjs` at the approval call
- Told item: T-hook-dispatch-38
- Rules: none
- Why it was built: no lesson cited at the dispatcher's text. `CONFIG.md` of 2 November 2026 records the plan guard as changed by P-3, "a step without its four labels is refused", and the review file as changed by P-1 and P-3, "the review reads Facts, Observe and Kill against the plan's goal and writes its own wall line". The four parts stand in the old agent rules page at its line 22 and in the old review page at its lines 50 and 79.
- The ask it states: the redesign plan's items P-1 and P-3 and Doctrine section 0e rule 13 (what an agent is told is in the plan)
- Today: gone as a refusal; the rule stands as a rule the agent reads. `agent-rules.md:22`: "A STEP IS FOUR PARTS, AND THE AGENT READS THEM FIRST, IN THIS ORDER. Facts: the asks and the app facts the step depends on, restated ... Do: the exact actions ... Observe: ... Kill: what ends the step with nothing further written." and `plans/native/skills/piece-of-work/SKILL.md:19`, "Write each step as a list that cannot be done wrong". The checker's walk reads each step before the button (`:29`).
- Missing today: the refusal of a step missing a part
- Since 12 November: none found

### R-2-18. Findings the repository holds queued must be answered by the plan

- Did: Where the repositories a plan's Files named held queued findings the plan did not answer, the gate told the session to add a `## Found answered` section with a line for each, opening with the key and then `fixed in step N`, `carried to step N`, `still queued` or `dropped`, the last two with a reason of ten characters or more, because what one plan found and left is answered by the next. A run of findings left untouched could be answered in one line.
- Spoke or acted: before a step was sent, and at the approval call for the plan
- Hook and function: `hook-dispatch.mjs` `foundAnsweredProblem`, later `foundQueue`; `plan-guard.mjs` called it at the approval call
- Told item: T-hook-dispatch-39
- Rules: none
- Why it was built: lesson 408, A plan rested on sentences from a conversation and never accounted for the roadmap: recorded 19 October 2026, it added the range line to a Found answered section (`Q-TAG-1 to Q-TAG-12 still queued: <reason>`, a reason of ten characters or more, both ends of one repository's tag). The paragraph of the plans page that carries the rule cites no lesson of its own; it says the gate forces an answer and cannot judge that the answer is true, and that a fix is code that runs or a case that fails when the mistake returns.
- The ask it states: Doctrine section 0e rule 2 (a finding is recorded for the next plan, and the next plan answers it line by line)
- Today: gone as a gate. The rule's nearest live forms: `plans/native/skills/piece-of-work/SKILL.md:28`, "A cause found at a stop is filed as a finding by the next worker step, so that it has a key and a place in the ranked list", `plans/native/page.md:45` ("Which pieces are done, which are open and which comes next are kept in one list by every landing"), and `program.mjs` with its verbs `file` and `stands`. In a repository other than the hub, the found queue is a section of its notes. The old rule stands in `doctrine/plans.md:174` to `:191` and `doctrine/hub.md:603` to `:611`.
- Missing today: the refusal of a plan that leaves a queued finding with no answer; the line-by-line answer
- Since 12 November: none found. Q-HUB-186, a finding of the redesign plan of 2 November 2026, names `foundQueue` as the one reader both the plan check and the closing check call.

### R-2-19. A plan accounts for the roadmap, one bullet to an item

- Did: A plan that sent agents into a repository its Files named had to carry a `## Roadmap` section with one bullet for each open roadmap item of that repository, opening with the item's key, then the word in or out, then a reason of ten characters or more. A repository that kept no roadmap was not asked. The refusal listed the items with no bullet and set no latch.
- Spoke or acted: before a step was sent, and at the approval call
- Hook and function: `hook-dispatch.mjs` `roadmapProblem`, `roadmapItems`; `plan-guard.mjs` at the approval call and at the check before the talk
- Told item: T-hook-dispatch-40
- Rules: none
- Why it was built: lesson 408, A plan rested on sentences from a conversation and never accounted for the roadmap: recorded 19 October 2026, a plan named a repository and said nothing of the open items of that repository's roadmap, so the work it left out was left out by omission and not by a reason. The old page also cites lessons 423 and 435: the roadmap shape was found at the button one refusal at a time, and a plan that named one item in prose met it on 28 October.
- The ask it states: Doctrine section 0e rule 2
- Today: gone as a gate; the nearest live text is about the plan being kept. `plans/native/skills/piece-of-work/SKILL.md:41`, "In another repository the plan is the roadmap in its notes, and the step marks the item there as that repository's instruction file says." and `plans/native/page.md:45`.
- Missing today: the bullet for every open roadmap item with in or out and a reason
- Since 12 November: none found

### R-2-20. A plan that marks a roadmap item as work has read the commit log first

- Did: A plan whose Roadmap marked an open item in had to rest on a read, made by the session after the plan file was first written, of the repository's git log naming its production and staging branches, and its `## Shipped check` section had one line for each item marked in: `not shipped, read against main and staging on <date>`. A line saying the item shipped was refused as work already done, and shipped work was marked out. To make the read possible the manager fence passed one form of git on the main thread: `git -C <full path>` with log, ls-remote, branch in list mode or show-ref, on a repository of the session or the hub worktree.
- Spoke or acted: at the approval call for the plan, and before each git read on the main thread
- Hook and function: `hook-dispatch.mjs` `shippedCheckProblem`, `commitLogRead`, and `gitHistoryRead` for the fence and for `--can`
- Told item: T-hook-dispatch-41
- Rules: CLAUDE-md-0601#31, CLAUDE-md-0601#32
- Why it was built: lesson 423, A plan named five shipped roadmap items as work to build because it was written from the notes' roadmap and no gate read the app: recorded 24 October 2026, a plan approved on the morning of 24 October named five items, the button that takes a look off a photograph, the turn of an oval mask, the full view's Fit, the look file that opens on an iPad and the Firefox start tiles, as work to build when each was already on the app's main; three reviews and every gate passed it because every gate read the notes, a hand-kept list that had not been moved. The lesson says a check that reads only the document a claim lives in cannot catch a claim gone stale, and that the check cannot tell a statement is true.
- The ask it states: Doctrine section 0e rule 2 (the shipped check) and rule 15 (a statement of state is read, never remembered) applied to plans
- Today: gone as a gate. The rule's idea stands as a never-rule: `plans/native/page.md:160`, "A statement of state is read in the same turn, never remembered." and `plans/native/skills/piece-of-work/SKILL.md:35`, item 22, a step that cannot be made twice "reads the repository for what an earlier send of it made". The live manager hold passes git reads of any form, since it refuses only a git command that changes a repository: `hook-dispatch.mjs:704`, "if (g && gitChanges(g)) return MANAGER_TEXT(`git ${g.sub}, which changes a repository,`);". The text of the old rule stands in `doctrine/hub.md:701` to `:713`, where `gitHistoryRead` is still named at `:708`.
- Missing today: the demand that a plan which builds a roadmap item has read the commit log, and the line item by item that says what it showed
- Since 12 November: P-126 (Q-HUB-73), which says in its read of 14 November that `readOfRecord` and `gitHistoryRead` are not in the code; its case holds that a git log passes a standing correction

### R-2-21. A plan's evidence is a quoted line from a file

- Did: A plan that sent agents into a repository its Files named had a `## What is` section whose bullets each quoted, in double quotes, twelve characters or more of a line present in a file the bullet named that a named repository held. The gate told the session to quote the line itself and name the file, because a sentence from a conversation or a page that is not in a repository is not evidence.
- Spoke or acted: at the approval call for the plan
- Hook and function: `hook-dispatch.mjs` `whatIsProblem`
- Told item: T-hook-dispatch-42
- Rules: none
- Why it was built: lesson 408, A plan rested on sentences from a conversation and never accounted for the roadmap: recorded 19 October 2026, a plan stated what it rested on in its own sentences, and a sentence is the drifted paraphrase, with nothing tying it to a line a reader could open. The lesson says the check cannot see whether the quoted line means what the plan says it means.
- The ask it states: Doctrine section 0e rule 2 (a plan rests on quoted evidence)
- Today: gone as a gate. The nearest live text: `plans/native/skills/piece-of-work/SKILL.md:40`, item 27, "To consider is to look, and a look is an act whose result the session did not hold before it: a file opened, a search made, a thing tried ... The page carries them in a part headed What was considered", and `plans/native/page.md:41`.
- Missing today: the check that each bullet's quoted words are in the file it names
- Since 12 November: none found

### R-2-22. A plan written after a compaction rests on files read since it

- Did: After a compaction the gate told the session that a plan written from the summary rests on files it has not opened, and that each file the What is bullets name needed a Read, or a Grep of it or of a folder holding it, that came back without an error after the newest compaction, and then the plan was put up again. The same check asked a plan with steps for a `## Cost` section naming the pushes, the sends or reviews and the tier of each step.
- Spoke or acted: at the approval call for the plan
- Hook and function: `hook-dispatch.mjs` `readAfterCompactionProblem`, `costProblem`
- Told item: T-hook-dispatch-43
- Rules: none
- Why it was built: lesson 458, A plan written from a compaction summary passed the plan gate, because it checked that a quote existed and never that the file was read: measured on 1 November 2026 at 11:15 California time, a plan was written right after a compaction without the code it was about being read, every check passed it, and the top tier was switched on for the plan to be redone. The lesson says a check that a fact is present is not a check that anyone has seen it.
- The ask it states: Doctrine section 0e rule 2 (a plan written after a compaction rests on files read since it)
- Today: gone for plans. Live holds of the same shape exist for the session and not for a plan: `hook-dispatch.mjs:12` to `:17` and `plans/native/running.md:63` to `:64`, "After a compaction only reads pass until the file as it stood at that compaction has been read whole" (the filed typed messages), and the standing pages at every start. The text stands in `doctrine/plans.md:395` to `:407`.
- Missing today: the check that each file a plan rests on was read after the newest compaction; the Cost section's required content is carried by the short page's part 4 and has no check
- Since 12 November: none found

### R-2-23. A plan whose steps name a gate function cites the lessons that name it

- Did: Where a plan's Steps named a gate function in a code span (letters and digits only, a lower case first and a capital inside), the gate told the session to read each lesson that names it and cite it in the `## Design`, as a section mark and a number or as the word lesson and a number. The refusal named the function and each number missing and set no latch.
- Spoke or acted: at the approval call for the plan, and at the check before the talk
- Hook and function: `hook-dispatch.mjs` `lessonCitedProblem`, called by `plan-guard.mjs` (Q-HUB-306)
- Told item: T-hook-dispatch-44
- Rules: none
- Why it was built: finding Q-HUB-306, from the corrections of 7 November 2026: a plan whose steps name a gate function the lessons record fixes for was not required to cite those lessons, so a plan that touches a state the record has fixed before could go up without saying so; the doctrine's section 11e trigger and section 11f return trip said it, were said four times and recorded each time as judgement. The doctrine section 11e itself records, for 19 September 2026, a session that spent two days in one app without opening the doctrine once, and lesson 329, Read the record before you touch the thing it is about: a decision record's Rejected section had already said that routing the effect through a hue band was wrong, and the session built a measurement harness that drove the band, rendered three arms, sent five comparison sheets and committed a value from them.
- The ask it states: Doctrine sections 11e and 11f (stop before each new thing and look it up; the return trip)
- Today: gone as a gate; the intent is on a live page since today. `plans/native/page.md:17`: "A session searches the record and reads what bears on the work before it judges whether that work is right, and a judgement made from the session's own messages and the standing pages alone is not yet a judgement." and `plans/native/skills/piece-of-work/SKILL.md:40`, item 27. The text of the old sections stands in `doctrine/plans.md:1065` and `:1161`.
- Missing today: the check that a plan which names a gate function cites each lesson that names it
- Since 12 November: lesson 486 (30 November 2026) records the cause of the record not being searched before a judgement, and `plans/native/page.md:17` states the intent; neither restores the check

### R-2-24. The check of a call, before the call is made

- Did: The dispatcher answered `node hook-dispatch.mjs --can <tool> "<path or command line>"` by saying whether the manager fence and the latch would pass the call, why, whether a refusal would latch, and which gates it did not ask, and changed nothing. It was accepted spelled with the live clone's full path and with the tilde path, and the fence named it in every refusal of a call that was not of the record.
- Spoke or acted: when the session ran it, on the main thread
- Hook and function: `hook-dispatch.mjs` `--can`, `managerFence`, `latchStanding`
- Told item: T-hook-dispatch-45
- Rules: none
- Why it was built: lesson 420, A main-thread call outside the record latched the run: recorded 20 October 2026, one miss of the fence ended the main thread's route until a message arrived though the call changed nothing and no work was at risk, and the main thread had no way to learn what passed except to make a call and be refused. The check was built so that the session could ask first. Found Q-HUB-405 records that its pattern matched only the live clone's full path, and Q-HUB-464 that in plan mode it refused a shell line given as its one argument.
- The ask it states: Doctrine section 0e rule 13 and rule 14
- Today: gone. `hook-dispatch.mjs:1457` to `:1459`: the entry reads "const event = process.argv[2];" and handles `--install` and the nine events, and no `--can`. The text stands in `doctrine/hub.md:480`, `:708` and `:774` and `doctrine/plans.md:561`.
- Missing today: the check of a call before it is made
- Since 12 November: none found

### R-2-25. A status is given and read before the first agent is sent, and a gate's refusal prints the same lines

- Did: Before the first agent under any approval the main thread gave a status and read its print, and the dispatch gate's refusals printed the same lines as the status, so that the session could see why a send was refused.
- Spoke or acted: before the first send under an approval, and in each refusal of a send
- Hook and function: `hook-dispatch.mjs` `dispatchGate` and `report.mjs`
- Told item: none
- Rules: doctrine-plans-md-0001#19
- Why it was built: the old page gives the cause in the same passage: after approval at the button in the app, the gate once refused with only "no approved plan is in force" and the session could not see why. The same passage says the manager judges an agent's work from these reads and never from its report, because the report says what the agent believes happened. No lesson is cited.
- The ask it states: Doctrine section 0e rule 2
- Today: gone. `report.mjs` is not in the tree and no status is printed. What stands is that each live hold says in its refusal what it holds and what lifts it: `plans/native/running.md:43`, "The holds below run in every session. Each says in its refusal what it holds and what lifts it." The text of the old rule stands in `doctrine/plans.md:58`.
- Missing today: the status print before the first send, and the lines of the approval state in each refusal
- Since 12 November: none found

### R-2-26. The seed run by hand takes a count of rounds

- Did: The seed, `plan-seed.mjs`, printed a plan's starting text. Run by hand with `--batch` it took `--rounds` and one digit from one to five, and the manager fence and the plan guard passed that line.
- Spoke or acted: when the session ran the seed by hand
- Hook and function: `hook-dispatch.mjs` `isSeedCommand`, and a copy of it in `plan-guard.mjs`
- Told item: none
- Rules: doctrine-plans-md-0301#39
- Why it was built: finding Q-HUB-434, filed on 10 November 2026: the seed's usage text and the two tests that decide whether a command is the seed did not list the rounds switch that step 166 of the batch's fourth wave gave the batch print, so a manager running the seed with the switch by hand was refused. Q-HUB-404 is cited for the manager's notes naming the item to seed and a number of rounds.
- The ask it states: Doctrine section 0e rule 2 (the plan is typed from the seed's print)
- Today: gone. `plan-seed.mjs` is not in the tree; `plans/seed-template.md:3` still says "The owner edits these words and `plan-seed.mjs` reads them", and `doctrine/plans.md:415` holds the old line.
- Missing today: the seed and its batch print; nothing fills the template's numbers
- Since 12 November: P-528 (Q-HUB-479), the seed does not fill the number of the Sends priced line

### R-2-27. The plan check, and its pass through the fence

- Did: `node plan-guard.mjs --check <a plan of the record>` ran every check of the approval call on a plan file in one run, printed every fault in the refusal's own words and exited 1 with any, so a plan was checked whole before its talk turn. The manager fence and the latch passed it as they passed the status command, with nothing chained to it, in plan mode too, and the reads gate counted it as no send.
- Spoke or acted: before the talk turn of a plan
- Hook and function: `plan-guard.mjs` `--check`; `hook-dispatch.mjs` `planCheckTarget`, `isPlanCheck`
- Told item: none
- Rules: doctrine-plans-md-0301#24, doctrine-plans-md-0451#47
- Why it was built: lesson 435, A plan was refused one fault per approval call and each refusal latched: recorded 29 October 2026, a plan reached the button three times within a few minutes and was refused for its shape each time, each refusal latching the main thread until a message arrived, and a plan with several faults cost one message per fault; the check names every fault in one run before the step whose cost depends on them. The lesson says no gate can see that the talk was written after a green check, so the order is a checklist item.
- The ask it states: Doctrine section 0e rule 4 (the plan is checked whole before the talk turn)
- Today: gone. `plan-guard.mjs:10`: "node plan-guard.mjs --check <path>   prints one line saying the plan check is retired, and exits 0" and `:16` to `:18`, "The plan check is retired: a plan is no longer checked by a file, and this passes." The checker's walk before the button takes its place: `plans/native/running.md:58`.
- Missing today: the check of a plan's shape by a file, and the pass of that command through the fence
- Since 12 November: P-521 (Q-HUB-472), closed unbuilt, names the plan check's retirement

### R-2-28. What passes the fence while a correction stands

- Did: While a correction from the owner stood, every new start on the main thread was held, and what passed was the status command, `TaskStop`, the entry to plan mode, in plan mode a write of the plan file and the plan check, and a read of the record as the manager fence classified one, so a question that one file answers was answered from the file in the turn it was asked. The check used to hold reads too. Where a plan had a review step the review step passed, and so did a step a review that began after the message cleared.
- Spoke or acted: at each tool call while a correction was the newest message
- Hook and function: `hook-dispatch.mjs` the correction check (`ownerHolds`, `correctionLifts`), asking the manager fence which reads are of the record
- Told item: none
- Rules: CLAUDE-md-0301#37, doctrine-plans-md-0151#37
- Why it was built: no lesson cited; the old page says that on 6 October 2026 a question one file answered cost a refusal, a doctrine re-read and a go-word, which is why reads were let through. The hold itself is entry R-1-5 of the file of what the dispatcher did at a message.
- The ask it states: Doctrine section 0e rule 3
- Today: back, in part. `hook-dispatch.mjs:22` to `:24`: a newest typed message with no go-word "holds the main thread's new starts (Agent, Task, SendMessage, Workflow, and a write of a file that is neither directly under ~/.claude/plans/ nor in the session scratchpad)", and `plans/native/running.md:44`. Reads, Bash and the status pass because the hold names only new starts; the exceptions for a review step and for a step a later review cleared are not there. The text stands in `doctrine/hub.md:414` to `:434` and `doctrine/plans.md:277` to `:299`.
- Missing today: the exceptions that let a review step and a cleared step go under a correction
- Since 12 November: P-126 (Q-HUB-73), whose case holds a git log passing the standing correction while an Agent send stays held

### R-2-29. A miss of the fence sets no latch and says what passes

- Did: A main-thread call that the manager fence refused only because it was not of the record, whether a read outside it or a tool or command line the fence does not pass, set no latch. The refusal listed what the main thread may use, named the check command, and was answered by a call the fence passes. With it went the dispatch gate's refusals of a step not in the plan at approval, of a Standing step not on the line, of a send with no plan and of a send past the priced count, each answered by a new plan through plan mode.
- Spoke or acted: at each refusal of the fence
- Hook and function: `hook-dispatch.mjs` `FENCE_NO_LATCH`
- Told item: none
- Rules: doctrine-plans-md-0601#7
- Why it was built: lesson 420, A main-thread call outside the record latched the run: recorded 20 October 2026, on the night of 19 to 20 October the fence refused a call not of the record and the refusal set the session's latch, so one miss ended the main thread's route until a message arrived, though the call changed nothing. Lessons 424 (26 October) and 435 (29 October) then added refusals to the list that set no latch; lesson 435 counted nineteen, and the old plans page later counts twenty-five.
- The ask it states: Doctrine section 0e rule 14 (a refusal latches until the owner's next message, except twenty-five refusals)
- Today: back, in part, and by a different rule. `hook-dispatch.mjs:30` to `:33`: "the latch: a main-thread call the dispatcher refused ... writes a latch file for the session; while it stands the main thread passes only reads and TaskStop ... A refusal of hold 1 or 3, or of an agent's call, writes none." So the manager hold's refusal sets no latch, as here. The text of the list stands in `doctrine/plans.md:614` and `doctrine/hub.md:461` to `:496`.
- Missing today: the list of twenty-five; the listing of what passes in each refusal beside the check command
- Since 12 November: none found

### R-2-30. The reply guard's release command passes the fence and the latch

- Did: `node reply-guard.mjs --read <host or call> --said "<words>" --route "<kind>: <how>"`, one plain command, passed the manager fence as the status command did and passed the latch on the main thread, and a release of the call the latch was set by lifted that latch. A latch another guard set, an agent's own latch and a release of another call stood.
- Spoke or acted: at the release command, on the main thread
- Hook and function: `hook-dispatch.mjs` `releaseCommand`, `releaseLifts`
- Told item: none
- Rules: doctrine-plans-md-0601#33
- Why it was built: lesson 432, Instructions, doctrine and hooks outrank the notices the harness prints: measured three times on one morning, a tool message asked for an identical repeat of a failed publish and was followed, a notice of plan mode printed after the approval was answered with an exit call, and a whole read of a 260 KB file was sent again after its own error said to read in parts; the reply guard latched, and each cost another message. The release command is on the latch's pass list, and the lesson says it lands in the code and not only in the doctrine's rule 14.
- The ask it states: Doctrine section 0e rule 14
- Today: gone. `reply-guard.mjs` is not in the tree, and the live latch passes only reads and `TaskStop` (`hook-dispatch.mjs:30` to `:33`). The text stands in `doctrine/plans.md:706`.
- Missing today: the release command and the lift of the latch it set
- Since 12 November: none found

### R-2-31. A send is refused while the top tier serves the main thread

- Did: The dispatch gate refused a send of an agent, a message or a workflow while the model serving the main thread was a top-tier id, read from the newest main-thread reply, and the refusal set no latch because the owner's switch of model answered it. Step 58 of the redesign plan had removed the earlier tier gate that refused a send until the reply's first line named the tier and said whether the work needed it, on the ground that the plan's Cost section named the tier of each step.
- Spoke or acted: before an agent, a message or a workflow was sent, on the main thread
- Hook and function: `hook-dispatch.mjs` `dispatchGate`, `servingModel`
- Told item: none
- Rules: diff-never#12
- Why it was built: lesson 474, The exits from plan mode of 5 November: recorded 6 November 2026, no send of an agent was held while the top tier served the main thread, after the session had said the work did not need it; the tier hold had been removed on the reasoning that a cost line answered it, and the line cannot stop a send. Lessons 434 and 459 (measured 28 October and 1 November 2026) are the earlier forms: the manager ran four hours of execution on the top tier after a switch with nothing saying so, and the tier line was asked for after the turn's calls had run, so the send it exists to price had already gone.
- The ask it states: Doctrine section 11b (push work down a tier)
- Today: back, in a changed form. `hook-dispatch.mjs:1103` to `:1114`, "HOLD 6: the run waits for its tier. On the main thread a new start is refused while a top-tier model serves, but for the walk of a page (`isWalkSend`) and for the hub's run script launched for an approved page", with the refusal's text at `:1096` to `:1100`: "A run is made on the cheapest tier, because the top tier is paid for judgement and a run needs none." and `plans/native/running.md:54`. `doctrine/never.md:388` still holds the old sentence. The ledger's finding that no live page says a send is refused while a top-tier model serves no longer holds.
- Missing today: the line that names the tier in a reply's first line, which lessons 434 and 459 built and which another file of this folder may hold
- Since 12 November: none found beyond the run-tier hold itself

### R-2-32. The file hook-dispatch.mjs as the configuration baseline listed it

- Did: `CONFIG.md` of 2 November 2026 listed `hook-dispatch.mjs` among the session guards: "3614 lines. The dispatcher, the manager fence, the latch, the correction hold and the gates", with 31 refusal sites (22 lines with a call of `refuse(` and 9 of `refusal(`), and the program items and findings that were to change it: P-4, P-7, P-8, P-2 for ejects, P-18 to P-21 which might replace parts of it, and P-47, P-48, P-131 and P-135.
- Spoke or acted: as a page of the configuration baseline, read by a session that changes a guard
- Hook and function: none named; the page describes the file
- Told item: none
- Rules: CONFIG-md-0001#45
- Why it was built: no lesson cited; the page is the baseline of 2 November that the design of the redesign plan rested on, and says the method of the refusal count beside each count.
- The ask it states: the redesign's configuration baseline (change management), part 2.1 of `CONFIG.md`
- Today: gone, as a description. `hook-dispatch.mjs` is 1469 lines and `hook-dispatch.mjs:2` to `:60` describes it as "ONE SMALL DISPATCHER" with ten holds; `CONFIG.md` is in the folder named archive.
- Missing today: a baseline page that lists each guard file with its line count, its refusal sites and the items that change it
- Since 12 November: none found
