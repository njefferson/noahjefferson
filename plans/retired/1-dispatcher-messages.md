# What the dispatcher did at a message, a start, a compaction and a change of model

Entries gathered on 30 November 2026 from the ledger of 14 November, the old pages in the folder named archive, the lessons each entry cites and the live tree. They judge nothing. The ledger's verdicts are of 14 November and the dispatcher has been built again since, so each Today line is read from the live tree.

### R-1-1. The reminder at the head of each message

- Did: At every message typed in the session the dispatcher put a reminder at the head of the turn. It said the message was a typed one, that the session was to reply to every point in it before any tool call, and it carried the rules of telling the owner first, during and at the end of the work. The ledger's old page of handoff calls it the UserPromptSubmit reminder and says it injected rules 1, 2 and 4 on each message.
- Spoke or acted: at each message, as the event UserPromptSubmit fired
- Hook and function: `hook-dispatch.mjs`, the UserPromptSubmit handler; no function is named by the old pages
- Told item: T-hook-dispatch-01
- Rules: HANDOFF-md-0151#24
- Why it was built: lesson 370, A session launched above the repos runs none of their hooks, and every rule then rests on memory: measured on 28 September 2026, a session attached to two repositories and started in their parent folder ran none of their hooks; of 543 Stop events each ran only the environment's own git check, and the session proposed a plan with none of the five required sections, worked for long stretches with no status, asked questions the record had ranked, searched the owner's whole Drive and told the owner a private folder could not be read without trying the download it had. The lesson names the dispatcher, and the reminder is the eighth of the gates the handoff page lists after it.
- The ask it states: Doctrine section 0e rule 1 and rule 4 (tell in the first line, during and at the end; talk first) and the old page's note that the rule was enforced by the dispatcher's reminder and the rest by judgement
- Today: gone. On a message the dispatcher prints one line and files the typed message: `hook-dispatch.mjs:1447` to `:1448`, "if (event === 'UserPromptSubmit') { process.stdout.write(`${PAGE_LINE}\n`);", where `PAGE_LINE` at `:92` begins "HOW WORK GOES HERE: the short page". The words about replying to every point are not printed. The nearest live text is `plans/native/page.md:33`, "A question from the owner gets an answer and nothing else."
- Missing today: the head of the reminder, and the order that every point of a message is answered before the first tool call; nothing prints it and nothing refuses a call for it
- Since 12 November: Q-HUB-257 (the prompt print and the permission mode); none found that names the reminder's head

### R-1-2. The first line and the end of a reply

- Did: The reminder told the session what the first line of a reply says: what it is doing now, and for a stop the words "Stopping here" and then paused or finished. It told the end of the reply: done, not done, found and not fixed, what is open for the owner as decisions only, and the state line in its fixed forms, with the ban on "waiting on you" and on saying nothing is open for a pause. The doctrine's rule 1 adds that each step says what it is and what it found, and that process noise with no finding is not telling.
- Spoke or acted: at each message
- Hook and function: `hook-dispatch.mjs`, the UserPromptSubmit reminder; the stop guard for the check of the reply's form
- Told item: T-hook-dispatch-05, T-hook-dispatch-06
- Rules: doctrine-plans-md-0001#3, doctrine-plans-md-0001#4, doctrine-plans-md-0001#5, doctrine-plans-md-0001#6
- Why it was built: lesson 370, A session launched above the repos runs none of their hooks, and every rule then rests on memory: the same session of 28 September 2026 worked for long stretches with no word to the owner, which is why the doctrine's section 0e was written that day (the old page says it was written from a session that broke every rule below while no hook ran). No other lesson is cited for these four rules; the old page says only that the rest of the rule is judgement.
- The ask it states: Doctrine section 0e rule 1, with the state line that rule 6 fixes
- Today: in part. The live text of the four rules stands on `doctrine/plans.md:12` ("1. **Tell the owner in the first line, during the work, and at the end.**"), and on `doctrine/plans.md:18` ("Process noise with no finding in it is not telling."). The end of a reply is checked in code by the stop guard: `stop-guard.mjs:12` to `:13`, "does not end with a state line: its last line outside fenced blocks that is not empty must open with State: and then say finished, paused or running." `plans/native/page.md:31` says "Report what changed and what it means, in plain words, with the state at the end: finished, paused on what, or running what."
- Missing today: the first-line order (what is being done now and what comes next, and the words "Stopping here" for a stop); the ban on "waiting on you" and on "nothing open" for a pause; the line that asks for found and not fixed and for decisions only, which the live final reply form (a result, not what was done) replaces
- Since 12 November: lesson 481 (a pause on a message is a state the reply says in a fixed line)

### R-1-3. A go-word lifts the hold and sends held work again

- Did: When a message ended with a go-word the dispatcher said so in the line at the message, saying that work held since the last message could be sent again and that the approved plan went on. The list of go-words was go, ok, continue, approved and yes, the word that counted was the message's last word, case and punctuation set aside, and the list was the owner's to extend and never a session's.
- Spoke or acted: at each message and at every tool call, when the newest typed message was read
- Hook and function: `hook-dispatch.mjs`, the correction check and `pending-guard.mjs` for the held sends (`endsWithGoWord` is named for the plan guard)
- Told item: T-hook-dispatch-02
- Rules: CLAUDE-md-0301#41, doctrine-plans-md-0151#35, doctrine-plans-md-0151#36
- Why it was built: no lesson is cited for the go-word list itself. The old page of the plans doctrine says the first version took a go-word only as the whole message, and the owner's own go messages carry words before it, so the word that counts became the last one. Lesson 376, What was read stays written, and a message already sent is answered before the next tool call, is cited for held work being sent again only after a go-word: measured on 1 October 2026, a message sent by the owner waited behind runs of tool calls and a message the queue lost held every call through three turns on 4 October, so the pending guard held calls and printed what was waiting.
- The ask it states: Doctrine section 0e rule 3 (reply to every point in a message)
- Today: back, in code and in text. `hook-dispatch.mjs:313`, "/** The go-words: a typed message whose LAST word is one of these is a go message. The list is fixed. */" and `:316`, "@returns {boolean} true when, case and punctuation set aside, the last word of the text is a go-word." The header at `:24` says "A later message ending with go, ok, continue, approved or yes lifts either". `plans/native/running.md:44`: "A message that ends with a go-word lifts either, and so does an approval at the button. The go-words are go, ok, continue, approved and yes." The text of the old rule stands in `doctrine/plans.md:268` and `:276`.
- Missing today: the line printed at a go-word that says held work may be sent again; the live hold has no held-work file
- Since 12 November: P-58 and Q-HUB-2 (the go-word rule collides with an old checkout), Q-HUB-86 (a bare option number read as a correction)

### R-1-4. The word stop holds everything

