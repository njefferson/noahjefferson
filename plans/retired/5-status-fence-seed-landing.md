# What the status print, the plan fence, the plan seed, the scope check and the landing command did

Entries gathered on 30 November 2026 from the ledger of 14 November, the old pages in the folder named archive, the lessons each entry cites and the live tree. They judge nothing. The ledger's verdicts are of 14 November and things have been built since, so each Today line is read from the live tree. In the live tree none of `report.mjs`, `plan-fence.mjs`, `plan-seed.mjs` or `plan-land.mjs` stands. `plan-scope-check.mjs` stands as a shell of 9 lines that prints one line saying the check was retired on 12 November 2026 and exits 0 (`plan-scope-check.mjs:8` and `:9`). Three pieces of the old code were copied before the rest went: `agent-read.mjs` holds `agentFiles`, `agentMeta` and `agentEnd` unchanged from `report.mjs` (`agent-read.mjs:5`), `hook-dispatch.mjs:1078` holds `servingModel`, and `program.mjs:35` holds the program's entries "copied from plan-seed.mjs so this file stands on nothing that is retired". `doctrine/plans.md` and `doctrine/hub.md` hold again the text of the old rules as it was written, so a rule whose text stands there but whose code is gone is marked as text only. `plans/seed-template.md` holds again the seed's standing text whole. The old code of the commit before the rebuild is not in this checkout, so each hook and function is named as the old pages and `plans/research/02-what-is-held.md` name them. The lessons are in `lessons/`, the findings in `found/` and the program items in `PROGRAM.md`.

### R-5-1. A status is due when an agent has ended, and it is the manager's report and never a heartbeat

- Did: At a status the print told the session to give one now, in chat and through the stamping command, with no app notification. The old rule said a status carries what changed since the last one and what it means, what the session did about it and the time remaining, and says so in one line when nothing is new. It was due when an agent the session launched had ended since the last status and at no other time: not every five minutes, not while an agent merely ran, and it did not announce what came next. The refusal of a main-thread call for a missed status was removed in step 58 of the redesign plan, so from then the print only showed that one was due.
- Spoke or acted: at a status, when the print showed an agent had ended, and at each message through the dispatcher's reminder
- Hook and function: `report.mjs` status print and the stamping command; the dispatcher's reminder in `hook-dispatch.mjs`; `agentEnd` in `report.mjs` decided whether an agent had ended
- Told item: T-report-01
- Rules: CLAUDE-md-0301#26, doctrine-plans-md-0001#7, doctrine-plans-md-0001#10, doctrine-plans-md-0001#13, doctrine-plans-md-0001#14
- Why it was built: lesson 384, Replies were written against the guards instead of the rules, a choice was lost under a report, and statuses went out as heartbeats while walks were failing: recorded 2 October 2026. During a release's verification four of fifty-one walks had finished by 19:13 California time and three of the four had failed, while statuses kept arriving on time and stamped by `report.mjs`, which checked that a status was given and never what it said. A heartbeat told the reader the session was alive and nothing about the work, and a failing walk was left for an agent to report at the end of its run. The old plans page adds that the five-minute rule "once demanded" was what made each status a heartbeat. Lesson 401 (see R-5-6) is the second cause the old page cites for the same rule.
- The ask it states: Doctrine section 0e rule 2, a status when an agent has ended, and what the work says in it
- Today: back in part, as text. `doctrine/plans.md:34` holds "**A status is due when an agent the session launched has ended since the last one, and at no other time.**", `doctrine/plans.md:28` holds "**A status is the manager's report, never a heartbeat.**" and `doctrine/hub.md:508` holds the same rule in the old instruction line. The live short page asks for the content at the end of a run, `plans/native/page.md:31`: "Report what changed and what it means, in plain words, with the state at the end: finished, paused on what, or running what.", and `plans/native/skills/piece-of-work/SKILL.md:14` gives the end-of-run report from the print of `stands`. No code prints a status or tells the session one is due.
- Missing today: the print that shows an agent has ended and a status is due, the stamping command, and a status at each agent's end in a run; the run script (`plans/native/run-page.js:28`) returns once, when it ends.
- Since 12 November: P-146 and P-154 (closed unbuilt on a search that found no status command), P-256 (the status gate's function and case, closed as retired); none found that asks for the status back

### R-5-2. Every time a status states is read from the clock, and the five-minute clock gate

- Did: The stamping command wrote the clock's time into every status, so a time was never estimated. An earlier rule of 28 September 2026 (report-clock, gate 1a of the plan then approved) refused every call, reads too, once five minutes had passed since the last stamp, measured from the last message typed to the session, with the stamping command and subagent calls exempt; it used its own stamp because the transcript records mid-turn chat text for only some messages. The five-minute demand was dropped from the doctrine in favour of R-5-1.
- Spoke or acted: before a tool call, for the clock gate; at a status, for the stamp
- Hook and function: `report.mjs` ("report-clock", gate 1a in the old handoff page, built and planted 4 of 4) and its stamping command
- Told item: none
- Rules: HANDOFF-md-0001#19, HANDOFF-md-0001#44, HANDOFF-md-0151#53, HANDOFF-md-0151#54, HANDOFF-md-0151#62, HANDOFF-md-0301#8, HANDOFF-md-0301#9, doctrine-plans-md-0001#8
- Why it was built: no lesson number is cited; the old handoff page and the plans page give the dated reasons. On 28 September 2026 five statuses in a row carried estimated times forty minutes off the clock, and an hour later in the same session times up to ten minutes ahead, caught only because a plant printed the clock; on 29 September three statuses carried 02:12 to 02:17 while the clock read 02:07. The five-minute rule came from hours of work with no idea when the next report would arrive and a bare "Working..." counted as the same silence. The research workflow measured that of 7,400 messages that follow a tool result and call a tool, 2,253 carry text, so a gate could not read chat text and the clock gate kept its own stamp.
- The ask it states: the handoff page's rule 2 of 28 September 2026 and Doctrine section 0e rule 2, "READ FROM THE CLOCK, never estimated"
- Today: gone as code; the text of one rule stands. `doctrine/plans.md:24` holds "The time in a status is READ FROM THE CLOCK, never", and `doctrine/plans.md:34` says a status is due not every five minutes, so the five-minute demand is gone in the text as well. `plans/native/page.md:155` fixes only the zone: "Every time given to the owner is California time." A search of the live `.mjs` files for the stamping command and for a five-minute gate finds none.
- Missing today: any check that a time stated was read from the clock, the stamp written into a status, and the clock gate itself
- Since 12 November: P-146 (searched for a status command that stamps times and a check reading a written time against a print; none found, closed as retired); none found that asks for the clock gate back

### R-5-3. A running agent's progress note is read, a flagged agent is read and not waited on

- Did: Each running agent's latest line from its progress note, `progress/step-N.txt` in the session scratchpad, was printed at a status and flagged when the note was missing, empty or older than five minutes, or when the agent's prompt named no plan step. For a flagged running agent the print gave the last line of the newest file in the step's scratch folder, or of the output file its note named, and its last tool result, and said to read instead of waiting. The dispatcher refused the wait between statuses while any running agent was flagged.
- Spoke or acted: at a status, for each running agent
- Hook and function: `report.mjs` status print; `hook-dispatch.mjs` refusal of the wait between statuses (`report.mjs --wait`)
- Told item: T-report-02
- Rules: doctrine-plans-md-0001#16, doctrine-plans-md-0151#29
- Why it was built: lesson 384 (see R-5-1) names the line that every status prints each running agent's latest progress note and flags one that is missing or older than five minutes, as the answer to statuses sent as heartbeats while walks failed. Finding Q-HUB-295 gives the second cause: an agent ran twenty-eight minutes on a background run with no progress note and the main thread answered the status's flag by waiting instead of reading where the agent was; it was found in a block of 7 November at 09:08 California time.
- The ask it states: Doctrine section 0e rule 2 (the progress note and the flagged agent), with the wait rule of section 0e as the second
- Today: gone as code; the text stands at `doctrine/plans.md:51` and `:246`. Live, the agent writes its own record: `agent-rules.md:23` holds "THE REPORT IS WRITTEN AS THE WORK LANDS." and says the progress note is written the same way. Nothing reads the note or flags it.
- Missing today: the flag on a missing or stale note, the read of the flagged agent's newest file and last tool result, and the refusal of a wait while an agent is flagged
- Since 12 November: none found; Q-HUB-295 was filed on 7 November and is named by the old text

### R-5-4. The status print of agents ended, their last result, the approval state and the main thread's reads

- Did: Every status the stamping command made printed, read from each agent's own transcript or from disk and never from what an agent said: each agent the session launched that had ended since the last status, with how it ended (a report, a refusal, an interruption including a restart cut-off, or a failure) and its last entry; for each agent running or ended, every hook refusal it received and its last tool result; the approval state (the marker or none, the plan, hash and time, the plan file's hash and last write, and whether the two hashes match); the main thread's reads since the last status as a count and paths; and the refused reads of the record not yet read. The manager judged an agent's work from these reads and never from its report.
- Spoke or acted: at a status
- Hook and function: `report.mjs` status print (`agentReads`, `agentEnd`, `readsBlock` as the old pages name them); the baseline counted `report.mjs` at 3103 lines
- Told item: none
- Rules: CLAUDE-md-0451#27, doctrine-plans-md-0001#15, doctrine-plans-md-0001#18, doctrine-plans-md-0001#20, CONFIG-md-0001#46
- Why it was built: lesson 384 (see R-5-1): the print puts what changed in front of the session at the moment the status is written. Lesson 401, A status repeated the goals, every hand-back and every Found line each time, so the print outgrew what the conversation would carry: recorded 18 October 2026; a plan with many steps grew a print past what one tool result carries, the harness cut it to a preview and the manager read about 2 KB of about 120 KB. The old plans page adds that after the approval button the dispatch gate once refused with only "no approved plan is in force" and the session could not see why, so the same lines print there, and that the manager reads the reads because the report says what the agent believes happened.
- The ask it states: Doctrine section 0e rule 2 (what every status prints)
- Today: gone as code; the text stands at `doctrine/plans.md:44` to `:58` and `:62` to `:65` and `doctrine/hub.md:516`. One piece of the reader lives: `agent-read.mjs:104` `agentEnd` says how an agent ended from its own transcript, `push-guard.mjs:287` calls it to read a checker's end, and `plans/native/roles/checker.md:15` says "A report of the work is not the work." Nothing prints the list at a status.
- Missing today: the printed list of ended agents and their refusals, the approval state line, and the reads count
- Since 12 November: P-154 and P-256 (status functions, closed as retired); the file `agent-read.mjs` was made on the rebuild to keep `agentEnd` alive for the push guard; none found that asks for the print back

### R-5-5. A refusal inside an agent latches that agent only, and the main thread reads the refusal in the status print

- Did: A refusal inside an agent latched that agent: every later call of it was refused but its own return and its own progress note and report, `step-N.txt` and `step-N-report.txt` in the progress folder of the session scratchpad for the step its prompt named. The main thread and the other agents were not held. The status print carried every hook refusal each agent received, with its last tool result, and the main thread read the refusal there and reported it.
- Spoke or acted: before a tool call, for the agent's latch; at a status, for the print
- Hook and function: `hook-dispatch.mjs` latch with `agentReportWrite`; `report.mjs` `agentReads`
- Told item: none
- Rules: CLAUDE-md-0451#6, CLAUDE-md-0451#7, doctrine-plans-md-0001#17
- Why it was built: lesson 404, A refused agent could not write its own report, and an agent met the shared rules only if it chose to read them: recorded 18 October 2026; a refusal inside an agent latched every later call, including the write of the report that the next send resumes from, so an agent stopped at its first refusal could hand back only the text of its return and left its step with no report file. The lesson let a latched agent write its own progress note and report. Lesson 436 (see R-5-8) keeps the hook refusal printed beside an end.
- The ask it states: Doctrine section 0e rule 14 (a refusal latches until the next message) and rule 2
- Today: gone for an agent; the main thread's latch lives. `hook-dispatch.mjs:573` holds "The main thread's latch is the session's file; an agent's refusal writes none." and `hook-dispatch.mjs:601` "An agent's call writes none." The text stands at `doctrine/hub.md:467`: "A refusal INSIDE an agent latches that". Live words: `plans/native/roles/worker.md:23`, "A refusal from a hook or the harness is an instruction. Stop that route, say plainly what was refused, word for word, and do not try another way to the same end." and `agent-rules.md:27`.
- Missing today: the latch on an agent, the pass of its own report and note through the latch, and the print of the refusals at a status
- Since 12 November: lesson 464 (review report files named by step and send, written by a latched agent); P-87 (a case that calls the rules-first check); none found that asks for the agent's latch back

### R-5-6. A status shows what changed and nothing twice, and the record of what was printed