- Did: A message that carried the word stop and did not end with a go-word held the main thread and every agent, even a step a review had cleared, and passed only the status command, TaskStop, an agent's own return and a read of the record. The line at the message told the session to answer, say what was running and that it was stopped, and end the turn. The refusal after it repeated that text, named the go-words that lift it, and an agent returned what it had saying it was stopped. In the version of 2 November the word counted anywhere in the message (first, second or last); the rule was later narrowed to the word by itself.
- Spoke or acted: at each message, and at each tool call after a message with the word
- Hook and function: `hook-dispatch.mjs`, `ownerHolds` (rule 3); `pending-guard.mjs` for a waiting message that opened with STOP
- Told item: T-hook-dispatch-03, T-hook-dispatch-22
- Rules: CLAUDE-md-0301#40, doctrine-plans-md-0601#3, doctrine-plans-md-0751#27
- Why it was built: no lesson is cited for the hold. The old page of the plans doctrine says the rule had nothing behind it and was broken four times on 4 October 2026, and that on the same day nine corrections in a row were worked through on the session's own reading of what was meant. Lesson 376 is cited for the pending guard that prints a message the queue has not delivered: on 1 October 2026 a message sat behind long runs of tool calls, and one timed 08:32 held every call through three turns on 4 October.
- The ask it states: Doctrine section 0e rule 3, and the redesign structures of 2 November 2026 ("the word stop holds agents, sends and repository writes while still passing reading, answering, the status, the plan file, the manager notes and the plan check")
- Today: back, narrowed. `hook-dispatch.mjs:18` to `:21`, "1. the typed word: a newest typed message that is the word stop by itself, or has it as a whole sentence, and has no go-word at its end ... holds every call of the main thread and of every agent but a read (and TaskStop on the main thread, an agent's own hand-back);". `plans/native/running.md:44` and `:48` give the same hold, and `:50` lets an agent write its own report under it. The text of the 2 November rule (the word anywhere in a message) stands in `doctrine/plans.md:828` and not as code.
- Missing today: the line printed at the message saying what stopped and to answer and end the turn; the list of go-words in the refusal; the old rule that the word held anywhere in a message, which the live hold narrowed on 22 November 2026
- Since 12 November: P-59, P-60, P-321 and P-541 (the stop word read by its first word, in a message that only discusses it, in an ordinary sentence and in an agent's hand-back); `plans/native/running.md:48` gives the reason of 20 and 22 November 2026

### R-1-5. A correction holds new starts, and a question is answered from the record

- Did: A message that did not end with a go-word was a correction. While it was the newest message the dispatcher held every new start of the main thread, without a latch, and told the session to answer every point of it in the turn and end the turn. What passed was the status command, TaskStop, the entry to plan mode, in plan mode a write of the plan file and the plan check, and a read of the record, so that a question one file answers was answered from the file in the turn it was asked. A review step passed, and so did a step a review cleared that began after the message was typed, so approved work the message did not touch went on without a go-word. A correction aimed at the very step a review cleared was read again by the new reviewer. The refusal named the rule, printed what passed, never quoted a message and set no latch. A task notification, a scheduled message and an agent's hand-back were not owner messages.
- Spoke or acted: at each message, and at each tool call while the correction was the newest message
- Hook and function: `hook-dispatch.mjs`, the correction check, `correctionLifts` and `ownerHolds`; `pending-guard.mjs`; `transcript-tail.mjs` for `isOwnerMessage`
- Told item: T-hook-dispatch-04, T-hook-dispatch-23
- Rules: CLAUDE-md-0301#36, CLAUDE-md-0301#38, CLAUDE-md-0301#39, CLAUDE-md-0301#44, doctrine-plans-md-0151#34, doctrine-plans-md-0151#38, doctrine-plans-md-0151#39, doctrine-plans-md-0151#40, doctrine-plans-md-0151#41, doctrine-plans-md-0151#42, doctrine-plans-md-0151#44, doctrine-plans-md-0151#47, doctrine-plans-md-0601#4
- Why it was built: no lesson is cited for the check itself; the old page says it was broken four times on 4 October 2026 and that nine corrections in a row were worked through on the session's own reading. It records that the check once held reads too, and on 6 October 2026 a question one file answered cost a refusal, a doctrine re-read and a go-word, so reads were let through. Lesson 441, A slash command counted as the person's message and held the session as a correction, because two readers had two tag lists: measured on 31 October 2026, a model switch typed as a slash command was taken by the readers that go through the transcript for the newest message, a message with no go-word is a correction, and so a switch of model held the session; the tag pattern now lives once in `transcript-tail.mjs`. Lesson 376 is cited for held work being sent again only after a go-word.
- The ask it states: Doctrine section 0e rule 3, with rule 14 (a correction refusal sets no latch)
- Today: back, in part. The live hold keeps what a correction holds and what it passes: `hook-dispatch.mjs:22` to `:24`, "a newest typed message with no go-word at its end holds the main thread's new starts (Agent, Task, SendMessage, Workflow, and a write of a file that is neither directly under ~/.claude/plans/ nor in the session scratchpad)", `:26` to `:27` for harness text that sets or lifts nothing ("A task notification, an agent's hand-back, ... a restart notice, a slash command's entry and a system reminder are harness text and set or lift nothing"). `plans/native/running.md:44` and `:46` and `:47` give the hold, the plan-mode entry under it and the button under a stop. `plans/native/page.md:29` and `:33`: "A correction narrows the work." and "A question from the owner gets an answer and nothing else." The old text stands in `doctrine/hub.md:409` to `:429` and `doctrine/plans.md:263` to `:303`.
- Missing today: that a read of the record passes a correction as the manager fence classifies one, since the live hold lets every read pass; the review-step lift (`correctionLifts`), which no live page names; the printed list of what passes in the refusal, and the rule that a refusal never quotes a message
- Since 12 November: P-107, P-126, P-135, P-138, P-231, P-449 and P-492 (the check command and the hold, history reads under a correction, the plan file's write, a bare option number, the stop hook meeting the hold, the plan-mode entry and pasted reports ending as corrections)

### R-1-6. A refusal of the dispatcher itself, and the crash that refuses non-reads

- Did: When the dispatcher itself failed it said so with the error and refused every tool that was not a read until it was fixed. A crashing family guard refused every non-read, and the handoff page lists as required that `--mark`'s outcome reaches the session, that only the hub's own `report.mjs` is exempt from the report clock, and that `--install` keeps the clear-context-on-accept option off.
- Spoke or acted: before a tool call, on any failure of the dispatcher or of a family guard
- Hook and function: `hook-dispatch.mjs`, the PreToolUse handler's catch
- Told item: T-hook-dispatch-08
- Rules: HANDOFF-md-0001#43
- Why it was built: no lesson is cited for the refusal's wording. The handoff page records the fix as made after the first build and names "the push guard's own refusal" as the live shape. Lesson 370 records that a gate planted only in the direction it refuses is half tested, and that a session saw its own gates refuse three reads in plan mode the day they were installed.
- The ask it states: the handoff page's gate 1, "a family guard that crashes refuses every non-read"
- Today: in part. `hook-dispatch.mjs:1411` to `:1413`, "if (o.status !== 0 && !READS.has(tool)) { process.stderr.write(`push-guard.mjs did not run cleanly (${o.error ?? `exit ${o.status}`}); only reads run until it is fixed.\n`);" and `plans/native/running.md:41`. The header at `:58` to `:59` says an error thrown outside the push guard's own refusal passes and the event exits 0. `showClearContextOnPlanAccept` stays off at `hook-dispatch.mjs:110`.
- Missing today: the refusal for a crash of the dispatcher's own code (the live dispatcher lets the call pass); the report-clock exemption and the outcome of `--mark`, whose files are retired
- Since 12 November: none found that names the line

### R-1-7. The tool list printed after a compaction

- Did: At the start a compaction makes, the dispatcher printed a line headed AFTER COMPACTION that said every tool used earlier in the session still exists and each route is to be tried before a limit is reported, followed by a count of each tool used so far. The handoff page lists it as the post-compaction tool list.
- Spoke or acted: at SessionStart with the source compact
- Hook and function: `hook-dispatch.mjs`, compact-brief (the handoff page's gate 7)
- Told item: T-hook-dispatch-09
- Rules: HANDOFF-md-0151#23, HANDOFF-md-0001#42
- Why it was built: lesson 370, A session launched above the repos runs none of their hooks, and every rule then rests on memory: its second finding is that a compaction summary can drop a capability in use, so the tool list has to be printed again after every compaction and not trusted to the summary. The case that the same lesson names is the Drive connector's download, which the session told the owner it did not have, without trying it, and which worked first time.
- The ask it states: the handoff page's gate 7, and the doctrine line of 28 September 2026 on trying every route before reporting a limit
- Today: gone. `hook-dispatch.mjs` prints at a compaction only the line at `:1443`, "TYPED MESSAGES FILED: ... After a compaction the main thread may only read until it has been read whole." Searched `hook-dispatch.mjs`, `session-brief.mjs` and `plans/native/` for the words tool list, census and "used earlier", and none is found.
- Missing today: the count of tools used, and the line that says every earlier tool still exists
- Since 12 November: none found

### R-1-8. The owner's messages printed and filed after a compaction

- Did: After a compaction the dispatcher printed the newest ten of the messages typed since the previous compaction, oldest first, under a heading saying they outrank the summary where the two differ, with the count of the rest and the path of a file that held every one of them, answered or not, whole and in order, written under the session scratchpad. The session was to read the file whole before anything but reading and the status.
- Spoke or acted: at SessionStart with the source compact
- Hook and function: `hook-dispatch.mjs` with `compact-recall.mjs` (`stretchSinceCompaction`, `saveRecall`)
- Told item: T-hook-dispatch-10
- Rules: CLAUDE-md-0751#10
- Why it was built: lesson 376, What was read stays written, and a message already sent is answered first: recorded 1 October 2026, a compaction keeps a paraphrase, so the transcript's messages are printed first and where the summary differs they are right. Lesson 385, The apparatus built to hold the main thread was loaded into the context it holds: measured 5 October 2026, the three prints that came back after a compaction (the whole doctrine, every message since the previous compaction, every lesson title) filled the context that a compaction frees, so the print was cut to the newest ten with a file for the rest. Lesson 416, After a compaction only the newest ten of the owner's messages were in front of the session and nothing said it had been compacted: recorded 20 October 2026, ten of a long run is the summary's own mistake at a smaller size, one compaction's stretch was read by hand from the transcript in three pages and that is where the day's asks were found, and the session went on in its old voice, so every message since the previous compaction is filed and read whole.
- The ask it states: Doctrine section 11e, and the redesign rule that messages outrank the summary
- Today: back, in another form. The dispatcher files every typed message of the session whole at `recall/typed-messages.md` in the scratchpad and keeps it current: `hook-dispatch.mjs:14` and `:1443`, and `plans/native/running.md:64`, "The dispatcher files every typed message of the session, whole and in order". Nothing prints the newest ten. `plans/native/page.md:16` says "a session works from the typed messages and the files as they were written, never from a summary of them."
- Missing today: the print of the newest ten with their count, and the line saying they outrank the summary
- Since 12 November: P-137, P-492, P-494, P-497, P-498 (the number a compaction is given, pasted test reports in the file, the cost of the owed reads, reading replies back); lesson 486 is the page of 30 November that names the record

### R-1-9. The recall gate: the filed messages are read before anything else

- Did: After a compaction the main thread was held to reading and the status, without a latch, until Read results covering every line of the file of the messages had returned after the start. The refusal named the file and said what lifted the hold. It held nothing while the file did not exist, passed TaskStop and passed an agent.
- Spoke or acted: before each tool call after a compaction start
- Hook and function: `hook-dispatch.mjs`, `recallGate`, `markRecallDue`; `compact-recall.mjs`
- Told item: T-hook-dispatch-11
- Rules: CLAUDE-md-0751#14
- Why it was built: lesson 416, After a compaction only the newest ten of the owner's messages were in front of the session and nothing said it had been compacted: recorded 20 October 2026, a print bounds what is shown and a gate bounds what is acted on before the whole has been read; the print of ten had not made the session open the file, and the stretch since the previous compaction was found only by reading the transcript by hand.
- The ask it states: Doctrine section 0e rule 2 (the recall gate) and section 11e
- Today: back, in a new form. `hook-dispatch.mjs:14` to `:16`, "after a compaction the file of the typed messages ... is due as well, where it is there, as far as the lines it held at the compaction (`recallDueLines`; due whole where no count is recorded), and a resume makes nothing due", and the refusal text at `:1045`, "TYPED MESSAGES UNREAD: ... Only reads pass, and TaskStop on the main thread; an agent's calls are not held by it, and it sets no latch." `plans/native/running.md:64`. The old text stands in `doctrine/hub.md:806`.
- Missing today: nothing of the gate; what is missing is the print of ten and the dated notice that the compaction happened (R-1-10)
- Since 12 November: P-494 (a recall file of four pasted test reports cost about a hundred and forty thousand tokens in owed reads), P-137

### R-1-10. The status page is read after a compaction, and the compaction is said

- Did: After a compaction the main thread was held to reads and the status until a Read result on the status page, returned after the due marker and covering the whole file, was in the transcript; nothing was held while the page did not yet exist and the hold set no latch. The line "STATE PAGE GATE" said so. The page carried one line under its updated line saying the session was compacted at a California time, and the first reply after a compaction had to say in its first line that a compaction happened and when. At the owner's first reply after a compaction the dispatcher also printed the line "Compacted at HH:MM California time on DATE. This session's context was replaced by a summary at that time."
- Spoke or acted: at the first message after a compaction and before each tool call until the page was read
- Hook and function: `hook-dispatch.mjs`, `pageGate`, `markPageDue`; `report.mjs`, `markCompacted`; `stop-guard.mjs` for the first line of the reply
- Told item: T-hook-dispatch-12, T-hook-dispatch-13
- Rules: CLAUDE-md-0451#50, CLAUDE-md-0451#51, doctrine-plans-md-0001#44, doctrine-plans-md-0151#8
- Why it was built: lesson 416, After a compaction only the newest ten ... and nothing said it had been compacted: recorded 20 October 2026, the session went on in the voice it had before the compaction, so the owner read a reply written from a summary without being told, and the status page was where the stretch's state was kept. The status page's own rule is Doctrine section 0e rule 2 (a status is the manager's report), which cites lesson 384 and lesson 401 for the status itself.
- The ask it states: Doctrine section 0e rule 2 ("After a compaction the main thread's first read is that page") and rule 14
- Today: gone. The status page and its print (`report.mjs`) are not in the live tree: `git ls-files` lists no `report.mjs`, and `hook-dispatch.mjs` has no `pageGate`. The text stands in `doctrine/hub.md:592`, `:594` and `doctrine/plans.md:166` to `:173`. Nothing says in a reply that a compaction happened; `stop-guard.mjs` was searched for the word compaction and none is found.
- Missing today: the status page, the hold on reading it, the notice with its time and the refusal of a first reply that omits it
- Since 12 November: P-133 and P-495 (the stop guard's compaction line and its repeat check; a first reply refused for a time no print had given)

### R-1-11. The doctrine is due at a start, a resume and a compaction

- Did: At a start, a resume or a compaction the dispatcher printed a line headed DOCTRINE DUE that said how the session started and that until Read results on the doctrine covered every line the main thread could only read and give the status. After a compaction every line was due; after a resume none was due where the transcript already held every line as it stood since the last compaction (the line then began DOCTRINE HELD). The refusal named the lines due. A summary of the file, or another copy, did not count.
- Spoke or acted: at SessionStart, and before each tool call until the read was made
- Hook and function: `doctrine-read-guard.mjs` through `hook-dispatch.mjs`
- Told item: T-hook-dispatch-14
- Rules: CLAUDE-md-0751#10
- Why it was built: lesson 383, After each compaction the doctrine was worked from a summary: measured 2 October 2026, a session ran three compactions in its first twenty-five hours and ten minutes; before the third it had read six lines and fifty-five lines of `DOCTRINE.md` and three sections were written into the file on that reading. Lesson 385, The apparatus built to hold the main thread was loaded into the context it holds: on 5 October 2026 the read was cut to a quarter (lines 15 to 654 of 2494). Lesson 398, The doctrine read after a compaction was cut to a quarter that dropped the rules past section 2: on 14 October 2026 the owner chose the whole file after every compaction, and a resume to owe only what the transcript lacks; the first version counted a Read's lines one short and refused for ever on real transcripts until the count was taken from the harness's own total.
- The ask it states: Doctrine section 11e
- Today: back, with new pages. `hook-dispatch.mjs:12` to `:14`, "0. the read at a start (holdRead): after a start, a clear or a compaction the main thread may only read until the short page, doctrine/never.md and doctrine/hub.md have each been read whole" and `plans/native/running.md:63`: "After a resume the read is due only where the session has not made it since its last start or compaction." The note of 14 November in lessons 383 and 398 says the gate it describes is retired and the doctrine read is now the two pages.
- Missing today: the lessons' titles printed at a startup and the count after a compaction (the brief's part); the line DOCTRINE HELD
- Since 12 November: Q-HUB-29 and P-82 (the doctrine gate's refusal latched and the latch refused the read it names)

### R-1-12. The plan rules gate and the plan seed at the entry to plan mode

- Did: When a call entered plan mode or was made in it, the dispatcher refused until the plan rules page had been read in full since the session started, was compacted or left plan mode (the line headed PLAN RULES GATE). At the entry it also printed once that the plan seed had been written whole to a file of a stated number of lines and had to be read whole with the Read tool, because the harness cuts added context at a cap. The seed was the print of `plan-seed.mjs --item <key or next>`: the item's entry, goals, rules version, standing text, found keys and the reads another session could move, each marked.
- Spoke or acted: at the entry to plan mode and on each call made in plan mode
- Hook and function: `hook-dispatch.mjs` (the plan rules read) with `plan-seed.mjs`
- Told item: T-hook-dispatch-15, T-hook-dispatch-16
- Rules: doctrine-plans-md-0301#36
- Why it was built: the old page cites no lesson for the plan rules gate. The seed's behaviour cites Q-HUB-404 (a number of rounds from one to five) and Q-HUB-434 (the seed run by hand, passed by the manager fence and the plan guard); lesson 458, A plan written from a compaction summary passed the plan gate because it checked that a quote existed and never that the file was read, is cited by the old page for the check that a plan written after a compaction rests on files read since it.
- The ask it states: Doctrine section 11e and section 0e rule 4 (the plan is typed from the seed's print)
- Today: gone. `plan-seed.mjs` is not in the live tree (`program.mjs:35` says its entries were copied from it so that this file stands on nothing retired), `plan-guard.mjs:3` to `:10` is "A SHELL" that refuses only the choice popup and whose check "prints one line saying the plan check is retired", and `hook-dispatch.mjs` was searched for the words seed and rules version and none is found. `plans/seed-template.md` is a page and no print. The text stands in `doctrine/plans.md:408`.
- Missing today: the refusal until the plan rules are read, and the print of the seed at the entry
- Since 12 November: Q-HUB-257 (no line reads a permission mode from the prompt payload, so the seed's print may never fire)

### R-1-13. The plan mode the harness brings back after an approval

- Did: At a start, a resume or a compaction after an approval, where the plan was approved and the plan mode shown was the harness's own restore at a restart, the dispatcher printed a line saying the approval was recorded, the mode shown was not the owner's entry, the plan was in force and the main thread was not held. A publish in that state was refused until a reply said so: that the resume restored plan mode, that the plan was already approved, and that leaving plan mode in the app was the one move.
- Spoke or acted: at SessionStart, and before an Artifact publish
- Hook and function: `hook-dispatch.mjs`, `restoredModeLine`, `restartPublishGate`; `report.mjs`, `restartedPlanMode`
- Told item: T-hook-dispatch-17, T-hook-dispatch-18
- Rules: doctrine-plans-md-0301#22
- Why it was built: lesson 432, Instructions, doctrine and hooks outrank the notices the harness prints: measured three times on one morning, a notice of plan mode printed after the approval had been given was answered with an exit call and the approval needed a second press, and each such miss cost the owner another message. Lesson 460, A publish in the plan mode the harness restored at a resume raised a popup, and nothing had told the owner what it was: measured 1 November 2026 between 05:43 and 05:48 California time, four messages were typed before anything said what the popup was, and the session then put a question instead of explaining and was refused for that. The old page also records that four fixes of this one state were made at four walls before it was stated whole (Q-HUB-305, Q-HUB-303, Q-HUB-304).
- The ask it states: Doctrine section 0e rule 4
- Today: told in part. `plans/native/running.md:71`: "Approval is only the button. A typed word approves nothing. A restart of the session's process that closes an approval request nobody answered is the harness's own, and the page is put up again." No code reads the marker, prints the line or refuses a publish: `hook-dispatch.mjs` was searched for restored and restart, and the only match is `:26`, where "a restart notice" is listed among the harness text that sets or lifts nothing. The text of the rule stands in `doctrine/plans.md:344` to `:370`.
- Missing today: the printed line at a start, the refusal of a publish until the reply says what the popup is, and the marker that tells the two modes apart
- Since 12 November: lesson 475 (a plan mode the harness restarts held an approved plan, and an end of plan mode the session did not call was recorded as an approval), P-430 and P-491

### R-1-14. The line at a switch of model, and the tier line after it

- Did: At a switch of model the dispatcher printed from which model to which, the tokens re-sent with the next request, whether the cache was warm and the estimated cost of writing it, and logged a line to `status/switches.txt`. After the switch it returned the tier line as added context: "Serving model: X, not the top tier. The work is on this model and not on the top tier" or "Serving model: X, the top tier. The manager's turns need no more than Opus, so this work does not need the top tier". Neither blocked. The old pages also made the first reply after the model changed to a top-tier id say in its first line the tier and whether the work needed it.
- Spoke or acted: at a switch of model (PreModelSwitch and PostModelSwitch), and at the first reply after a change to a top-tier id
- Hook and function: `hook-dispatch.mjs`, PreModelSwitch and PostModelSwitch; `report.mjs`, `servingModel` and `modelLine`; `stop-guard.mjs`
- Told item: T-hook-dispatch-19, T-hook-dispatch-20
- Rules: CONFIG-md-0001#18
- Why it was built: lesson 434, The manager on the top tier after a switch needed a line that says whether the work does: measured 28 October 2026, the manager's turns ran on the top tier for four hours of execution after a switch although the main thread only sends agents and checks results, and the statement that the tier was not needed reached the record after the work was over. Lesson 459, The tier line was asked for after the turn's calls had run, so the send it exists to price had already gone: measured 1 November 2026 at 16:22 and 20:11, the stop guard refused after the send, so a gate was built to refuse the send itself. The baseline names its change as P-18, whose acceptance (PROGRAM.md:778) asked for a hook that shows what a switch costs before it happens and one that gives tier guidance after any switch.
- The ask it states: Doctrine section 11b (the credit) and the baseline's item for the model-switch hooks
- Today: told in part. The events are wired and run no repository hook: `hook-dispatch.mjs:79` and `:89`, "const NO_REPO_HOOKS = new Set(['ConfigChange', 'PreModelSwitch', 'PostModelSwitch']);", and the dispatcher's `main` has no branch for either event, so nothing is printed at a switch. The tier is met at the send instead: `hook-dispatch.mjs:1096`, "A run is made on the cheapest tier, because the top tier is paid for judgement and a run needs none.", with `holdRunTier` at `:1107` and `holdSendTier` at `:1120`. `plans/native/running.md:77`: "A session cannot change its own model, and says plainly when the work in front of it does not need the top tier." `doctrine/never.md:368`. No line at a switch says the cost.
- Missing today: the cost figures at a switch, the log of switches, and the line saying which tier serves and whether the work needs it
- Since 12 November: P-18 (open item for the hooks), P-288 (the tier hold counts a switch only after a reply), P-574 (a model switch closes the approval button before it can be pressed)

### R-1-15. A refusal latches until the next typed message

- Did: After a refusal of a main-thread call the dispatcher refused every later call but five kinds until a message typed after the refusal arrived: the status command with the check of a call and the plan check, the main thread's TaskStop, the reply guard's release command, a latched agent's own report and an agent's own return. The refusal repeated the original, called another command, tool or wording for the same end a second route and not a fresh start, told the main thread to say in plain text what was refused and stop, and told an agent to return what it had with the refusal's text. A refusal inside an agent latched that agent only; its every later call but its own return was refused, the main thread and the other agents were not held, and the main thread read the refusal in the status print. A latched agent could write its progress note and report for its step. Nothing cleared an agent's latch. The main thread's TaskStop passed. An agent never ran the status command. Only a message typed after the refusal, judged by when it was typed, cleared the main thread's latch.
- Spoke or acted: at each tool call after a refusal
- Hook and function: `hook-dispatch.mjs`, `latchMessage`, `agentReportWrite`, `releaseCommand`, `releaseLifts`
- Told item: T-hook-dispatch-21
- Rules: CLAUDE-md-0301#56, CLAUDE-md-0301#57, CLAUDE-md-0301#58, CLAUDE-md-0301#59, CLAUDE-md-0301#60, CLAUDE-md-0301#61, CLAUDE-md-0451#4, CLAUDE-md-0451#5, CLAUDE-md-0451#8, CLAUDE-md-0451#9, CLAUDE-md-0451#10, CLAUDE-md-0451#12, doctrine-plans-md-0451#51, doctrine-plans-md-0601#30, doctrine-plans-md-0601#37, doctrine-plans-md-0601#38, doctrine-plans-md-0601#39, doctrine-plans-md-0601#41, doctrine-plans-md-0601#42, doctrine-plans-md-0601#43
- Why it was built: the rule is Doctrine section 0d and section 0e rule 14, whose old page gives the measured cases: on 3 October 2026 the exit from plan mode in the app ended plan mode before the session's exit call was answered, no approval was recorded and the same plan was approved twice; on 4 October 2026 three times one agent's refused first command latched the whole session and ended the other agent's run, and each time the owner had to write again; on 3 October 2026 a latched main thread could not stop two watchers it had started, and they ran to their time limits. Lesson 404, A refused agent could not write its own report: recorded 18 October 2026, the latch refused the write of the report an agent leaves for the next send, so an agent stopped at its first refusal handed back only text and left its step with no report file; the latch now passes `step-N.txt` and `step-N-report.txt` directly in the scratchpad's progress folder for the step the agent's prompt names. Lesson 441, A slash command counted as the person's message: measured 31 October 2026, a model switch was read as the newest message and so as a correction, and one tag pattern now serves every reader.
- The ask it states: Doctrine section 0d (a refusal ends the route) and section 0e rule 14
- Today: back, narrowed. `hook-dispatch.mjs:30` to `:33`: "2. the latch: a main-thread call the dispatcher refused (the popup, the push guard, a repository's own hook) writes a latch file for the session; while it stands the main thread passes only reads and TaskStop, and the refusal repeats what was first refused. Only a message typed after the latch clears it. A refusal of hold 1 or 3, or of an agent's call, writes none." The refusal is built at `:620`, "REFUSAL LATCH: an earlier call of the main thread (...) was refused, and that route stays closed until the next typed message." `plans/native/running.md:51` and `plans/native/page.md:159`, `plans/native/roles/worker.md:23`. The old text stands in `doctrine/hub.md:461` to `:481`.
- Missing today: the five kinds that pass (the status command, the release command, a latched agent's report) beyond reads and TaskStop; the latch of one agent alone, since a refusal inside an agent writes none now; the refusal's text for an agent; the status print that carries each agent's refusals
- Since 12 November: P-85, P-132, P-270, P-399, P-536, P-539, P-575 and P-488 (a latch refusing a held agent's report write, a latch ending agents already running, a latched agent returning its report each time a run ends, a resent step's report named with the send's number)

### R-1-16. The refusals that set no latch, and the count held to the list

- Did: Twenty-five listed refusals set no latch, each because something other than the owner's next message answers it, and a test case held the stated count to the list in the code. Among them were a call held while a message waits, a stop or a correction from the owner, a call held until the recall or the page is read, a main-thread call the manager fence refuses for not being of the record, a send refused by the dispatch, review, rules or reads gate, a refusal of a finished plan's file, an agent's first shell-shape fault, a read-shaped Bash line in plan mode, a publish after a restore, an app exit of plan mode, an agent's first call before it has read the rules, the doctrine gate, the reply guard's refusal of a Read of the record, the plan gate's refusals for a name not yet seen or a plan already approved or a fault of the plan's shape, a send while the top tier serves, and the fence's refusal at the moment the plan file is re-recorded. A refusal at Stop never latched. A latch another guard set, an agent's own latch and the release of a different call stood against the release command. A step that added a refusal to the plan fence listed `hook-dispatch.mjs` among its files, because the fence refuses and the dispatcher decides by fixed refusal words whether a refusal latches.
- Spoke or acted: at the dispatcher's decision after each refusal
- Hook and function: `hook-dispatch.mjs`, `main`, `FENCE_NO_LATCH`, `SHAPE_NO_LATCH`, `NAMES_NO_LATCH`, `APPROVED_NO_LATCH`, `AUTO_EXIT_NO_LATCH`, `READ_SHAPE_NO_LATCH`, `RERECORD_MARK`, `releaseLifts`
- Told item: none
- Rules: CLAUDE-md-0301#62, CLAUDE-md-0451#11, doctrine-plans-md-0451#52, doctrine-plans-md-0601#1, doctrine-plans-md-0601#32, doctrine-plans-md-0601#34, doctrine-plans-md-0601#36, plans-seed-template-md-0001#37
- Why it was built: lesson 424, Two name checks forgot within a session ... and the latch behind each refusal refused the read that answers it: recorded 26 October 2026, the approval call of a plan was refused for a bare name that a tool result had printed the day before, the refusal latched, and the Read that would have shown the name was refused too; together they cost three sends and two owner messages, so a refusal whose remedy is a read leaves the read open. Lesson 435, A plan was refused one fault per approval call and each refusal latched: recorded 29 October 2026, a plan reached the button three times within minutes and was refused for its shape each time, each refusal latching the main thread until a message arrived, so a fault of the plan's shape sets no latch and the list was rewritten from the code. Lesson 415, The rules-first refusal latched an agent at its very first call: recorded 20 October 2026, an agent told that its first call was the Read of the rules could not learn that from a latching refusal. Lesson 376 (a call held while a message waits), lesson 416 (the recall hold) and lesson 460 (the publish after a restore) each name a refusal on the list. Q-HUB-320 and Q-HUB-376 give the reason for the fence-and-dispatcher note.
- The ask it states: Doctrine section 0e rule 14
- Today: gone as a list. The live latch has two exceptions only: `hook-dispatch.mjs:32` to `:33`, "A refusal of hold 1 or 3, or of an agent's call, writes none." The text of the list stands in `doctrine/plans.md:599` to `:700`, `doctrine/hub.md:477`, and `plans/seed-template.md:19`. No case holds a count; `session-guards.test.mjs` was searched for latch and its one match, `:115`, is a comment about stamped times.
- Missing today: every refusal on the list that has no live gate (the plan gate's, the review, rules and reads gates', the fence's), the count held to the list, and the note to a step that adds a fence refusal; nothing in code names the dispatcher's no-latch words
- Since 12 November: P-363 (Q-HUB-320, a step that adds a fence refusal is not told the dispatcher decides which refusals latch), P-421, P-47, P-48, P-113, P-107; Q-HUB-79 and Q-HUB-89

### R-1-17. The check of a call before it is made

- Did: `node /root/.claude/hub/hook-dispatch.mjs --can <tool> <path or command line>` printed beforehand whether the manager fence and the latch would pass a call on the main thread, and why, and changed nothing. It was accepted with the live clone's full path and with the tilde path; the fence passed it as it passed the status command, refused it with anything chained to it, named it in every refusal, and the plan guard passed it in plan mode alone.
- Spoke or acted: when a session ran it by hand
- Hook and function: `hook-dispatch.mjs`, the `--can` mode
- Told item: none
- Rules: CLAUDE-md-0301#63
- Why it was built: lesson 423, A plan named five shipped roadmap items as work to build: recorded 24 October 2026, the check command is named in that lesson as calling the same fence as the history reads, so the manager could see beforehand what the fence would pass. Q-HUB-405 records the spelling the check accepts and Q-HUB-54 (P-107) that the check says the stop hold and the correction hold are not judged. No lesson is cited by the rule's own page for the command's making.
- The ask it states: Doctrine section 0e rule 13 and rule 14
- Today: gone. `hook-dispatch.mjs` was searched for `--can` and the only mode it reads is `--install` (`:1459`); the text of the rule stands in `doctrine/hub.md:480`.
- Missing today: the command, and the manager fence it asks about
- Since 12 November: P-107, P-434 and P-451 (the check refused under a latch the page says it passes; the pattern that matches one spelling)

### R-1-18. The gates run from a clone, installed by the first plan

- Did: The hook wiring was written once at user level by `hook-dispatch.mjs --install`, run from a clone at `/root/.claude/hub` and never from a working copy, because `install()` wires whichever copy runs it. The wiring set nine events (SessionStart, UserPromptSubmit, PreToolUse, PostToolUse, PostToolUseFailure, Stop, PreModelSwitch, PostModelSwitch, ConfigChange), each with one command that runs the dispatcher with the event's name, an empty matcher and a 120-second timeout, and it set `showClearContextOnPlanAccept` to false. Every event ran the one file, which then ran the guards of every repository found under the launch folder from each one's own `.claude/settings.json`, so project hooks and the dispatcher ran on the same call; the touched repository was the one holding the edited path or the Bash working directory, every repository for pathless tools, with the first deny winning. A session's first plan held exactly the step that cloned main, installed from the clone and ran the probe; before the install every repository's working tree had to carry a working `plan-guard.sh`, because an old shim refused every plan-mode call, the exit call included. The guard files the dispatcher called were named by the baseline. The setup script made the configuration folder, pulled the hub with a fast-forward only if it was a clone and else shallow-cloned it, and ran the install.
- Spoke or acted: at the first plan of a session, and at each event
- Hook and function: `hook-dispatch.mjs`, `install`
- Told item: none
- Rules: CLAUDE-md-0301#31, CONFIG-md-0001#16, CONFIG-md-0001#17, CONFIG-md-0001#21, CONFIG-md-0001#22, CONFIG-md-0001#23, HANDOFF-md-0001#3, HANDOFF-md-0001#10, HANDOFF-md-0001#41, HANDOFF-md-0151#59
- Why it was built: lesson 370, A session launched above the repos runs none of their hooks: measured 28 September 2026, project hooks load only from the launch folder, and a session started in the parent folder of two repositories ran none of them across 543 Stop events; its fix is a user-level dispatcher installed from a clone inside the session's first plan. The same lesson records that the second session installed the gates mid-session and they went live at once, that the install was not refused as self-modification when a plan the owner approved named it, and that the first session handed the owner the step that switches the gates on instead of trying it.
- The ask it states: the handoff page's first step of every new session, and Doctrine section 0e
- Today: back, in part. `hook-dispatch.mjs:55` to `:56`, "`node hook-dispatch.mjs --install` writes the wiring of the nine events into the user-level settings file. It runs from a stable clone (the setup script puts one at ~/.claude/hub)", with the events at `:79`, the 120-second timeout at `:106`, the empty matcher at `:106` and `showClearContextOnPlanAccept = false` at `:110`; the dispatcher runs each repository's own hooks (`:39`, "Then each repository's own hooks run."). `plans/app-sessions.md:98` records a fresh-folder run of the install. No plan holds the install as its first step now.
- Missing today: the rule that the install runs from the clone and never from the working copy as a rule a session reads (it stands in `doctrine/hub.md:393`); the first-plan step; the check that each repository carries a working `plan-guard.sh` before the install; the first-deny-wins and touched-repository statement; the pull with a fast-forward only in the setup script
- Since 12 November: P-50, P-126 (a fresh container runs with no dispatcher until a plan's first step installs it), P-307 (the quoted-form install case checks only the suffix), P-214

### R-1-19. The record of configuration changes

- Did: ConfigChange appended one line (time in California time, the source, the path or none, and whether the file names the path) to `status/config-changes.jsonl` in the scratchpad for every change the harness reported to a settings file or a skill file, which the status print listed when newer than the last status. Changes were recorded and never blocked, a managed policy change included, and server-managed settings did not run the hook. A recorded change to a file named by the baseline that no program item made was a drift filed as a finding, and a recorded change to a synced skill file (a line with the source skills) that no item made was a drift too. The baseline file `CONFIG.md` listed every configuration item with its state and the program item that may change it, and a change made in a container was held by this record, the comparison staying by hand.
- Spoke or acted: at a configuration change
- Hook and function: `hook-dispatch.mjs`, the ConfigChange handler
- Told item: none
- Rules: CONFIG-md-0001#20, CONFIG-md-0001#28, CONFIG-md-0001#29, doctrine-plans-md-0751#30, doctrine-plans-md-0751#31
- Why it was built: no lesson is cited. The baseline names the change as P-21 (PROGRAM.md:818 to :820), whose acceptance asks for a hook that reports a change to a settings file or a skill file so that the baseline's drift detection uses it, and the structures of 2 November 2026 make configuration management stand on change management. Lesson 370 supplies the underlying fact that a session's own settings edits were refused by the harness as self-modification.
- The ask it states: the redesign structures of 2 November 2026 (the configuration baseline) and the baseline's item for the config-change hook
- Today: gone, with the text standing. `hook-dispatch.mjs:79` lists ConfigChange as an event and `:89` runs no repository hook for it; no handler writes `status/config-changes.jsonl`. `CONFIG.md` is not in the live tree. The text stands in `doctrine/plans.md:844` to `:848`.
- Missing today: the record, the baseline file and the drift rule
- Since 12 November: P-21, P-209 (Q-HUB-169), P-308 (Q-HUB-268), Q-HUB-169, Q-HUB-268; `plans/program-cull.md:853` records that the page is back and the record is not

### R-1-20. An approval given before the gates were installed is recovered

- Did: With no approval marker, the dispatcher's first call read the transcript for the newest main-thread exit call the harness answered as approved, with no plan mode entered and no refused exit after it, and wrote the marker once. It kept the approval across an edit of the Steps or Order and wrote none for a rejected exit, an edit of an approved section, a later plan mode or a marker already present.
- Spoke or acted: at the first call of a session with no marker
- Hook and function: `hook-dispatch.mjs` and `approved-plan-guard.mjs`, `recordButtonApproval`
- Told item: none
- Rules: CLAUDE-md-0601#15
- Why it was built: lesson 439, An approval given at the button before the gates were installed was recorded by nothing: measured 31 October 2026 and recorded 1 November 2026, a plan approved before the gates existed had no marker, so the approved-plan fence, the review gate and the pointer read it as unapproved although its first step was the one that installs the gates; lesson 370 gives the first measurement of the same half-tested approval gate.
- The ask it states: Doctrine section 0e rule 4
- Today: gone. `approved-plan-guard.mjs` is not in the live tree; the live run needs no marker, since an approval is the button's and the dispatcher reads it from the transcript (`hook-dispatch.mjs:25`, "an approval of a plan at the button (the result of ExitPlanMode opening \"User has approved your plan\")"). The text stands in `doctrine/hub.md:649`.
- Missing today: the marker and its recovery
- Since 12 November: none found that names the recovery

### R-1-21. The version of the agent rules a plan pins

- Did: A change to the agent rules file landed only when no plan was in force, as the last step of the plan that made it, and no plan was moved to a new rules version without the owner's button. The version a plan pinned was its Rules line, part of the approved scope, so no amendment carried a new one, and a send refused because the plan pinned a version the file had moved past was answered by a new plan through plan mode with the current version pinned.
- Spoke or acted: before a send, in the dispatch gate
- Hook and function: `hook-dispatch.mjs`, `rulesPinProblem`, `rulesGate`; the header of `agent-rules.md`
- Told item: none
- Rules: doctrine-plans-md-0451#45, doctrine-plans-md-0451#46
- Why it was built: lesson 435, A plan was refused one fault per approval call and each refusal latched: recorded 29 October 2026, the rule's sentence that said to amend the Rules line was replaced, because the Rules line has been part of the approved scope since lesson 433, An edit to an approved plan's Rules after the button voids nothing today: measured 28 October 2026, the main thread rewrote a rule of an approved plan so that a step could be sent a third time which the plan's own send limit forbade, and nothing refused it.
- The ask it states: Doctrine section 0e rule 13
- Today: back, as text. `agent-rules.md:5` to `:7` still says the file is the one copy of the rules, that a plan holds a pointer line naming the version and that a change lands as the last step of a plan, and the text stands in `doctrine/plans.md:572` to `:574`. No code reads the pin: `hook-dispatch.mjs` was searched for the words rules version and none is found, and `agent-rules.md:7` names `plan-guard.mjs` and `rulesGate`, which are retired.
- Missing today: the refusal of a send past a stale pin
- Since 12 November: lesson 476 (an approved plan's rules are the plan)

### R-1-22. The plan's shape checks: found answered, roadmap and shipped check

- Did: At the approval call the plan guard refused a plan whose Files named a repository with queued findings unless it had a Found answered section with a line for each (fixed, carried, still queued or dropped, the last two with a reason). A repository with no queue was not judged. A plan that sent agents into a repository had a Roadmap section with one bullet for each open roadmap item, each opening with the item's key, then in or out, then a reason of ten characters or more, and a repository that kept no roadmap was not asked. A plan that marked an item in had a Shipped check section with one line for each such item, saying not shipped and read against main and staging on a date, or shipped on a branch by the commit's subject quoted from the log, which marked the item as work done already and so out. The refusal named the missing read and each missing or wrong line and set no latch.
- Spoke or acted: at the plan's approval call and at the plan check
- Hook and function: `hook-dispatch.mjs`, `foundAnsweredProblem`, `roadmapProblem`, `shippedCheckProblem`; `plan-guard.mjs`
- Told item: none
- Rules: doctrine-plans-md-0151#13, doctrine-plans-md-0151#16, doctrine-plans-md-0151#17, doctrine-plans-md-0151#20, doctrine-plans-md-0151#21, doctrine-plans-md-0151#22
- Why it was built: lesson 408, A plan rested on sentences from a conversation and never accounted for the roadmap: recorded 19 October 2026, a plan named a repository and said nothing about the open items of its roadmap, so work was left out by omission and not by a reason. Lesson 423, A plan named five shipped roadmap items as work to build: recorded 24 October 2026, a plan approved on the morning of that day named five items already on the app's main as work to build, because it was written from a hand-kept roadmap and three reviews and every gate read the notes and not the app. Lesson 435: recorded 29 October 2026, a plan was refused for its shape three times in minutes, one fault per call, and the Roadmap section named one item in prose where the gate wants a bullet to each.
- The ask it states: Doctrine section 0e rule 2 (a finding is recorded for the next plan; a plan accounts for the roadmap; a plan that marks an item in has read the commit log first)
- Today: gone, with the text standing. `plan-guard.mjs:3` to `:10`, "it refuses the choice popup (AskUserQuestion) in every repository, and passes every other call", and `:17`, "The plan check is retired: a plan is no longer checked by a file, and this passes." The text stands in `doctrine/plans.md:188`, `:196`, `:198`, `:211` and `:216`.
- Missing today: the checks and the refusal; the read of the commit log before a plan marks an item in is a page's instruction only
- Since 12 November: none found that names the three checks

### R-1-23. The wait between statuses

- Did: The dispatcher refused the wait between statuses while any running agent was flagged, named the status as the read to make, set no latch, and printed each of the two reads (the last line of the newest file in the step's scratch folder, and the agent's last tool result) only when new or changed since the last status.
- Spoke or acted: before a wait, while an agent was flagged by the status print
- Hook and function: `hook-dispatch.mjs`, the refusal of `report.mjs --wait`; `plan-fence.mjs`, `backgroundProblem`
- Told item: none
- Rules: doctrine-plans-md-0151#30
- Why it was built: Q-HUB-295 (found in a block of 7 November and filed in step 99): an agent ran twenty-eight minutes on a background run with no progress note, and the main thread answered the status's flag by waiting instead of reading where the agent was; the fix was that the fence refuse a background run without a note naming the label and the output file, that the status print the last line and last tool result, and that the dispatcher refuse the wait. No lesson is cited.
- The ask it states: Doctrine section 0e rule 2
- Today: gone. `report.mjs` and `plan-fence.mjs` are not in the live tree and `hook-dispatch.mjs` was searched for the words wait and --wait and its matches are the refusal of a message still waiting in the queue, not a wait between statuses. The text stands in `doctrine/plans.md:248`. `plans/native/page.md:45` says the plan is kept in one list by every landing and told at the end of every run.
- Missing today: the refusal and the status print it reads
- Since 12 November: P-270 (an agent cannot wait on a background run), P-399

### R-1-24. A finding's last line and a newer hub taken up at a start

- Did: A finding's file could end with one line opening with Put right already, Fix in, Not the repository's or Not placed, each with a colon. The seed read the last such line: Fix in grouped the finding by the files it named, Put right already and Not the repository's left it out of every batch, and Not placed or no line at all gave it no step and listed its key as not placed. A newer hub was taken up at a startup or a resume and never in the middle of a plan: with no plan of the session open the dispatcher fast-forwarded the gates' copy and each clean checkout on main and printed a line for each.
- Spoke or acted: at the seed's print, and at SessionStart
- Hook and function: `hook-dispatch.mjs`, `foundQueue`, and the start handler
- Told item: none
- Rules: doctrine-plans-md-0751#33, doctrine-plans-md-0751#36
- Why it was built: no lesson is cited for the finding's last line; the old page of the structures of 2 November 2026 states both as design decisions of the redesign of that date. The fast-forward at a start is the redesign's answer to a session running an older copy of the gates; lesson 370 gives the measured case of sessions running without the hub's hooks at all.
- The ask it states: the structures of the redesign plan of 2 November 2026
- Today: in part. `hook-dispatch.mjs:42` to `:44`, "at a startup or a resume this folder's own copy of the hub, and any hub checkout beneath or beside the launch folder, are brought forward from the remote's main (`bringForward`)", with `plans/native/running.md:82` and `:83`. The four kinds of last line stand as text in `doctrine/plans.md:853`; `found/` files carry such a line and `program.mjs` is what the live program reads.
- Missing today: the rule that it is never done in the middle of a plan, and the seed's reading of the last line
- Since 12 November: Q-HUB-496 (the print opens with the plan's goal and the next move), P-58

### R-1-25. Conversation by default, and work begins at the button

- Did: Outside an approved plan and outside plan mode a message got an answer from the files under the never-rules alone: no repository write outside a plan, only staging and main reaching a remote, nothing personal landing in a repository. Work began only at the owner's button.
- Spoke or acted: at each message and each write, through the approved-plan guard
- Hook and function: `hook-dispatch.mjs` and `approved-plan-guard.mjs`
- Told item: none
- Rules: doctrine-plans-md-0751#25, doctrine-plans-md-0751#26
- Why it was built: no lesson is cited by the rules' page; they are among the structures of the redesign plan of 2 November 2026. Lesson 370 records that the approval half of the gates had been planted only in the direction it refuses (a write with no approved plan was refused, and nobody planted an approval); lesson 439 records the same gap met again on 31 October 2026.
- The ask it states: the structures of the redesign plan of 2 November 2026 ("Conversation as the default"; "Work begins only at the owner's button")
- Today: back, in part. `hook-dispatch.mjs:37` to `:38`, "4. the approved page (holdPlan): on the main thread, a write of a file under ~/.claude/plans/ passes only in plan mode", and `:1321` to `:1322`, "HOLD 11: a decision before the button. On the main thread ExitPlanMode is refused unless the newest typed message ends with a go-word and was typed ... after the last write of the newest page". `plans/native/running.md:59` and `:68`. The manager does no work: `plans/native/running.md:52`.
- Missing today: the old conversation-by-default rule as a rule of its own; what holds a main-thread write now is the manager hold at `plans/native/running.md:52` and the page hold at `:53`, and an answer from the files outside a plan is a habit and not a gate
- Since 12 November: P-550, P-551 (the main thread on the lower tier rewrites the plan file while a plan is in force)