- Did: `report.mjs` kept a record of what the session's statuses had printed in `~/.claude/report-seen/`, so the goals printed once per session, a hand-back once under its step with the ended-agents list pointing at it, a Found line when it was new, changed or unsorted, a running agent's hook refusal once, and the approval state in full only when it changed. With no session id, or a record that could not be read or written, nothing was remembered and everything printed.
- Spoke or acted: at a status
- Hook and function: `report.mjs` `readSeen` and `writeSeen`
- Told item: none
- Rules: CLAUDE-md-0451#25, CLAUDE-md-0451#26, CLAUDE-md-0451#29
- Why it was built: lesson 401, A status repeated the goals, every hand-back and every Found line each time, so the print outgrew what the conversation would carry, and now it shows what changed and nothing twice: recorded 18 October 2026. The print was long because it repeated and not because it knew more; a status printed the standing goals, every hand-back with all its lines and the whole approval state, and the harness cut one print to a preview. A context compacted loses what earlier statuses printed while the record still says they were printed, and the page, which the first read after a compaction takes in whole, carries it across. Lesson 412 (suite shared the live session's id) records that the suite then ran under a planted session so it could not write this page.
- The ask it states: Doctrine section 0e rule 2 (a status shows what changed and nothing twice)
- Today: text only. `doctrine/hub.md:513` holds "(`~/.claude/report-seen/`)" with the rule and `doctrine/hub.md:522` the failure towards printing everything with no session id. No file `report-seen` is written by any live `.mjs` file.
- Missing today: the record of what was printed and the difference print
- Since 12 November: none found that asks for it back

### R-5-7. Hosts the proxy declined, printed in a status

- Did: The reply guard recorded a host as declined by the proxy on curl's CONNECT failure with a 403 or the proxy's line that no rule allows the host, and every status printed the hosts declined since the last status, one per line in one fenced block, to allow or to read.
- Spoke or acted: at a status
- Hook and function: `reply-guard.mjs` (the record) and `report.mjs` status print (the list)
- Told item: T-report-03
- Rules: none
- Why it was built: finding Q-HUB-294 (7 November 2026): the reply guard's ledger recorded no host the proxy refused, so a host the container blocks could not be told from one that declined. Lesson 374, A reply that declines says why and how to ask; a session that files it as an obstacle goes around it and never reads it: recorded 1 October 2026; one research pass met five declining replies and read none of them as instructions, the check of a retry in a browser's identity found the site's reply still 406 and the verdict rested on a disguised read.
- The ask it states: Doctrine section 0e rule 7 (a limit is reported only after every route was tried; a blocked host is a question)
- Today: told in part, as text. `doctrine/apps.md:818` holds "ONE fenced code block, bare hostnames, one per line" and `doctrine/apps.md:806` to `:811` the rule that a denied host is asked for by name; `doctrine/plans.md:472` to `:475` holds the old line naming the status print. `reply-guard.mjs` is not in the tree.
- Missing today: the record of declined hosts and the print of them at a status
- Since 12 November: none found

### R-5-8. The pointer, the order of steps and what counts as a step's end

- Did: Every status printed the pointer after the goals: `next: step N`, N being the first step in the plan's Order with no hand-back whose first line opens DONE, or `next: none`. A hand-back opening REFUSED or FAILED, or an agent that ended at a refusal with no verdict word, an interruption or a failure, left N where it was; a hand-back opening DONE counted whatever call of the agent was refused before it, and the status said the word and that a call was refused. A manager's Done line counted a step that ended otherwise, never a step no agent was sent for or one still running. A Standing step was never N. An agent counted as ended only by its hand-back, an interruption or a failure and never by the harness's completion notice. Under the pointer the status printed each step's state and newest hand-back with its report file path and the Found lines. The pointer was read and not announced, and a plan with no Order printed `next: not defined`. The dispatch gate refused any step but N and the Standing steps.
- Spoke or acted: at a status
- Hook and function: `report.mjs` `pointerState`, `pointerBlock`, `pointerOf`, `stepEnds`, `agentEnd`, `endWords`
- Told item: T-report-06
- Rules: CLAUDE-md-0451#33, CLAUDE-md-0451#34, doctrine-plans-md-0001#23, doctrine-plans-md-0001#25, doctrine-plans-md-0001#26, doctrine-plans-md-0001#27, doctrine-plans-md-0001#28, doctrine-plans-md-0001#30, doctrine-plans-md-0151#31
- Why it was built: lesson 436, A hand-back that opened DONE was counted as a refusal because a call of the agent was refused before it: recorded 29 October 2026; an agent made one more call after its work and the plan fence refused it, the status printed a finished step as ended by a refusal, the pointer stayed at the finished step and the main thread sorted the step by hand, which is the judgement the pointer exists to remove. Lesson 457, An agent paused on its own background run was read as ended: recorded 2 November 2026; four times on 1 November the harness's "completed" notice was taken for the agent's end, so the status gate, the judgement gate and the stop guard acted on an end that was not one. Lesson 442 (an earlier plan's DONE counted for a later plan's step with the same number, 1 November 2026) and lesson 455 (a plan written to a file an earlier plan used started with the earlier plan's steps done) added the plan path and the approval time to the key. Lesson 407 (the next step went on a hand-back the manager had not judged in writing) is where the Done line of the manager notes came from.
- The ask it states: Doctrine section 0e rule 2 and rule 13 (the next step is read off a pointer, never chosen from memory)
- Today: in part. The words of the rule stand: `doctrine/plans.md:75`, `:79`, `:88` and `doctrine/hub.md:534`. The reader of an end lives in `agent-read.mjs:104` (`agentEnd`) with the comment at `:100` "A HAND-BACK WHOSE FIRST LINE OPENS DONE, FAILED OR REFUSED IS "a report" WHATEVER HOOK REFUSAL CAME BEFORE IT (LESSONS §436)" and the paused-on-a-run rule at `:138` to `:142`. The order of steps is kept by the run script: `plans/native/run-page.js:19` to `:27` sends steps in order and stops at the first step that does not end as it should. `plans/native/page.md:45` holds the plan's state in one list kept by every landing.
- Missing today: the print of `next: step N`, the dispatch gate's refusal of any step but N, the Done line, the plan-keyed step ends (`stepEnds`), and the per-step states
- Since 12 November: P-69 (the pointer sentence is back as written and the print is not), P-241 (the pointer read on a main-thread call is not in the tree), P-86 (agentEnd put right on 29 October, now in `agent-read.mjs`); none found that asks for the pointer print back

### R-5-9. The status page `fix-run.html`, rewritten at each status and at each agent's end

- Did: The state of the work was one page, `status/fix-run.html` in the session scratchpad, written whole at every status and at every agent's hand-back from the agents' transcripts and report files: each step in Order with its state, the time of the last status in California time, the Found lines, and what is open. The dispatcher rewrote it when the notice of an agent's end arrived as a prompt (`report.mjs --page`, which stamps nothing and prints no status). The same read printed each new hand-back, its report file's path and every Found line that was new or unsorted. After a compaction the main thread's first read was that page.
- Spoke or acted: at a status, and at the prompt carrying an agent's end
- Hook and function: `report.mjs` `statusPage`, `stepChip`, `writeStatusPage`; `hook-dispatch.mjs` `isHandBackNotice`
- Told item: none
- Rules: CLAUDE-md-0451#28, CLAUDE-md-0451#36, doctrine-plans-md-0001#29, doctrine-plans-md-0001#41
- Why it was built: lesson 402, The status page was current only at a status, so it is now rewritten at each agent's hand-back as well: recorded 18 October 2026; an agent could end and the page stay as it was until the manager gave a status, so a reader of the page and the manager after a compaction saw a state older than the last hand-back. Lesson 414 (19 October 2026): the page's shape lived in a hand-kept file that the renderer wrote over at every status, so the renderer now draws it, with a chip for each step in colour and in words. Lesson 419 (20 October 2026): the page drew steps only for a plan with an Order line and showed no time on any step, so chips were typed by hand at each publish.
- The ask it states: Doctrine section 0e rule 2 (the state of the work is one page)
- Today: gone as code; the text stands at `doctrine/plans.md:92` to `:95`, `:147` to `:151` and `doctrine/hub.md:522`. The state of the work is told in a different shape: `plans/the-plan.md` made by `node program.mjs stands --write` (`program.mjs:15`) and told at the end of a run (`plans/native/skills/piece-of-work/SKILL.md:14` and `:41`).
- Missing today: the page of one run's steps with their states and chips, its rewrite at each agent's end, and the page-first read after a compaction
- Since 12 November: P-95, P-97, P-101 and P-102 (the page's renderer for a plan with no Order line, the source size, the Order-line reader and the time chip; each closed unbuilt or retired); none found that asks for the page back

### R-5-10. The manager's notes, the sorting of Found lines and the Outcome line

- Did: What no agent's report held, the manager wrote in `status/manager.txt` in the session scratchpad, one item to a line: `Outcome:`, `Explanation standing:` and `Explanation ruled out:` with evidence after a bar, `Decision:` with its reason, `Next:`, `Version:` and `Open:`, `What N:`, `Why N:` and `Next N:`, `Done N:`, `Judged N:` (the five-part judgement of a hand-back, whose gate step 58 removed), and `Found N.k fixed|stopping|queued:` to sort the kth Found line of step N (`Found N.*` sorted the whole step). The page rendered them under their own headings, drew the Found lines sorted as stopping the plan or queued, counted those not sorted yet near the top and in the status print, and drew no `Outcome:` or `Decision:` and no fixed Found line. The outcome fell back on the plan's first goal until one was written. The status said how many Found lines were not yet sorted and told the session to sort them.
- Spoke or acted: at a status, and when the page was written
- Hook and function: `report.mjs` `managerNotes`, `sortFound`, `statusPage`, `missingParts`; the manager fence's `isManagerNotes` in `hook-dispatch.mjs` let the main thread write that one file
- Told item: T-report-04, T-report-05
- Rules: CLAUDE-md-0451#44, CLAUDE-md-0451#49, doctrine-plans-md-0001#42, doctrine-plans-md-0001#43, doctrine-plans-md-0151#2, doctrine-plans-md-0151#3, doctrine-plans-md-0151#4, doctrine-plans-md-0151#5, doctrine-plans-md-0151#6, doctrine-plans-md-0151#7
- Why it was built: lesson 414 (see R-5-9): the manager's part of the page was kept where a status cannot rewrite it, and what the page draws is the record, with the Found lines of the plan's own steps only because a session's older reports hold hundreds (196 of them on one page before the filter). Lesson 462, A finding sorted as queued in the manager notes reached no Found queue, and the plan closed without it: recorded 2 November 2026; four defects recorded as queued Found lines in the notes reached the Found queue of no repository, which is the only record the next plan must answer. Lessons 407 and 417 (19 and 20 October 2026) made the manager write a `Judged N:` line before the next send and then wanted five named parts; step 58 of the redesign plan removed that gate because a line could not show a judgement was sound.
- The ask it states: Doctrine section 0e rule 2 (the manager's part is kept where a status cannot rewrite it)
- Today: gone as code; the text stands at `doctrine/plans.md:151` to `:165` and `doctrine/hub.md:576`. Live, Found lines are filed in the list by the landing: `/home/user/noahjefferson/.claude/skills/landing/SKILL.md:25` ("Each thing the piece found and left is filed with the list's own tool") and the run script collects each line a report opens with Found (`plans/native/run-page.js:25`). `plans/native/skills/piece-of-work/SKILL.md:30` says a Found line stops nothing. `aim-review.md:42` still names `status/manager.txt` as where the review reads M.
- Missing today: the notes file and its keys, the sort of a Found line as it lands, and the unsorted count printed at a status
- Since 12 November: Q-HUB-534 (report.mjs sorts Found lines by position, so a resend's reports attach sorts to different findings; not placed because the file was retired), P-66 (Found-line keying by step and place, closed as retired); none found that asks for the notes back

### R-5-11. The status names the serving model, from the newest reply

- Did: The status print named the model serving the main thread, read from the `message.model` of the newest main-thread reply and never from a key inside a tool's input; a top-tier id was one carrying fable or mythos. The line was how a switch of tier got decided, because the manager's turns send agents and check results and need no more than a lesser tier. Beside it the stop guard refused the first reply under a plan after the serving model changed to a top-tier id unless its first line named the tier and said whether the work needed it, and a later gate refused the first agent sent on the top tier until such a line was written.
- Spoke or acted: at a status, and at the first reply after a change to a top-tier model
- Hook and function: `report.mjs` `servingModel` and `modelLine`; `stop-guard.mjs`; `hook-dispatch.mjs` `tierGate`
- Told item: none
- Rules: CLAUDE-md-0601#21, diff-never#10
- Why it was built: lesson 434, The manager on the top tier after a switch needed a line that says whether the work does: measured 28 October 2026; the manager's turns ran on the top tier for four hours of execution after a switch although the main thread only sends agents and checks results, and the statement that the tier was not needed reached the record after the work was over. Lesson 459, The tier line was asked for after the turn's calls had run, so the send it exists to price had already gone: recorded 2 November 2026; the review was sent first and the stop guard refused the reply after, so the check was moved to a gate before the send.
- The ask it states: Doctrine section 11b, push work down a tier (enforcement)
- Today: in part. `hook-dispatch.mjs:1078` holds `servingModel`, `hook-dispatch.mjs:1093` `isTopTier`, and `hook-dispatch.mjs:1107` to `:1113` `holdRunTier`, which refuses a new start on the main thread while a top-tier model serves except for the walk and the run script ("RUN WAITS FOR ITS TIER:"); `hook-dispatch.mjs:1120` refuses a send naming a model above sonnet. The text of the old line stands at `doctrine/hub.md:669`. A search of the live `.mjs` files for a status that names the model, and for a reply that must open with a line naming the tier, finds none.
- Missing today: the status line that names the serving model, and the first-reply line that names the tier and says whether the work needs it
- Since 12 November: `plans/research/00-what-was-read.md:50` records the old dispatcher's refusal and `servingModel` as read; none found that asks for the tier line back in a reply

### R-5-12. The review's verdict is its hand-back, read from the agent's own transcript

- Did: A plan with an Order had a Standing review step that followed `aim-review.md`. The review's hand-back was the whole of its report, its first line the verdict: ON-AIM or OFF-AIM, then ROUTE-CLEAR or ROUTE-REFUSED, then `step N` for the hand-back judged and `next M` for the step whose route it read, for example "ON-AIM ROUTE-CLEAR step 12 next 13". The dispatcher read only that first line from the reviewer's own transcript and never from a file, because any agent of the session can write the scratchpad. Anything else was not a verdict and cleared nothing. A wall line that answered no was a reason for OFF-AIM. The status printed one Review line under the pointer, read by the same function the gate used, so the gate and the status could not disagree. A review went stale when the plan was written after it began, a correction was newer, or a step it depended on ended after it began (the After line).
- Spoke or acted: before an agent was sent, at the review gate; at a status
- Hook and function: `report.mjs` `reviewState` and `parseVerdict`; `hook-dispatch.mjs` `reviewGate`
- Told item: none
- Rules: aim-review-md-0001#2, aim-review-md-0001#19, aim-review-md-0001#20, aim-review-md-0001#23, aim-review-md-0001#24, aim-review-md-0001#43, doctrine-plans-md-0001#34, doctrine-plans-md-0001#37
- Why it was built: lesson 421, A step added to a plan after its approval, or put on its Standing line, went with no reading by the owner and no review: recorded 23 October 2026; the approval kept a hash that moves with every amendment, so a step added after approval, or put on the Standing line, was sent with no review of its route; the approval now records the step numbers. Lesson 422 (23 October 2026): a review step edited until it named no file switched the review off for every later step, so the approval records the review step as well. Lesson 424 (26 October 2026): a review was stale at the end of any step in Order, so an After line of the form `N after M` lets the end of a sibling leave it current.
- The ask it states: Doctrine section 0e rules 2, 3 and 13 (a fresh agent clears every move before it goes)
- Today: back in part, as text. `aim-review.md:68` to `:72` holds the form of the verdict ("The hand-back is the whole of the report. Its first line is the verdict:" and "ON-AIM or OFF-AIM, then ROUTE-CLEAR or ROUTE-REFUSED, then `step N` ... and `next M`"), `aim-review.md:147` "Anything else is not a verdict, and clears nothing.", and `aim-review.md:6` still says the dispatcher reads it through `reviewState` and `reviewGate`, which no longer stand. `aim-review.md:180` imports `stepEnds` and `planOrder` from `report.mjs`, which is not in the tree. The checker role is the live stand-in: `plans/native/roles/checker.md:23` makes the first line CHECK PASS or CHECK FAIL with the commit id, and `plans/native/run-page.js:13` reads that first word.
- Missing today: the dispatcher's read of the review's verdict and the gate that refuses a send without a fresh ON-AIM ROUTE-CLEAR naming it, the Review line, and the approval's record of step and review numbers
- Since 12 November: P-255 (loosenings against the approved-plan guard, closed as retired); `plans/research/03-who-does-what.md:189` records that `aim-review.md` names functions that no longer exist; none found that asks for the verdict gate back

### R-5-13. The three ejects and what the pointer made of EJECT

- Did: A step ejected to the plan: it handed back EJECT with what it saw and the files it named, and wrote nothing after. A plan ejected to the program: it closed unfinished and its item returned as ejected with the finding attached and was re-ranked. The program ejected to the owner only for a choice that was the owner's, and that item was parked. A manager note opening with the word Eject closed the pointer only when it named the plan in force by its file name, so a stale line could not close a later plan's pointer, and EJECT was read as a state of its own in the pointer, the status and the page.
- Spoke or acted: at a hand-back that opens EJECT, and at a status
- Hook and function: `report.mjs` (the EJECT state and the Eject note read by the plan's name)
- Told item: none
- Rules: doctrine-plans-md-0751#16, doctrine-plans-md-0751#17, doctrine-plans-md-0751#18, doctrine-plans-md-0751#19
- Why it was built: no lesson number is cited; the plans page gives it as a structure of the redesign plan of 2 November 2026: a step that meets what its text did not foresee goes back to the plan, a plan that cannot finish goes back to the program and does not add gates, and a stale manager line could close a later plan's pointer.
- The ask it states: the structures of the redesign plan of 2 November 2026, the three ejects
- Today: back in a form that fits the run script. `hook-dispatch.mjs:1127` to `:1187` holds `recordEject` (a hand-back that opens EJECT writes the session's eject record), `holdEject` (a new start is refused while the record stands, and the button is refused until the page opens with "## Why it stopped" and its three lines) and `ejectStanding`. `plans/native/running.md:56` says "An eject. When a worker's hand-back opens with the word EJECT, nothing more is sent until a plan is approved at the button." `agent-rules.md:26` holds the step's side. The text of the three ejects stands at `doctrine/plans.md:805`.
- Missing today: the plan-ejects-to-the-program state (the item returning as ejected and re-ranked) as a state the status reads, and the Eject note read by the plan's file name
- Since 12 November: none found that asks for the program-level eject state

### R-5-14. An agent's first call is the Read of the rules, and the first refusal sets no latch

- Did: An agent was sent only the plan's path and a step number. The plan fence refused every call of an agent but its Read of the shared rules, the Read of the approved plan or of the steps file beside it, its return, its `TaskStop` and a progress note or report, until its own transcript held a Read of the rules that was not refused. The first such refusal began "RULES FIRST, NO LATCH:", set no latch, and said the next call was the Read of the rules; a second one latched. A refusal made while the plan file was being re-recorded with no plan in force also set no latch and said to send the same call again. An agent that a Workflow started kept its transcript below `subagents/workflows/<run>/` and was found there.
- Spoke or acted: before an agent's first calls
- Hook and function: `plan-fence.mjs` `rulesFirst`, `rulesWereRead`, `FIRST_REFUSAL`, `RERECORD_MARK`; `report.mjs` `agentFiles`
- Told item: none
- Rules: CLAUDE-md-0601#4, CLAUDE-md-0601#6, doctrine-plans-md-0601#19, doctrine-plans-md-0601#29
- Why it was built: lesson 404 (see R-5-5): the rules every agent follows are one file, an agent is sent only a path and a step, and it met the rules only if it happened to read them; recorded 18 October 2026. Lesson 410, The rules-first fence would have latched every agent at its first call: recorded 19 October 2026; every agent read the plan first because the plan names the rules, so the fence as built would have latched each at its first call, and a Workflow's agents kept transcripts where no reader looked. Lesson 415, The rules-first refusal latched an agent at its very first call: recorded 20 October 2026; the first refusal did not say that the next call was the Read, so an agent told only by its prompt was latched. Lesson 420 (20 October 2026) records that the check read only the first 512 KB of an agent's transcript and a review died at its fourth call.
- The ask it states: Doctrine section 0e rule 13 and rule 14 (the plan fence; a refusal latches)
- Today: gone as a refusal; the reading is asked in words. `plans/native/roles/worker.md:9` and `:11` tell the worker to read the short page first and then the agent rules whole, and `agent-rules.md:5` still says an agent reads the file before anything else. The text stands at `doctrine/hub.md:623` ("The first such refusal sets no latch and says so in its text") and `doctrine/plans.md:657` and `:692`. A search of the live `.mjs` files for `RULES FIRST` and `rulesFirst` finds none.
- Missing today: the refusal of an agent's call before its Read of the rules, and its first-refusal no-latch text
- Since 12 November: P-87 (a case that calls `rulesFirst` with a Bash call; closed as retired); none found that asks for the fence's first-call refusal back

### R-5-15. The plan fence holds each agent to the plan's Files and Commands

- Did: At PreToolUse for every call a subagent made, the plan fence refused a call outside the approved plan: a write outside the Files list and the session scratchpad, and a Bash line unless every segment was a reader or began with an entry of the plan's Commands, and told the agent so. It let through the agent's own return, its own `TaskStop`, and a dispatch of the branch-sweep workflow (R-5-25). Agents were not held by a correction, because the fence held them instead, and not by the doctrine-read gate. The plan was a ceiling, so only a Bash command named in the step's Commands ran.
- Spoke or acted: before a tool call, an agent
- Hook and function: `plan-fence.mjs`, an agent's PreToolUse check; `report.mjs` for the plan in force
- Told item: T-plan-fence-02
- Rules: CLAUDE-md-0301#51, doctrine-plans-md-0151#43, doctrine-plans-md-1051#21, CONFIG-md-0001#51, agent-rules-md-0001#14, plans-seed-template-md-0001#46
- Why it was built: no lesson number is cited on these lines; the old plans page names the rule as Doctrine section 0e rule 13 and the old instruction page says the manager does no work and each agent is held to the plan's Files and Commands. The cause the old pages cite for the ceiling is the measurement of 21 September 2026 given under R-5-31. The baseline (CONFIG.md, 14 refusal sites counted at step 32, 585 lines) names findings P-8, P-48, P-57, P-94, P-99 and P-148 as having changed the file. Lessons 409 (an agent read the whole plan to learn one step, so a steps file holds only Rules, Steps and Commands) and 444 (see R-5-17) are the lessons that shaped what the fence read.
- The ask it states: Doctrine section 0e rule 13 (the main session is a manager; an agent works inside the approved plan)
- Today: gone as a refusal; asked in words. `agent-rules.md:18` holds "Bash runs only a command the step's Commands line names, the git reads among them" and `agent-rules.md:33` "A step that lists its commands runs those, in that order, and nothing else." `plans/native/roles/worker.md:17` holds "Do that step and nothing outside it. If the step seems to need something outside it, stop and say so." The live seed text for the Commands block stands at `plans/seed-template.md:27` and following. The checker reads each commit against the page's Files part (`plans/native/roles/checker.md:38`). Nothing refuses an agent's call.
- Missing today: the refusal itself, the allowlist of readers and Commands entries, the Files check on an agent's write
- Since 12 November: P-57 (a fence that judges an agent's write against a plan's Files: searched, not found, closed as retired), P-94 (the reader allowance and the Commands check), P-148 (the count of rules read in an agent's first message), P-255 (loosenings made against the retired fence), P-209 and P-212 (the baseline's claims and refusal-site counts); none found that asks for the fence back; the checker's judgement of each commit stands in its place

### R-5-16. The shape of an agent's shell line: one command, no variable assignment, no semicolon, no pipe

- Did: The plan fence read an agent's Bash line, split it where a new command starts, and told the agent to rewrite it as one command from the step's Commands with every path written in full, no `cd`, no variable assignment in front, no semicolon, no `&&` and no pipe, and any file read with the Read or Grep tool and written with the Edit or Write tool. A line was opened as a shell opens it: text in single quotes was one word, and text in double quotes opened a command only at a dollar sign with a parenthesis or a backtick.
- Spoke or acted: before a Bash call, an agent
- Hook and function: `plan-fence.mjs` the line-shape check; `reply-guard.mjs` `commandsIn`
- Told item: T-plan-fence-03
- Rules: agent-rules-md-0001#15, plans-seed-template-md-0001#18
- Why it was built: lesson 424, Two name checks forgot within a session ...: recorded 26 October 2026; the opener of a command line was changed so that a backtick pair inside a quoted commit message no longer read as a command and refused the commit (Q-HUB-51), and the fence's refusal now names the character the line opened a command at and says to write the text into a file in the scratchpad. The rule that each line be one command from Commands has no lesson on its lines; the old seed page states it as the rules of the plan.
- The ask it states: Doctrine section 0e rule 13 (the plan fence) and the plan seed's rules of this plan
- Today: told in part, as text. `agent-rules.md:18` holds "one command per call and never joined to another with `&&`, `;` or a pipe." and "Every file is read with the Read or Grep tool, never through Bash." `plans/native/roles/worker.md:18` and `:19` hold the path and script rules. `plans/seed-template.md:11` holds the old line whole. Nothing refuses a pipe, a semicolon or an assignment.
- Missing today: the refusal of a line that is not one command from the Commands, and the opener that reads a line as a shell does
- Since 12 November: none found that asks for the line check back

### R-5-17. The git directory flag and the bare git reads

- Did: The fence stripped the git directory flag and its directory from an agent's line before matching it, so a Commands entry was written bare (`git log` for `git -C <directory> log`) and the agent still wrote `-C` and the directory on its own line. A session launched at the parent folder of several repositories started its shell at the parent, where a bare git line fails, so each git line there carried the flag and the repository's full path. Every git read was bare, with commit ids and plain flags and no format string or percent code, and the fence counted git state reads as `git rev-parse --abbrev-ref HEAD`, `git log`, `git status`, `git diff`, `git show`, `git rev-parse`, a bare `git branch` and `git remote -v`.
- Spoke or acted: before a Bash call, an agent; at the plan check for a Commands entry spelled with the flag
- Hook and function: `plan-fence.mjs` (the flag read away, the format-string refusal); `hook-dispatch.mjs` `commandsGitDirProblem`
- Told item: T-plan-fence-06
- Rules: agent-rules-md-0001#59, plans-seed-template-md-0001#19, plans-seed-template-md-0001#20, plans-seed-template-md-0001#21
- Why it was built: lesson 444, A Commands entry spelled with `git -C` could never match, because the fence strips the flag and its directory from the agent's line and not from the entry: recorded 1 November 2026, measured 31 October; the plan read well, the approval went through and every agent that ran the command was refused for a command the plan appeared to allow. The lesson held the plan to the bare spelling before the button and left the fence as it was.
- The ask it states: the plan seed's rules of this plan, and Doctrine section 0e rule 13
- Today: told in part. `plans/native/roles/worker.md:18` holds "git takes -C and npm takes --prefix", `agent-rules.md:32` holds the list of git reads word for word, and `plans/seed-template.md:11` holds the old line. `push-guard.mjs` tolerates `-C` when parsing a push. The program's own note: P-190 searched for a fence that refuses a git directory flag and found only that `push-guard.mjs` tolerates it.
- Missing today: the strip of the flag before the match and the refusal of a format string; nothing checks a Commands entry for the flag
- Since 12 November: P-79 (a Commands-entry flag match: searched, not found), P-190 (the fence that refuses a git directory flag); none found that asks for it back

### R-5-18. A commit line with a chat link, a trailer or a model name is refused before git runs, and a heredoc is a redirect write

- Did: The plan fence refused an agent's `git commit` line whose text held a chat link, an attribution trailer or a model's name, before git ran, and refused a heredoc written to a file as the redirect write it is, telling the agent to write the file with the Write or Edit tool. The repository's `commit-msg` hook, installed by `branch-guard.mjs`, refused the same in the message at the commit from any thread.
- Spoke or acted: before a Bash call, an agent's commit line or a heredoc redirect; at the commit for the hook
- Hook and function: `plan-fence.mjs` (the commit line check and the redirect rule); `branch-guard.mjs` `commitMsgHook`
- Told item: T-plan-fence-04
- Rules: diff-never#7
- Why it was built: lesson 323, A harness default that nothing overrides is a policy nobody chose, and a link from a public repo to a private chat is a quotation of the whole chat: recorded 18 September 2026; every commit carried the harness's co-author line and a chat link, 365 of 372 commits on one production branch, all 127 of the hub's and 117 of 118 PR descriptions in one repository, for fifty-nine days, and two public histories were rewritten the same afternoon. The old never-rules page adds that an agent committed twice with the attribution trailer naming a model and no hook refused either, because the history scan runs only when a session runs it.
- The ask it states: Doctrine section 9b and the never-rules (0d), the commit message
- Today: back in part. `branch-guard.mjs:293` to `:295` holds the commit-message hook ("a chat link, an attribution trailer or a model's name in it is refused AT the commit, from any thread"). `doctrine/never.md:240` holds the old line. `plans/native/page.md:153` holds "No chat link, model name or trailer goes in a commit or a pull request." The refusal before git runs and the heredoc-as-redirect rule are gone; `doctrine/never.md` says nothing refuses the line before git runs.
- Missing today: the refusal of the commit line before it runs, and the rule that a heredoc written to a file is a redirect write
- Since 12 November: none found that asks for the pre-git refusal back

### R-5-19. A background run is announced first

- Did: The plan fence refused an agent's background run until its progress note, written before the launch, named a label and the output file's full path and carried no time, because no agent reads a clock and the gate and the status read the note's time from the file's write time. Where the command named no output file, the note had to be written again with the path the launch printed, and every other call of that agent was refused meanwhile.
- Spoke or acted: before a Bash call, an agent's background run
- Hook and function: `plan-fence.mjs` `backgroundProblem`
- Told item: T-plan-fence-05
- Rules: doctrine-plans-md-0151#28
- Why it was built: finding Q-HUB-295 (found 7 November 2026): an agent ran twenty-eight minutes on a background run with no progress note, and the main thread answered the status's flag by waiting instead of reading where the agent was. The fix named there was the announcement in the fence, the read of the flagged agent in the status (R-5-3), and the refusal of the wait while an agent is flagged.
- The ask it states: Doctrine section 0e rule 2 and rule 13 (a background run is announced, a flagged agent is read, the wait is refused while one is flagged)
- Today: told in part. `plans/native/roles/worker.md:20` holds "Run commands in the foreground. If a run must be in the background, do not hand back until it has ended and you have read its output." The text stands at `doctrine/plans.md:236`. `agent-rules.md:30` holds "A RUN THAT MAY OUTLAST TEN MINUTES RUNS IN THE BACKGROUND, writing its output to a file in the scratchpad". No code refuses an unannounced run.
- Missing today: the refusal of an agent's background run without a note naming the label and the output file
- Since 12 November: none found

### R-5-20. A red run of an agent's own suite ends the send

- Did: Before a write, an agent whose own suite run had come back red was told that a red run ends the send: write what was seen into the report and the progress note in the scratchpad, hand back FAILED and write nothing else, because the next send starts from the report.
- Spoke or acted: before a write, an agent whose own suite run was red
- Hook and function: `plan-fence.mjs` (the red-run check)
- Told item: T-plan-fence-07
- Rules: none
- Why it was built: lesson 483, A plan's end is not the goal and a run past its price is a defect and not an outcome: recorded 10 November 2026; four waves ran thirteen, seventeen, fourteen and thirty-two sends against six, seven, seven and twenty priced, and five of the six sends of one wave that came back not done were one-line fixes the agent itself named, each costing a review and a second send. The change was that an agent repairs its own red check once, in a file it wrote in the send, and a second red check ends the step.
- The ask it states: the agent rules' line on a red check, and the cost rule that a run past its price is a defect
- Today: back in part, as text. `agent-rules.md:25` holds "A RED CHECK IS REPAIRED ONCE BY THE AGENT THAT MADE IT, OR IT ENDS THE STEP." and the words that a second red check hands back FAILED naming it and writes nothing more. The refusal of a write after a red run is not live.
- Missing today: the refusal of a write after a red run
- Since 12 November: none found

### R-5-21. A guard edited without a whole suite run is told to run it before the commit

- Did: Before a commit by an agent that had edited a guard, the fence said to run the suite file once with no switch, read it whole and commit only when every case passed, because a run of the new cases by name leaves an existing case that asserts on the changed text stale until the runner finds it.
- Spoke or acted: before a commit, an agent that edited a guard
- Hook and function: `plan-fence.mjs` (the whole-suite check before a commit)
- Told item: T-plan-fence-08
- Rules: none
- Why it was built: lesson 463, A run of the cases alone was reported as the whole suite for nine hours, because its last line did not say the plants were not run: recorded 2 November 2026; a step ran the suite with no flag, which runs the cases and no plants, and the plan's closing still spoke of a full run until the plants were first run about nine hours later. Lesson 413 (19 October 2026) records that the plants run in full for an edit of one gate and a flag narrows them to the files touched, with the full run kept as the gate.
- The ask it states: the plan fence's rule on a guard edit, with Doctrine section 0g (verify once over the integrated change)
- Today: told in part. `/home/user/noahjefferson/.claude/skills/landing/SKILL.md:20` holds "Where code changed, run the suite as well. The suite is the cases and every planted failure, as two commands in the foreground ... A change to a guard file ... runs both before a push." `plans/native/skills/piece-of-work/SKILL.md:23` holds the step rule for a file the suite covers.
- Missing today: the refusal of a commit before a whole run
- Since 12 November: none found

### R-5-22. A review step writes nothing outside the session scratchpad

- Did: Before a write, an agent sent for the plan's review step, which the approval recorded, was told that a review changes nothing outside the session scratchpad whatever the plan's Files list allowed. The review's only shell lines were one `node` command on the review's script under the scratchpad and a single git read the agent rules list, the git reads bare, each line one command.
- Spoke or acted: before a write, a review step's agent
- Hook and function: `plan-fence.mjs` (the review-step branch), with the approval's record of the review step in `approved-plan-guard.mjs`
- Told item: T-plan-fence-10
- Rules: plans-seed-template-md-0001#104
- Why it was built: lesson 422, A review step could be edited until its text named no review file ...: recorded 23 October 2026; the review gate's whole force rested on a property of the step's words, and the approval now records which steps are review steps. Lesson 464 (2 November 2026): twenty-three reviews of one Standing step wrote one report file and only the last survived, so the review writes `step-N-review-K.txt`.
- The ask it states: Doctrine section 0e rule 13 (a review step), and the seed's review-step block
- Today: told in part. `plans/native/roles/checker.md:13` holds "You did none of the work you judge, and you change nothing: no edit, no write, no commit, no push." and `:20` holds the scratchpad-only rule for a file the check needs. `agent-rules.md:23` holds the review's record name. `plans/seed-template.md:75` holds the old block.
- Missing today: the refusal of a write by a review agent outside the scratchpad
- Since 12 November: none found

### R-5-23. After a restart the plan mode is not the plan's, and an agent's first call says so

- Did: After a compaction or a resume put the harness back in plan mode with the plan already approved, each agent's first call carried the fence's added-context line, naming the approval's time in California time and saying that a restart brought this plan mode back, that the approved plan was in force, that the harness's read-only notice was no stop for the step, and that a call the harness itself refused ended the step REFUSED with the harness's words.
- Spoke or acted: at an agent's first call after a restart's plan mode
- Hook and function: `plan-fence.mjs` `restartContext`
- Told item: T-plan-fence-11
- Rules: doctrine-plans-md-0301#20
- Why it was built: lesson 475, A plan mode the harness restarts held an approved plan with no way out: recorded 7 November 2026; a compaction at 09:07 on 6 November brought the harness back in plan mode with the plan approved, and the mode reached every agent the session sent, so the one step sent ended REFUSED after its first call and the plan stood approved and unfinished until it was replaced. The finding Q-HUB-304 says whether the line moves an agent past the harness's notice could be shown only by an agent sent under a restored plan mode, and where it does not the fence is not the fix.
- The ask it states: Doctrine section 0e rule 4 (a plan is never put to the button twice and a plan mode begun at a restart is not the plan's)
- Today: told in part. `plans/native/roles/worker.md:23` and `:26` hold the refusal-is-an-instruction rule and the DONE, FAILED, REFUSED or EJECT report word. The text stands at `doctrine/plans.md:357` to `:362`. No live code adds a line to an agent's first call.
- Missing today: the context line to an agent at its first call after a restart
- Since 12 November: P-345 (an item about the added-context line; closed because `plan-fence.mjs` is retired and absent); none found that asks for the line back

### R-5-24. A call a gate must see goes in a turn of its own

- Did: Before a call whose result a gate had to see, the fence and the gates that read an earlier call told the session that a call a gate must see goes in a turn of its own, because a call and its result sent in the same turn were not yet in the transcript the gate read, so a Read or a note sent beside the call the gate judged was not seen and the call was refused as unread.
- Spoke or acted: before a call whose result a gate must see
- Hook and function: `hook-dispatch.mjs` and `plan-fence.mjs` refusal words (Q-HUB-327)
- Told item: T-plan-fence-12
- Rules: none
- Why it was built: finding Q-HUB-327 (found 8 November 2026, filed in step 118): a tool result returned in the same assistant turn is not yet in the transcript when a later tool's hook in that turn runs, on the main thread and in an agent alike, so the exit's hook did not see a search sent beside it and the fence refused three agents' launches and reports sent beside their notes.
- The ask it states: the line of the plans page under the manager rule (Doctrine section 0e rule 13)
- Today: gone; the text stands. `doctrine/plans.md:594` to `:599` holds "A call a gate must see goes in a turn of its own: a tool result returned in the same assistant turn is not yet in the transcript when a later call's hook in that turn runs". No live line tells an agent.
- Missing today: the refusal words that name this rule
- Since 12 November: none found

### R-5-25. The one dispatch of the branch-sweep workflow the fence passes

- Did: The plan fence passed an agent's call of the connector's run-trigger tool only when the method was `run_workflow`, the workflow was `branch-sweep.yml`, the repository was one the session held, and the text of the step the agent was sent for named `branch-sweep.yml`. Every other run-trigger call, workflow and connector write was refused, and the main thread's fence and plan mode still refused the tool.
- Spoke or acted: before a tool call, an agent's dispatch
- Hook and function: `plan-fence.mjs` (the run-trigger branch)
- Told item: none
- Rules: CLAUDE-md-0001#60
- Why it was built: lesson 453, The one route the hub names for removing session branches was refused by the fence for every actor, so the fence passes that one dispatch: recorded 1 November 2026; the hub's instructions named a dispatch of the branch-sweep workflow as the one route to removing a session's branches, yet the plan fence, the manager fence and plan mode's reader list each refused the tool, so no actor could take the route and a session branch stayed on the remote. The conflict was put once and settled by passing that one dispatch and nothing wider.
- The ask it states: the hub instruction's rule on removing session branches, with Q-HUB-119
- Today: gone as code; the text stands. `doctrine/hub.md:130` holds "**The plan fence passes this one dispatch now:** an". The fence is not in the tree.
- Missing today: the passing of exactly this dispatch from a step that names the workflow
- Since 12 November: none found

### R-5-26. The plan seed prints the plan with the record in it, and its standing text

- Did: At the entry to plan mode the dispatcher ran `plan-seed.mjs` once and printed a plan whose every line was read from a file at that time: the item's entry and its own dependency line, the goals, the rules version, the standing text from `plans/seed-template.md`, the open found keys and the movable reads marked. The print began at a line of equals signs; the writer filled each angle-bracket placeholder, deleted the header and kept the rest. The standing text was edited by hand and read by the seed, each block opening with a line of two at-signs and its name, and a word in curly braces was filled at print time (HUB, ITEM, TAKEUP, CLOSE, REVIEW, NEXTP, NEXTQ, NEXTL, TRANSCRIPT, REVIEWFILE, PUTRIGHT, LANDING, TAKEUPLANDING, and in a batch FINDKEYS, LANDSTEP, FIRSTGROUP, LASTGROUP, GUARDFILES, LANDEST and CHECKS, and in every print PRICED, ORDERN, OVER, FILESTEPS and ROUNDNOTE). The blocks take-up-new and landing-round were the take-up of a plan with no entry and the landing of every round but the last. Nothing above the first block was printed.
- Spoke or acted: at the entry to plan mode
- Hook and function: `plan-seed.mjs` `--item`; `hook-dispatch.mjs` entry to plan mode
- Told item: T-plan-seed-01
- Rules: CLAUDE-md-1201#22, plans-seed-template-md-0001#1, plans-seed-template-md-0001#2, plans-seed-template-md-0001#3, plans-seed-template-md-0001#4, plans-seed-template-md-0001#5, plans-seed-template-md-0001#6, plans-seed-template-md-0001#7, plans-seed-template-md-0001#8
- Why it was built: lesson 472, A plan typed from memory of the record reached its review with facts the record already held: recorded 5 November 2026; two plans were written from memory while every fact sat in a file, one took a dependency line from the entry above the item's own and left the filing out of its close, the other carried a remote head as a fact after another session had moved it, and each miss cost a review and two a second press of the button. Lesson 480, A plan is drafted in its optimized shape from the sources it is typed from, and is never reshaped afterwards: recorded 9 November 2026; the seed's print put every step after the one before it, so the plan was reshaped by hand at the top tier and four messages asked for optimization before the sources were changed.
- The ask it states: Doctrine section 0e rule 4 and the planning procedure of the plans page (what is, read from the record)
- Today: back in part, as text. `plans/seed-template.md:3` holds "The owner edits these words and `plan-seed.mjs` reads them: each block opens with a line of two at-signs and its name", and the blocks stand whole from `plans/seed-template.md:5`. `program.mjs:35` keeps the program's entry reader "copied from plan-seed.mjs". `plans/native/skills/piece-of-work/SKILL.md:8` gives the page's five parts. Nothing prints a plan from the record.
- Missing today: the print of the item's entry, the goals, the dependency line, the found keys and the movable reads, and the filling of the curly-brace words
- Since 12 November: Q-HUB-520 and Q-HUB-524 (fixes to the seed template and the landing command, filed after the rebuild and placed on `plans/seed-template.md` and `plan-land.mjs`); lesson 483 names the seed's cost line; none found that asks for the print back

### R-5-27. The seed's Asked section in the session's own words, and its steps

- Did: The printed plan asked the writer to put what had been asked in the session's own words, sharing no run of eight words with any message typed to the session, and said the plan guard refused a line that did. It printed each step as "<the item's step N, one result>. <Repository>, one agent. Facts: ... Do: ... Observe: ... Kill: ..." so each step carried the asks and facts it depended on, the exact actions, the observation that means done and what ends it.
- Spoke or acted: at the entry to plan mode
- Hook and function: `plan-seed.mjs` (the Asked block and the steps block); `plan-guard.mjs` (the eight-word check)
- Told item: T-plan-seed-02, T-plan-seed-03
- Rules: none
- Why it was built: lesson 379, Do what the owner asked, and nothing more: recorded 2 October 2026; asked for a time-zone conversion a session also changed the time format and widened the doctrine text, and the plan written to put the rule in place carried the messages verbatim as its scope; the gate is that a plan needs an Asked section in the session's own words. Lesson 429, A step that does not say what its report must hold gets a story back: reports of fifty lines were read whole to find six figures and the caveats sat inside the prose. The step as a list that cannot be done wrong has no lesson on its lines; the old plans page records it as the redesign plan's structure with a repair of a red check once.
- The ask it states: Doctrine section 0f and 0e (the Asked section in the session's own words; every step carries Facts, Do, Observe and Kill)
- Today: told in part. `doctrine/never.md:162` to `:166` holds the Asked rule and "Gated twice", `plans/native/page.md:29` holds "Do what was asked and nothing more.", `plans/native/page.md:152` holds the never-quote rule, and `plans/native/skills/piece-of-work/SKILL.md:19` gives the step as "a list that cannot be done wrong". The Facts, Do, Observe and Kill labels are asked in `agent-rules.md:22` and are not printed into a plan.
- Missing today: the printed step form and the refusal of a line sharing eight words with a message
- Since 12 November: P-123 (the eight-word limit: the page is back and the guard is a shell that refuses nothing); none found that asks for the print back

### R-5-28. The seed's "what is", "looked up", "whole app" and "leaves open" sections, and the movable reads

- Did: The printed plan asked for a What is part in which each bullet quoted, in double quotes, twelve characters or more of a line of a file it named, read after the newest compaction; a Looked up part with each file read and what it showed in one line of more than twenty characters; each route the plan could have taken and did not, and why; and what the plan left open and why. The reads another session can move, such as a remote head, were printed with the time of the read in California time, each marked, so a step read it again at the time of use.
- Spoke or acted: at the entry to plan mode
- Hook and function: `plan-seed.mjs` (the sections and the movable reads); `plan-guard.mjs` `whatIsProblem` and `readAfterCompactionProblem`
- Told item: T-plan-seed-04, T-plan-seed-06, T-plan-seed-07
- Rules: none
- Why it was built: lesson 458, A plan written from a compaction summary passed the plan gate, because it checked that a quote existed and never that the file was read; and no plan priced its run: recorded 2 November 2026; a plan was written from a summary without the sweep's code being read, every check passed it, and the top tier was switched on for the plan to be redone. Lesson 472 (see R-5-26): a fact another session can move is marked so that the step reads it at the time of use.
- The ask it states: the planning procedure of the plans page (what is, read from the record, never remembered) and Doctrine section 0e rule 4
- Today: gone as a print; asked in part by a page. `plans/native/skills/piece-of-work/SKILL.md:40` holds the part headed What was considered: for each of six looks what was opened or tried and what it showed, and "An entry with nothing opened or tried says not looked at, in those words."; `plans/native/roles/checker.md:33` makes the checker's own six looks. No live line asks for a quote of twelve characters or marks a movable read.
- Missing today: the quote check against a file read after a compaction, and the marking and re-read of a movable read
- Since 12 November: none found that asks for them back

### R-5-29. The seed's cost section, priced sends and the two pushes

- Did: The printed plan said each of the N steps ran on the sonnet tier with one agent for each, a review was sent at the plan's first send, two pushes were made, and left the main thread's tier for the writing and for the management to the writer. The rules of the plan held a line `Sends priced: N`, the dispatcher refused a send past it and printed the count at each prompt, and raising N needed the button.
- Spoke or acted: at the entry to plan mode, and before each send
- Hook and function: `plan-seed.mjs` (the cost block, PRICED); `hook-dispatch.mjs` the dispatch gate's count; `plan-guard.mjs` `costProblem`
- Told item: T-plan-seed-05
- Rules: none
- Why it was built: lesson 425, A plan written to the last plan's shape and not to the work's cost: measured 28 October 2026; an integration step ran fifty-three walks across five rounds and took five hours and eight minutes, and the plan written next copied that shape and was stopped before its first step at ten to fifteen agent hours. Lesson 458 (see R-5-28) asks a plan for a Cost section. Lesson 483 (see R-5-20): a price nothing refuses past is a forecast.
- The ask it states: Doctrine section 0e (a plan that sends agents prices its run) and the cost rule of lesson 425
- Today: told in part. `plans/native/page.md:54` holds the cost part of a page: how many agents, on which tier, and about how long, `plans/native/page.md:33` that the cheapest tier does the work, and `plans/native/page.md:25` that a cost is said as agents, tiers and time. Nothing counts sends or refuses one past a price.
- Missing today: the priced-sends line and the refusal of a send past it
- Since 12 November: none found that asks for the send count back

### R-5-30. The seed's item switch, the batch of open findings and the rounds

- Did: The seed took an item the session named, a program key or the word `new` for work with no entry yet (printing the entry's form under the next free key), and printed the hub's open findings as one plan grouped by the file each named (`--batch`), with `--rounds` one to five printing that many waves as rounds of one plan. A finding's last line of four kinds decided: Fix in grouped it by its files, Put right already and Not the repository's left it out, Not placed got no step. On a bad switch it refused with the key and the next free key. The plan's shape was printed and no gate refused a plan for the shape itself.
- Spoke or acted: at the entry to plan mode, and on a refusal of a bad switch
- Hook and function: `plan-seed.mjs` `--item`, `--batch`, `--rounds`; `hook-dispatch.mjs` reading the item and rounds from the manager notes
- Told item: T-plan-seed-08
- Rules: CLAUDE-md-1201#23, doctrine-plans-md-0301#37, doctrine-plans-md-0301#38, doctrine-plans-md-0301#57
- Why it was built: lesson 473, A filed finding carries its judgement and is worked in a batch printed from the record, never planned again one at a time: recorded 6 November 2026; the next ranked item was worked as a plan of its own with eleven agents, seven of them reviews, and two pushes for one hub item whose fix its found file already stated, and the one-item print named an item that belonged to a repository the session did not hold. Finding Q-HUB-404 (9 November 2026): the seed printed was for the program's next open item while the work had no entry, so nothing gave the dispatcher the item to seed.
- The ask it states: Doctrine section 0e rule 4 and the plans page on the shape a plan arrives in
- Today: gone as code; the text stands. `doctrine/plans.md:408` to `:416` holds "The plan is typed from the seed's print, `node plan-seed.mjs --item <key or next>`" and `:446` "No gate refuses a plan for this shape itself". Live, `node program.mjs claim`, `file`, `done`, `measure`, `lesson`, `count` and `stands` stand (`program.mjs:9` to `:15`), and `plans/native/skills/piece-of-work/SKILL.md:41` gives a page its Lands part.
- Missing today: the batch print grouped by file, the rounds, and the item switch
- Since 12 November: none found that asks for the batch print back

### R-5-31. The plan-scope check: a watcher judges each diff against the messages typed to the session

- Did: An approved plan was a ceiling, and a session could not watch itself. The check printed the messages typed to the session, never copied into the record, and had a subagent read the plan by its path and never a summary and judge the diff against those messages: every change something that was asked and nothing more. The repository named its plan in `.claude/PLAN`; the verdict landed in `.plan-scope` carrying the plan's hash and the hash of the diff it judged, and the gate refused when either moved. A verdict that did not begin IN-SCOPE could not mint a passing record. It printed the plan's own scope on every run, pass or fail. With no plan in force it passed with a printed line. It refused with a message when no verdict was recorded, when the judge read only part of the diff, and when a verdict or finding repeated a run of eight or more words from a message.
- Spoke or acted: at a commit and at a push
- Hook and function: `plan-scope-check.mjs` (`--record`, the printed scope, the hashes)
- Told item: T-plan-scope-check-01, T-plan-scope-check-02, T-plan-scope-check-03, T-plan-scope-check-04
- Rules: CLAUDE-md-1201#4, CLAUDE-md-1201#5, CLAUDE-md-1201#6, CLAUDE-md-1201#7, CLAUDE-md-1201#8, CLAUDE-md-1201#9, diff-never#6
- Why it was built: lesson 379 (see R-5-27) names this check as one of the two gates for doing what was asked and nothing more. The old instruction page gives the measurement of 21 September 2026 in the Jefferson photography repository: an approved plan naming five items and a Files list also shipped a 183-line committed walk the plan said should stay in the scratchpad, a new gate in that repository's own commit chain, seven rewritten scope declarations and a decision-record edit, none approved, all pushed, and the plan file was never re-opened across the whole run. A summary is the drifted paraphrase, so a subagent reads the plan by its path.
- The ask it states: Doctrine section 0f, do what was asked and nothing more
- Today: gone as a check; the shell stands. `plan-scope-check.mjs:8` prints "The plan-scope check was retired on 12 November 2026; this passes." and exits 0 for any arguments (`:9`). Live words: `plans/native/page.md:29` ("Do what was asked and nothing more.") and `doctrine/never.md:162` to `:166` (the text of "Gated twice"). The scope is read by the checker against the page's Files part (`plans/native/roles/checker.md:38`) and the typed messages (`:18`).
- Missing today: the watcher's judgement of each diff against the typed messages, the plan and diff hashes, the refusals for no verdict and for a partly read diff, and the refusal of a verdict that repeats a run of words from a typed message
- Since 12 November: P-61 (a plan hash: not found), P-81 (a print of messages by a scope check: none found), P-91 (an ok line on a missing pointer: none found), P-123 (the eight-word limit) and Q-HUB-587 (the commit hook should stop calling the retired check, or a page says why it is kept); none found that asks for the watcher back

### R-5-32. The plan-scope check is not in the shared CI gates, and its door is the local commit chain

- Did: The check was deliberately not in `hub-gates.yml`, because every other gate read committed content and this one read the state of a live session, and `.claude/PLAN` was untracked, so on a runner it would always find no plan and always pass. Its door was the local commit chain, `also=tools/plan-scope-check.mjs` in `.branch-guard` through a repository-local shim. It was wired in the Jefferson photography repository, and every other sibling owed the `also=` line. The baseline listed the file at 426 lines with findings P-61, P-81 and P-91.
- Spoke or acted: at a commit, in the local commit chain
- Hook and function: `plan-scope-check.mjs` and the `also=` line of `.branch-guard`
- Told item: none
- Rules: CLAUDE-md-1201#10, CONFIG-md-0001#80
- Why it was built: no lesson is cited; the old instruction page gives the reason in its own words: a gate that cannot fire and is advertised in the file that answers which gates a repository runs is the state the whole family's gate history records, and a sibling without the `also=` line has the rule and not the refusal. `REPOS.md:306` to `:308` records that the Jefferson photography repository is where the check was measured and first wired on 21 September 2026.
- The ask it states: Doctrine section 0f and the hub gates page
- Today: back in part, as a name. `.branch-guard` names `plan-scope-check.mjs` as an also check (`plans/research/02-what-is-held.md:83`), `REPOS.md:298` lists it in the Jefferson photography commit chain, and `guard-cases/dispatch.mjs:426` holds a case saying the shell prints its one line and exits 0. The reason for keeping CI out stands at `doctrine/hub.md:1238`.
- Missing today: the check's own refusal; the commit chain calls a shell that always passes
- Since 12 November: Q-HUB-587 (the commit hook stops calling the retired check, or a page says why the line is kept); none found that settles it

### R-5-33. The landing command's read-back of the push and its refusal at a conflicting rebase

- Did: The landing command's push verb fetched the remote's main, rebased the commits on top, pushed main as a fast-forward and never forced, read the remote's heads and pulled the live clone (the take-up's push passed no clone switch and pulled nothing). On a refusal after the push it printed that the push was not read back: the remote's main was X and the local head was Y. On a conflict at the rebase it ended the rebase with `git rebase --abort`, pushed nothing and printed the files. Where the verb named a conflict in `PROGRAM.md` alone, the step ran the fetch and the rebase itself, resolved the conflict as the rules of the plan said and ran the verb again; any other refusal ended the step EJECT with the verb's lines, no force and no second try.
- Spoke or acted: at the landing, after a push and at the rebase
- Hook and function: `plan-land.mjs` push verb
- Told item: T-plan-land-01, T-plan-land-02
- Rules: plans-seed-template-md-0001#49, plans-seed-template-md-0001#50, plans-seed-template-md-0001#56
- Why it was built: lesson 451, A plan drafted with a push, a remote read and a clone pull in every step copied the last plan's shape: recorded 1 November 2026; a first draft of thirteen steps each ended with a commit, a push, a read of the remote and a pull of the clone, and the second draft had eight steps and two pushes, saving eleven pushes, eleven CI runs and eleven remote reads. Lesson 482, A pull of the gates' clone inside a running plan changes the gates under its running steps: recorded 9 November 2026; the take-up's last act pulled the clone to the newest main while build steps ran beside it and from that minute no file of the app or the hub could be written, so the pull comes before the plan's other steps or is the close's last act.
- The ask it states: the seed's landing and take-up landing blocks (Doctrine section 0e, one landing where one is enough)
- Today: told in part. `/home/user/noahjefferson/.claude/skills/landing/SKILL.md:8` to `:10` holds the fetch and the rebase onto the remote's main and `:23` the read of the remote's head immediately before the push ("If it has moved since the fetch of step 1, do not push: fetch, rebase and ask for the checker again"); `:24` holds "Read the remote's head. A push is not a release". `plans/seed-template.md:57` holds the old push block. The one-command push, the abort on a conflict and the pull of the clone as a verb are not live; `push-guard.mjs` guards the push.
- Missing today: the abort of a conflicting rebase by the tool, the PROGRAM.md-only conflict route, and the printed "PUSH NOT READ BACK" line
- Since 12 November: Q-HUB-520 and Q-HUB-524 (the template writes the manifest before each proof; the proof for the checks alone reads the files a manifest lists as added); none found that asks for the verb back

### R-5-34. The landing command's prove and commit verbs, the manifest and the take-up and close steps

- Did: The landing of a plan's file steps was one command run as node with the file, a verb and a manifest switch. The prove verb ran the dry listings, the suite, the plants of each edited file and the seven checks, exited 0 only where every stage passed, and counted a stale plant its dry listing named as a failure, so a stale plant was moved before it ran. The commit verb made one commit for each manifest entry in order with only its files, and refused with nothing committed a message of more than one line or holding a link, a model's name or a trailer line, a listed file with no change, and a changed file no entry listed. The take-up, the take-up of work with no entry, the batch take-up (the claim verb, which set the items planned and refused a non-open entry), the close (the measure verb writing one close entry under the measure item with every figure copied from the print) and the round landing were steps that ran prove for the checks alone once and wrote a manifest in the scratchpad, then ran the commit verb. A verb that refused printed each cause and exited non-zero, and the step read that print and did what it named. Landing, claim, filing and close were each made by a command and not by a shell line doing what a verb does.
- Spoke or acted: at the landing, the take-up and the close of a plan
- Hook and function: `plan-land.mjs` `prove`, `commit`; `program.mjs` `claim`, `file`, `done`, `measure`, `lesson`
- Told item: none
- Rules: CLAUDE-md-1201#24, plans-seed-template-md-0001#42, plans-seed-template-md-0001#43, plans-seed-template-md-0001#64, plans-seed-template-md-0001#73, plans-seed-template-md-0001#80, plans-seed-template-md-0001#95, plans-seed-template-md-0001#118, plans-seed-template-md-0001#127, plans-seed-template-md-0001#128, plans-seed-template-md-0001#134, plans-seed-template-md-0001#139, plans-seed-template-md-0001#144, plans-seed-template-md-0001#147
- Why it was built: lesson 451 (see R-5-33): the shape of a landing was copied from the last plan's. Lesson 463 (see R-5-21) and lesson 413 (19 October 2026, the plants ran in full for an edit that touched one gate, so a flag narrows them to the files a commit touches and the full run stays the gate) shaped the prove verb. Lesson 425 (28 October 2026): every check runs once, on what changed, in the last step. The old seed page gives the reason for the verbs as the close having come out written differently each time, which `program.mjs:3` to `:6` repeats for its five verbs.
- The ask it states: the seed's landing, take-up, close and round blocks (Doctrine section 0e, the shape a plan arrives in)
- Today: back in part. The program's verbs stand in `program.mjs:9` to `:15` (`claim`, `file`, `done`, `measure`, `lesson`, `count`, `stands`). The hub's landing is written as a procedure of nine steps in `/home/user/noahjefferson/.claude/skills/landing/SKILL.md:6` to `:26` (fetch and rebase, the eight checks, the suite where code changed, the commit, the checker, the push and the read, the filing at `:25`, the close of items and the page of where the work stands at `:26`). `plans/seed-template.md:63` and `:84` hold the old blocks as text. The prove and commit verbs, the manifest and the refusals of a bad message or an unlisted file are not live.
- Missing today: one command that proves every stage and exits 0 only where all passed, the one-commit-for-each-entry commit with its refusals, and the stale-plant count as a failure
- Since 12 November: Q-HUB-520 and Q-HUB-524 (see R-5-33); `plans/research/04-what-proves-it.md:68` to `:71` records the verbs and that `plan-land.mjs` is listed as retired and not in the checkout; none found that asks for the verbs back
