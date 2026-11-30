# What the start brief, the Drive, keep-information, doctrine-read and compaction guards, the shared checks, the suite, the seed's standing text and the other retired enforcers did

Entries gathered on 30 November 2026 from the ledger of 14 November, the old pages in the folder named archive, the lessons each entry cites and the live tree. They judge nothing. The ledger's verdicts are of 14 November and things have been built since, so each Today line is read from the live tree. In the live tree none of `drive-guard.mjs`, `keep-info-guard.mjs`, `doctrine-read-guard.mjs`, `compact-recall.mjs`, `pending-guard.mjs`, `reply-guard.mjs`, `plan-fence.mjs`, `report.mjs`, `plan-seed.mjs`, `plan-land.mjs` or `stand-down.mjs` stands (`archive/RETIRED-FILES.txt:2` to `:14`; its note at `:17` says `aim-review.md` and `agent-rules.md` are back). `session-brief.mjs` stands as a shell of 54 lines that prints the heading, the branch lines and one line naming the short page (`session-brief.mjs:6` to `:8`). `push-guard.mjs`, `branch-guard.mjs`, `stop-guard.mjs`, `transcript-tail.mjs`, `docs-check.mjs`, `privacy-check.mjs`, `quote-check.mjs`, `third-person-check.mjs`, `example-check.mjs`, `pin-check.mjs`, `hub-pin-check.mjs`, `hub-gates-local.mjs`, `handoff-check.mjs`, `lessons-check.mjs`, `doctrine-sync.mjs`, `session-cost.mjs`, `session-guards.test.mjs` (1,450 lines now, 9,056 on 2 November) and `program.mjs` stand. The dispatcher now holds the main thread to the standing pages and to the file of typed messages (`hook-dispatch.mjs:12` to `:17` and `:1002` to `:1043`). The old code of the commit before the rebuild is not in this checkout, so each hook and function is named as the old pages and `plans/research/02-what-is-held.md` name them. The lessons are in `lessons/`, the findings in `found/` and the program items in `PROGRAM.md`.

### R-6-1. The brief says the hub copy is behind its remote, or holds work the remote lacks

- Did: At a start the brief fetched the clone and printed, in a loud line, that the hub was some number of commits behind origin/main, said the tree looked normal and was not, and told the session not to measure against it, not to build a merge on it and not to number anything off the end of a file in it until it had caught up. Where the clone held uncommitted changes and commits the remote lacked, it printed no command, because a catch-up that is wrong there would discard the work, and said to commit and then put the commits on top of the remote as the plan's landing step does.
- Spoke or acted: at a start, in the printed brief
- Hook and function: `session-brief.mjs` (its first section, which fetched both clones before anything else, as lesson 143 names it), printed by `.claude/hooks/session-start.sh`
- Told item: T-session-brief-01, T-session-brief-02
- Rules: none
- Why it was built: lesson 143, The stale-clone guard ran at session start, and the clone was replaced four hours later, with the remote-tracking refs stale alongside it (the lesson carries no recorded date): the brief's own comment said a container had re-cloned at a months-old commit three times in one session, and its check passed at the start of the session that wrote the lesson. Four hours later, just before a promote to production, the container was recycled and both repositories were re-cloned at older pinned revisions, one 146 commits behind. `git status` was clean, the branch right, the files all there, and `git log origin/main` agreed with the stale tree because the refs had come in with it. A merge would have been built on a tip 146 commits behind and pushed to production with every gate green. It was caught only by `git ls-remote`, which asks the remote. The lesson's point is that a check run once at a start covers an instant while the hazard can arrive at any moment.
- The ask it states: lesson 143's two checklist items, ls-remote-before-a-promote and re-check-staleness-mid-session
- Today: in part. `hook-dispatch.mjs:249` (`bringForward`) fetches each hub copy at a startup or a resume and fast-forwards it, and prints "HUB COPY (...): brought forward by N commits" or, at `:283`, "left as it stands, ... N commits behind origin main" where the copy has uncommitted changes or is on another branch. `.claude/skills/landing/SKILL.md:23` holds "If it has moved since the fetch of step 1, do not push: fetch, rebase and ask for the checker again". The warning not to measure against a stale tree or number off it is not told.
- Missing today: the warning words, the check of a repository that is not a hub copy (`bringForward` looks only at hub checkouts), and any check after the start
- Since 12 November: none found that asks for the warning words back

### R-6-2. The brief's doctrine-drift lines and the call of the sync at a start

- Did: At a start the brief compared the doctrine the repository last read with the hub. With a drifted marker it printed "DOCTRINE: last read at X, hub is at Y. Run doctrine-sync.mjs --repo . BEFORE working." With no marker it said the repository had never recorded a reconciliation and printed the command. Where the hub was not checked out beside the repository it said that drift could not be checked, that nothing had verified the repository was current, and to say so.
- Spoke or acted: at a start, in the printed brief
- Hook and function: `session-brief.mjs` doctrine section, and `doctrine-sync.mjs`, which the old instruction file says to run first in any sibling session
- Told item: T-session-brief-05, T-session-brief-06, T-session-brief-07
- Rules: none
- Why it was built: no lesson number is cited for the print. The old instruction file says `doctrine-sync.mjs` lists what landed in the hub since a repository last reconciled, with the sections of the doctrine, because "the doctrine changed" sends a session to reread 900 lines while a section name sends it to one paragraph; each sibling records the hub commit it has read in `.doctrine-sync`, and `--adopt` is an assertion that the drift was read. Lesson 334, A rewritten history froze every pin to it, and the pins still work (the rewrite of 18 September 2026 left four of the five pinned commits reachable from no branch, still served and still green), is the cause the old page gives for the marker naming a commit the hub no longer has, which exits 1 without `--adopt`. Old doctrine section 11e gives the second trigger: run the sync at every start and every compaction, because a session spent two days in one app on 19 September 2026 and left 2,041 lines of the doctrine unread.
- The ask it states: doctrine section 11e's second trigger (the sync at every start and every compaction), and lesson 334's sweep of everything that pins a rewritten history
- Today: in part for the third item, gone for the other two. `plans/native/running.md:35` holds "The hub absent from the container: the session says so in its first reply, and commits and pushes nothing until the owner has answered, because nothing guards a push there." `doctrine-sync.mjs` stands and `doctrine-sync.mjs:5` says "node doctrine-sync.mjs --repo ../myapp          what changed since that repo reconciled"; `REPOS.md:460` still names it as the command to run first. Nothing prints a drift line or a never-reconciled line at a start, and nothing calls the sync.
- Missing today: the print at a start of what moved in the hub since the repository last read it, the never-reconciled line, and the call of the sync before work
- Since 12 November: P-248 (`doctrine-sync.mjs` lists changed files under `doctrine/` with the headings of the changed sections, done 14 November 2026, `PROGRAM.md:3266`); none found that asks for the start print back

### R-6-3. The brief names the repository family and prints each repository's state file whole

- Did: At a start the brief printed the count of the repositories and the line pointing to `REPOS.md` for the map, the branch models and what each still owes, and then printed each repository's `STATE.md` whole where one existed, or one line saying none of the repositories beside it keeps one.
- Spoke or acted: at a start, in the printed brief
- Hook and function: `session-brief.mjs` family and state sections
- Told item: T-session-brief-08, T-session-brief-09
- Rules: none
- Why it was built: lesson 411, The session brief printed the lessons and the doctrine's drift and never the state of the work, so it prints each repository's STATE.md whole where one exists (recorded 19 October 2026): a state written in a file and not opened is not known, and the state of the work in a repository (where it stands, what is running, what is owed) had no place printed at a start, so a session began without it and asked. The print is whole and never a preview or a count, and one line says so when none exists so that silence is not read as a search that found nothing. The old instruction file adds that `REPOS.md` did not exist until 10 August 2026, "which is why sessions kept asking questions that had already been answered", because the repository list had never been written anywhere.
- The ask it states: lesson 411's general form (what a session must know at its start is printed at its start, whole, from the place the repository keeps it)
- Today: in part for the family line, gone for the state files. `CLAUDE.md:33` holds "`REPOS.md`: the ten repositories, their branches and their deploy targets." `hook-dispatch.mjs:44` to `:46` (`moreThanOneRepoLine`) prints one line naming the repositories at a startup or a resume when the launch folder is not itself a repository and two or more sit beneath it. A search of the live `.mjs` files and `plans/native/` for `STATE.md` finds nothing that prints it.
- Missing today: the print of each repository's state file at a start, and the line saying none is kept
- Since 12 November: none found that asks for the state print back

### R-6-4. The core asks, the doctrine's index and the standing goals printed at a start

- Did: At a start, a resume, a compaction and a clear the brief printed the hub's one-page section of core asks (at most 40 lines, each an ask written in full elsewhere and broken anyway, with its source in brackets), and at a start it printed the doctrine's index of its files, saying the never-rules page is read at every start, the plans page at the entry to plan mode and the apps page when a plan item points at it. The goals block of the instruction file, with its sixth goal that the main thread is held by gates that leave it no choice to make and never by the owner reading its replies, was loaded into every session at every turn.
- Spoke or acted: at a start, resume, compaction and clear, in the printed brief; the goals at every turn as part of the loaded instruction file
- Hook and function: `session-brief.mjs` core-asks section; the loaded `CLAUDE.md`
- Told item: T-session-brief-10, T-session-brief-12
- Rules: CLAUDE-md-0001#8, CLAUDE-md-0001#9
- Why it was built: no lesson number is cited. The old page says the core asks exist because each line was written in full elsewhere and broken anyway, and that a session loads exactly one file automatically, so every other rule had to be opened by somebody who remembered it; and its own Why for the sixth goal reads "a rule that holds only when someone reads the replies does not hold when nobody is there". Lesson 385 (recorded 5 October 2026) is the one that bounded the print: after each compaction the doctrine, every message and every lesson title came back together and each addition brought the next compaction nearer.
- The ask it states: the goals block of the old instruction file (goal 6), and the core-asks page
- Today: in part. `doctrine/hub.md:23` and `:27` hold the goal and the section as text, "This section is printed at every start and resume by `session-brief.mjs`, beside the brief", but `session-brief.mjs:6` to `:8` prints no such section. `hook-dispatch.mjs:43` and `:92` (`PAGE_LINE`) print the one line "HOW WORK GOES HERE: the short page, ... /plans/native/page.md", and `CLAUDE.md:3` loads the short page with `@plans/native/page.md`, which holds the never-rules and what is wanted. For the index, `DOCTRINE.md:25` to `:27` hold "The three files in the `doctrine/` folder are the doctrine, and this file is the index to them. The never-rules are on one short page, `doctrine/never.md`, read at every start. The plan rules are in `doctrine/plans.md`, read whole before a page is scoped.", so the index is a page that says what is read and nothing prints it.
- Missing today: the print of the core-asks page and of the index at a start, and the gates the sixth goal names, which are listed in the entries for the retired hooks
- Since 12 November: none found that asks for the core-asks print back

### R-6-5. The brief prints every lesson title

- Did: At a start the brief printed "LESSONS (N)" with every lesson's title, each lesson being its own file in the hub's `lessons/` folder, or said that the hub was not checked out and the cross-app record was unavailable. After a compaction or a resume it printed the count and the folder's path with the reason on its own line.
- Spoke or acted: at a start, in the printed brief
- Hook and function: `session-brief.mjs` lessons section
- Told item: T-session-brief-11
- Rules: CLAUDE-md-0751#17
- Why it was built: lesson 385, The apparatus built to hold the main thread was loaded into the context it holds, so each addition brought the next compaction nearer (recorded 5 October 2026): the titles were printed so that a lesson written down would be read, and with the doctrine (2,494 lines on 5 October) and every owner message since the last compaction they came back after every compaction. The index held 392 titles. The lesson bounded the print to a count and a path after a compaction or a resume, with every title only at a startup, and says a control put in front of a session is paid for out of the same context it protects.
- The ask it states: lesson 385's bound, and the old rule that the lessons are the record a session reads
- Today: gone as a print. `session-brief.mjs:6` to `:8` prints no lesson line. The text of the bound stands at `doctrine/hub.md:815` to `:817`: "The brief prints the lessons as a count and the folder's path, with the reason on its own line where it cannot read the start's marker." `CLAUDE.md:37` now says of `LESSONS.md` and `lessons/`: "They are active project files: a session searches them before it judges whether work is right".
- Missing today: any print of the lessons, or of their count, at a start
- Since 12 November: an item of `PROGRAM.md` at line 6156 reads the brief for a lesson count and finds none; lesson 486 and `plans/native/page.md:17` ask the record to be searched before work is judged

### R-6-6. The brief's how-to-write-back lines and its traverse line

- Did: At a start the brief printed the bullet titles of the plan rules' second section, "shapes that look like content and are not", and a closing line: the traverse of section 11f (strategic, then the real call chain, then back up: given the whole app, was this the right thing to add), done before the commit and not after, with research first and the domain never derived by hand.
- Spoke or acted: at a start, in the printed brief
- Hook and function: `session-brief.mjs` write-back and traverse lines
- Told item: T-session-brief-13, T-session-brief-14
- Rules: none
- Why it was built: no lesson is cited for the print. The old plans page ties the traverse to section 11e, written down only after it was said three times in one repository, and measures its cost: four rounds went into why a film emulation would not go deep red, every one a measurement of the app's own output, and one article settled in minutes what the tuning had not; the same day bright foliage washing to white was named by one search as a standard consequence of a per-channel tone curve. On 19 September 2026 a session spent two days in one app without opening the doctrine, wrote a new lesson (329, Read the record before you touch the thing it is about) for what section 11e already said, and failed the return trip of 11f repeatedly.
- The ask it states: doctrine sections 11e and 11f, and section 2's list of slots
- Today: in part, as text and as the short page. `doctrine/plans.md:1099` holds "So the cadence has a second trigger: every session start and every compaction, not the start of a task." `plans/native/page.md:73` holds "Look before acting, think at the size of the whole, find why before how, and ask what happens at the ends." and `:74` holds "Every page is judged at the size of the whole before its button". Nothing prints the traverse or the bullet titles at a start.
- Missing today: the start print of the slots and of the traverse line
- Since 12 November: none found that asks for the print back

### R-6-7. The start hook that ran the brief, and the brief's own file

- Did: The project's SessionStart hook ran `.claude/hooks/session-start.sh`, which printed `session-brief.mjs` (the branch against where work belongs, the doctrine's movement, the repository family, every lesson title and each repository's state file) and then ran `branch-guard.mjs --install` with its output discarded, every command ending in a form that lets the script go on, so it failed open. As of 2 November it did not clone the hub to the user-level path, so a fresh container ran with no dispatcher until a plan's first step installed it.
- Spoke or acted: at a start
- Hook and function: `.claude/hooks/session-start.sh`, `session-brief.mjs` (368 lines on 2 November), `branch-guard.mjs --install`
- Told item: none
- Rules: CLAUDE-md-0001#39, CONFIG-md-0001#12, CONFIG-md-0001#62
- Why it was built: the old instruction file says "It exists because all of that was already written down and none of it was being read": a session loads exactly one file automatically. Lesson 370, A session launched above the repos runs none of their hooks (measured 28 September 2026): a session launched in the parent folder of two repositories had 543 Stop events each running one hook, and `stop-guard`, `plan-guard`, the ident and harness guards, the ledger and the session brief ran zero times, so memory carried every rule and failed on every one. The clone that the hook lacked is Q-HUB-126, which the baseline of 2 November gives as why a fresh container ran with no dispatcher.
- The ask it states: the baseline's item 1.1, and the old instruction file's "Start here: the brief is printed for you"
- Today: in part. `.claude/hooks/session-start.sh:11` to `:24` now clones the hub to `/root/.claude/hub` when `hook-dispatch.mjs` is absent and runs its install (the Q-HUB-126 fix), and `:26` and `:27` run "node session-brief.mjs --repo . 2>/dev/null || true" and "node branch-guard.mjs --repo . --install >/dev/null 2>&1 || true". The brief now prints the branch lines and the one short-page line (`session-brief.mjs:6` to `:8`) and nothing else.
- Missing today: the doctrine, family, lessons and state sections of the brief, which are the entries above
- Since 12 November: P-50 (Q-HUB-126, the install) and P-5, both named in the baseline of 2 November as the items that change this hook and the brief

### R-6-8. The Drive guard: no writes, no whole-Drive searches, only files that were handed over

- Did: Before any call of the Drive connector the guard refused a write (create, update, share, trash, copy), refused a listing of recent files, a full-text search and a search whose clauses used or, not or not-equal, and passed a search only when it was scoped to a parent folder named in the app's owner-images index or returned by an earlier listing this session, or to an exact title the latest typed message gave. A file read by id passed only when the id was in the index or had been returned by a listing this session.
- Spoke or acted: before a Drive connector call
- Hook and function: `drive-guard.mjs` (103 lines on 2 November, six refusal sites), run by `hook-dispatch.mjs` among the family guards
- Told item: T-drive-guard-01, T-drive-guard-02, T-drive-guard-03, T-drive-guard-04
- Rules: CONFIG-md-0001#59, HANDOFF-md-0151#16, HANDOFF-md-0151#17, HANDOFF-md-0151#18, HANDOFF-md-0151#19, HANDOFF-md-0151#43
- Why it was built: lesson 369, Calibrate on the owner's own files, never the practice copies, and never go looking for more (measured 28 September 2026 in Jefferson-Photography-Studio): the app ships 44 practice raw files that are hand-written copies with no camera data, and a decision about clouds tinted cyan was worked for days on them while 444 files in seven shared folders stood unused. When one file the person had said not to use was missing from the shared folders, the session searched the whole Drive for it and then for every raw outside the shared folders, reaching nearly five hundred files. The lesson says the connector can see the whole Drive, and that is access and not permission. Lesson 370 (measured 28 September 2026) records the same session searching the whole Drive and then telling the person a private folder could not be read without trying the connector's download. The old handoff page records the guard as built and planted nine of nine, with the folder-listing memory still owed because a listing counted as seen only while it sat in the last 8 MB of the transcript.
- The ask it states: lesson 369's rule that adding to the shared set is the person's act and never a search for more; the old handoff page's gate 5
- Today: gone as code and kept as text. `drive-guard.mjs` is listed at `archive/RETIRED-FILES.txt:8` and a search of the live `.mjs` files for the Drive tools finds nothing. `doctrine/plans.md:833` still holds "push, Drive, keep-information and pending-message guards running, and". Nothing refuses a Drive write or a whole-Drive search.
- Missing today: the refusal of Drive writes, of recent-file listings and full-text searches, of searches not scoped to the handed-over folders, and the per-session record of listed folders
- Since 12 November: P-150, P-153 and P-156 (findings Q-HUB-98, Q-HUB-101 and Q-HUB-104 against the guard's folder memory, each retired on 13 November 2026 because the file is gone) and P-212 (Q-HUB-172, the refusal-site counts)

### R-6-9. The keep-information guard: a commit that takes back what was read is refused

- Did: At PreToolUse on a Bash command that makes a git commit, the guard refused a commit whose Markdown changes added a sentence taking a particular source back (one of three markings it looked for) beside how the source had been fetched, or dropped a web domain the file had named. Its words were that a page an ordinary person can read in a normal browser is information however it was fetched, so what was read is kept, how it was fetched is recorded as a fact, and the method is fixed and never the record. Only a message typed in that session that named the source and asked for its removal in the same clause lifted it.
- Spoke or acted: before a commit made by a Bash command
- Hook and function: `keep-info-guard.mjs` (286 lines on 2 November, one refusal site), run by `hook-dispatch.mjs` on every PreToolUse
- Told item: T-keep-info-guard-01, T-keep-info-guard-02
- Rules: CLAUDE-md-0301#32, CONFIG-md-0001#55
- Why it was built: lesson 376, What was read stays written, and a message already sent is answered before the next tool call (recorded 1 October 2026), its first of four failures: two documentation commits in Jefferson-Photography-Studio added six sentences across four files that took readings back, or reduced a source to its name, because the request that read them had been made in a browser's identity. A tool dropped from a list of tools that divide per channel and a statement that shading can carry a colour cast went with it, and a confirmed tally fell from 24 to 23, with every gate green because no gate asked whether a commit takes information back. Run over every Markdown commit in the two clones (542 and 200) the withdrawal check flagged exactly those six sentences; the domain check flagged seven older commits that dropped a domain. The lesson lists what it cannot see: Markdown only, a sentence judged by its words, and a commit made by a Bash command only.
- The ask it states: the old instruction file's rule that what was read stays written, with lesson 376 and lesson 416
- Today: gone as code, kept as text. `keep-info-guard.mjs` is listed at `archive/RETIRED-FILES.txt:9`. `doctrine/hub.md:396` to `:400` still holds "`keep-info-guard.mjs` refuses a commit that does (only a message from the owner naming the source and asking for its removal lifts it);". The short page does not name the rule.
- Missing today: the refusal of a commit that takes a reading back, and the lifting by a named message
- Since 12 November: P-252 (Q-HUB-212, the guard judges each Markdown file alone and has no notion of a move, retired on 13 November 2026 because the file is gone) and P-212 (Q-HUB-172)

### R-6-10. The doctrine-read guard: the whole doctrine is read at a start and after a compaction

- Did: Every SessionStart, the one after a compaction included, wrote a due marker for the session and printed one line saying what was due. While it stood the main thread could only read and give the status. At a startup, a clear and a compaction every line of the doctrine was due; after a resume nothing was due when the Read results in the transcript since the last start or compaction covered every line as it then stood, and every line was due otherwise. The marker cleared when Read results on the hub's own never-rules page covered the lines due, counted across as many reads as it took from lines actually returned, never an errored one; a copy anywhere else did not count. The plans page was due at the entry to plan mode. Agents were not held.
- Spoke or acted: at a start, a resume, a clear and a compaction, and before each main-thread call while the marker stood
- Hook and function: `doctrine-read-guard.mjs` (263 lines on 2 November, three refusal sites), with the due line printed through `hook-dispatch.mjs`
- Told item: T-doctrine-read-guard-01
- Rules: CLAUDE-md-0751#9, CONFIG-md-0001#56, CONFIG-md-0001#69, doctrine-plans-md-0601#20, doctrine-plans-md-0751#29, doctrine-plans-md-1051#11, doctrine-plans-md-1051#12, doctrine-plans-md-1051#13, doctrine-plans-md-1051#14, doctrine-plans-md-1051#15, doctrine-plans-md-1051#16, doctrine-plans-md-1051#17, doctrine-plans-md-1051#18, doctrine-plans-md-1051#19, doctrine-plans-md-1051#20
- Why it was built: lesson 383, After each compaction the doctrine was worked from a summary, and three sections were written into it on six lines read (recorded 2 October 2026): the session ran three compactions in 25 hours and read nothing of the doctrine for four hours, then two ranges of 6 and 55 lines, while it committed three sections into a file of 2,137 lines; after the third compaction the file was read in full in four minutes. A summary is a paraphrase written by the thing the rules govern. Lesson 385 (recorded 5 October 2026) then bounded the read after a compaction to a quarter of a 2,494-line file because the reload had become the largest thing a compaction brought back; lesson 398 (recorded 14 October 2026) undid the bound because the sections past the second (accessibility, honesty, verification, release discipline, privacy, credit, processes, debugging) were then met only as one line of the instruction file, and made a resume owe a read only for what the transcript lacked, after a first version counted 2,549 lines where the harness numbers 2,550 and found every real result stale. Lesson 387 (recorded 7 October 2026) records four resumes in one day, each costing two reads before a turn's first call.
- The ask it states: doctrine section 11e, whole file at every start and after every compaction, with the second trigger and its cadence
- Today: back in part, in code, in a changed form. `hook-dispatch.mjs:12` to `:17` and `:1002` to `:1043` (`holdRead`) say that after a start, a clear or a compaction the main thread may only read until "the short page, doctrine/never.md and doctrine/hub.md have each been read whole", that "A resume holds the same transcript, so it owes the read only where the transcript since the last start or compaction does not hold it", and that "An agent's call is never held"; the pages are listed at `hook-dispatch.mjs:714` (`STANDING_PAGES`). The text of the old guard stands at `doctrine/plans.md:1099` to `:1130` and `doctrine/hub.md:785` to `:793`, naming `doctrine-read-guard.mjs` and `DOCTRINE.md`. The notes of 14 November on lessons 383, 385, 387 and 398 say nothing now refuses a session that skips the read; the dispatcher's hold stands beside those notes.
- Missing today: the due marker and its "DOCTRINE HELD" and "DOCTRINE DUE" lines, the plans page being due at the entry to plan mode (it is not among `STANDING_PAGES`), and the second trigger's call of the sync before work
- Since 12 November: P-92 (Q-HUB-39, the guard counted lines and not text), P-93 (Q-HUB-40), P-103 (Q-HUB-50, a resume owed the whole doctrine again after the live copy was pulled), P-251 (Q-HUB-211) and P-469 (Q-HUB-422, the plans page asked for three times in one afternoon), each retired or noted on 13 and 14 November 2026 because the file is gone; lesson 486

### R-6-11. The compaction recall: the owner's messages filed whole and read before work, and the page read after

- Did: After a compaction the recall script printed the newest ten typed messages since the previous compaction, oldest first, with the count of the rest and the path of a file under the session scratchpad (named for the compaction) that held every one of them whole and in order, answered or not. The recall gate then held the main thread to reading and the status, without a latch, until Read results covering every line of that file were in the transcript; the page gate did the same until the status page was read. Where the file could not be written the print said the messages were in the transcript only.
- Spoke or acted: at a start after a compaction, and before each main-thread call until the reads were made
- Hook and function: `compact-recall.mjs` (221 lines on 2 November, `stretchSinceCompaction`, `saveRecall`, `markRecallDue`), `recallGate` and `pageGate` in `hook-dispatch.mjs`
- Told item: T-compact-recall-01
- Rules: CLAUDE-md-0751#12, doctrine-plans-md-0601#5, doctrine-plans-md-0601#6
- Why it was built: lesson 376 (recorded 1 October 2026), its third failure: a compaction keeps a paraphrase written by the session about what it was told, while the transcript still holds every message verbatim. Lesson 385 (recorded 5 October 2026) bounded the print to the newest ten typed after the last reply because it was a large share of a fresh context. Lesson 416 (recorded 20 October 2026) found that ten messages out of a long run is the summary's own mistake at a smaller size: after one compaction the stretch since the previous one was read by hand from the transcript in three pages, and that is where the day's asks were found, and the session went on in the voice it had before the compaction. It added the file, the gate that held the session to read it, and the notice of the compaction.
- The ask it states: lesson 416's general form, a print bounds what is shown and a gate bounds what is acted on before the whole has been read
- Today: back in part, in code, in a changed form. `hook-dispatch.mjs:782` (`fileTypedMessages`) files every typed message of the session whole in the session scratchpad at a start where the file is not there and adds to it after, `:938` (`recallDueLines`) gives the lines due, and `:1024` to `:1043` (`holdRead`) holds the main thread to reading until the file as it stood at the compaction has been read; `hook-dispatch.mjs:48` and `:49` say "a compaction's print names the file and the count of messages the file holds, and a file that cannot be written is one line that says so". `CLAUDE.md:26` says the same. The page gate has no counterpart.
- Missing today: the print of the newest ten messages in the start's own text, and the read of the status page after a compaction
- Since 12 November: P-494 (Q-HUB-445), P-497 (Q-HUB-448) and P-498 (Q-HUB-449), each retired because `compact-recall.mjs` is gone and recording that no recall file existed; lesson 486 and `plans/native/page.md:16`

### R-6-12. What counts as a message the person typed

- Did: The shared reader of the transcript decided whether an entry was a message the person typed. A slash command's entry (its name, its message, its local output) was the harness's own text, so it was not a correction and cleared no latch, with one tag pattern serving every reader; a message was judged by the time it was typed and not the time it was delivered, because the harness queues a message the moment it is sent; a task notification, a scheduled message, an agent's return and a message typed before the refusal cleared nothing.
- Spoke or acted: inside every guard that read the transcript for the person's newest message
- Hook and function: `transcript-tail.mjs` `isOwnerMessage` and `HARNESS_TAG`, read by `pending-guard.mjs`, `hook-dispatch.mjs` and the status
- Told item: none
- Rules: CLAUDE-md-0301#43, HANDOFF-md-0151#45, doctrine-plans-md-0601#45, doctrine-plans-md-0601#46
- Why it was built: lesson 441, A slash command counted as the person's message and held the session as a correction, because two readers had two tag lists (recorded 1 November 2026, measured 31 October): the dispatcher dropped the command tags at prompt time but `transcript-tail.mjs` excluded only three prefixes, so every reader that went through the transcript took a model switch for the person's newest message, and a message with no go-word is a correction that holds new starts, so a switch of model held the session and cleared nothing. The old plans page measures the queue rule on 3 October 2026: the harness queues a message the moment it is sent and delivers it later. The old handoff page lists as owed that a message typed mid-turn counts as a message from the person, found by a skeptic on 28 September 2026 and not yet reviewed.
- The ask it states: doctrine section 0e rule 3 and rule 14, and lesson 441's general form (a fact two readers must agree on is defined once)
- Today: back, in code. `transcript-tail.mjs:81` defines `HARNESS_TAG` and `:91` `isOwnerMessage`, which at `:92` to `:97` accepts a delivered queued prompt of human origin and at `:107` refuses a slash command's tags; the comment at `transcript-tail.mjs:79` says "The ONE definition ... so the correction check, the latch's clearing and every other reader agree". `hook-dispatch.mjs:30` to `:33` say "Only a message typed after the latch clears it". `guard-cases/transcript-tail.mjs:19` to `:21` hold the cases. `doctrine/hub.md:426` to `:428` and `doctrine/plans.md:743` hold the text.
- Missing today: nothing found
- Since 12 November: lesson 441 stands as written; found Q-HUB-101 names the file for the Drive guard's tail

### R-6-13. No table or grid anywhere a reader opens

- Did: A markdown table or any grid layout was refused in every tracked markdown file by `docs-check.mjs`, run from the hub and never forked. Chat replies, commit messages and pull request bodies were on the session, because the check cannot see them. A comparison that feels tabular is written as a list per item.
- Spoke or acted: at a commit and in the hub's shared gates, over every tracked markdown file
- Hook and function: `docs-check.mjs` over every tracked `.md`
- Told item: none
- Rules: CLAUDE-md-0001#47, doctrine-plans-md-0901#13, doctrine-plans-md-0901#16
- Why it was built: no lesson number is cited. The old plans page says the rule was in the doctrine the entire time and three files still accumulated 62 rows between them, `NOTES.md` among them, and "A rule nothing enforces is a preference"; the old instruction file adds that chat is where it happened again on 3 August 2026 and that tables arrive as pipe-and-dash noise on an iPad with the content lost. A ruling of 29 July 2026 after repeated offences made the list-per-item form the rule.
- The ask it states: doctrine section 2, the slots of structural habits that look like content and are not
- Today: back. `docs-check.mjs` stands, and `doctrine/hub.md:1129` still names it. `doctrine/plans.md:937` holds the rule in the old wording and `:947` "A comparison that feels tabular is written as a list per item, never as columns." `plans/native/page.md:156` holds the never-rule "No table or grid where the owner reads."
- Missing today: nothing found; the named places and the iPad reason stand only at `doctrine/plans.md:937`
- Since 12 November: found Q-HUB-36 and Q-HUB-153 to Q-HUB-154 and Q-HUB-308 (the checks' counting and scope); P-89

### R-6-14. The branch guard and the commit hook it generates

- Did: `branch-guard.mjs` read `.branch-guard` (`work=main`, optional promote and escape, and `also=` checks) and generated the commit hook: each `also=` check must exist and be executable or the commit is refused, and a commit on any branch but the work branch is refused. The old instruction file told every session to install it first, with `node branch-guard.mjs --repo . --install`, because the hook is installed only by `npm ci`'s prepare and by the repository's own SessionStart hook, and neither fires in a session rooted in a parent folder or one that only edits markdown.
- Spoke or acted: at a commit, and at a start for the install
- Hook and function: `branch-guard.mjs`, the generated `.githooks/pre-commit`, `.branch-guard`
- Told item: none
- Rules: CLAUDE-md-0001#52, CONFIG-md-0001#32, CONFIG-md-0001#34, CONFIG-md-0001#60
- Why it was built: the old instruction file counts nineteen branches on the remote when counted, seventeen of them from separate sessions between 21 July and 10 August 2026 that did as their harness told them, and seven stranded commits landing in one day before anything installed the guard. Lesson 107, A check that asserts a fact about one clone cannot be run in CI (ten runs of a step that never once went green, because `actions/checkout` leaves `.git/hooks` empty), gave `--artefact`. Lesson 135, A live commit hook rolled back to before two of its guards existed, records a clone reverted to an older commit whose installed hook, 1,247 bytes, lacked two checks, so a commit that should have been refused twice was refused once and a release carried a receipt for the previous commit's markup. Lesson 449 (recorded 1 November 2026) records the hook refusing every commit inside a rebase because HEAD is detached there. Lesson 370 is the session launched above the repositories.
- The ask it states: the old instruction file's item on the harness branch, and doctrine section 11
- Today: back. `branch-guard.mjs` stands; `.branch-guard:2` to `:5` hold "work=main" and the three `also=` lines (`example-check.mjs`, `privacy-check.mjs`, `plan-scope-check.mjs`); `.githooks/pre-commit` holds the "REFUSED — .branch-guard declares also=... and it is missing or not executable." refusals and the refusal of a commit off main; `.claude/hooks/session-start.sh:27` runs the install at every start; `session-brief.mjs:49` and `:50` print the install command where a repository has no `.branch-guard`; `doctrine/hub.md:112` to `:114` still tells the session to install it first. `plan-scope-check.mjs` is now a shell of 9 lines that prints that the check was retired and exits 0, so the third `also=` line runs and refuses nothing.
- Missing today: nothing found for the guard itself; the scope check it names is retired
- Since 12 November: found Q-HUB-156 and Q-HUB-587; lesson 449 stands as written

### R-6-15. The push guard and the branch on GitHub

- Did: `push-guard.mjs` let a push reach only staging or main in every repository, for the main thread and every agent, and refused the other forms of push, the connector's branch creation, file writes to other branches and pull-request merges. The baseline notes that main was unprotected on GitHub, so no barrier to a push to main came from GitHub: the barriers were the push guard, the plan gates and the hub's commit hook.
- Spoke or acted: before a push, and before the GitHub connector's write tools
- Hook and function: `push-guard.mjs` (346 lines on 2 November, 18 refusal sites carried from step 32 and 10 found by a search of return lines, so the carried figure stood until a method was written)
- Told item: none
- Rules: CONFIG-md-0001#57, CONFIG-md-0151#19
- Why it was built: lesson 382, Two failed routes were recorded as an impossible end, so a third was never tried and every branch removal fell to the person by hand (recorded 2 October 2026): on 28 July 2026 a push-delete through the relay died on a sideband disconnect and printed "Everything up-to-date" and the connector had no tool to remove a branch, and the record was written about the end rather than the routes. The harness names a `claude/*` branch in every repository, the hub's remote held nineteen branches when first counted and Jefferson-Photography-Studio's twenty-five, twenty of them `claude/*`. The fix has two halves: the guard stops new ones and `.github/workflows/branch-sweep.yml` removes what is there.
- The ask it states: doctrine section 11, only staging and main reach a remote
- Today: back. `push-guard.mjs` stands and `.github/workflows/branch-sweep.yml` stands. `CLAUDE.md:20` holds "`push-guard.mjs` lets a push reach only `staging` or `main`, and holds every push of either until a checker that changed nothing has passed that exact commit." `plans/native/page.md:154` holds "Only staging and main reach a remote." Whether main is protected on GitHub is the open item P-11 (`PROGRAM.md:619`) and was not read in this entry.
- Missing today: nothing found for the guard; the plan gates the baseline names beside it are retired
- Since 12 November: P-11 (branch protection), found Q-HUB-20, Q-HUB-535, Q-HUB-558 and Q-HUB-567

### R-6-16. The privacy, quotation, third-person and example checks

- Did: `privacy-check.mjs` failed any file that attached a diagnosis, health fact or identity disclosure to the person or attributed anything by name, and on the history and the commit messages through `privacy-history-check.mjs`. `quote-check.mjs` required every set-apart quotation to be declared as document, product-copy or analysis in a repository-local `.quote-allow`. `third-person-check.mjs` caught a source comment recording that a report was correct and whose it was, with `.third-person-allow` declared per file. `example-check.mjs` required every placeholder to be declared in `.example-allow`. The hub's own commit hook ran the example, privacy and scope checks, and a string a case wrote held no word the third-person check reads as a pronoun.
- Spoke or acted: at a commit, in the shared gates run by every repository's workflow
- Hook and function: `privacy-check.mjs`, `privacy-history-check.mjs`, `privacy-mirror-check.mjs`, `privacy-patterns.mjs`, `quote-check.mjs`, `third-person-check.mjs`, `example-check.mjs`
- Told item: none
- Rules: CLAUDE-md-0151#9, CLAUDE-md-0151#10, CLAUDE-md-0151#11, CONFIG-md-0001#77, CONFIG-md-0001#83, HANDOFF-md-0151#48, plans-seed-template-md-0001#26, plans-seed-template-md-0001#109
- Why it was built: lesson 52, The owner's person is not repo material (every pattern anchored on the name and was fitted to 787 real sites); lesson 108, The rule said never quote the owner and never name the owner; only the NAME half was gated, and five verbatim sentences sat in two repos with every check green, with three pattern rules measured against the real violations flagging 39, 138 and 227 files of honest prose, which is why the check is a list and not a pattern; lesson 183, A gate that lives in the hub and runs in two repos is a gate that does not exist (110 sites found when the third-person check was switched on in five more repositories, 59 of them real); lesson 230, The strings nobody has to state are the ones that get published wrong (four examples lifted from a real plan shipped on a public page); lesson 243, two lists for one idea, behind `binary-files.mjs`. The old handoff page records two lines of attribution pushed before the privacy gate caught them, because the hub's commit hook did not yet run it.
- The ask it states: doctrine section 9b, the privacy rule's three halves
- Today: back. All seven files stand. `.branch-guard:3` to `:5` run the example, privacy and scope checks at each commit, `.example-allow` and `.quote-allow` stand at the root, `plans/seed-template.md:14` and `:78` hold the seed's two lines, and `plans/native/page.md:152` holds "Nothing in any file quotes or names the repository's owner, or attributes a message to the owner." `doctrine/hub.md:188` to `:199` holds the text, including that every sibling repository owes the quote wiring. `.third-person-allow` is not at the root, as on 2 November.
- Missing today: nothing found
- Since 12 November: P-152 (the privacy and third-person checks listed tracked files and so missed new ones), P-89, found Q-HUB-100, Q-HUB-154 and Q-HUB-308

### R-6-17. The guard suite and its plants

- Did: `session-guards.test.mjs` ran the guards' cases and, with the plants switch, a copy of the guards for each check with that check taken out, each of which had to fail its case. It replaced the inherited session id with a planted one before any case ran and compared the planted status page and manager notes byte for byte after every case. `--plants --files=a.mjs,b.mjs` or `--plants --touched` ran only the plants of those guard files, `--dry` listed them and `--case=` narrowed the cases; the full run, once, over the integrated change, was the gate. A case returned through the helper that names the failed assertion and never a bare boolean, and one case listed any that did and was not on its declared list.
- Spoke or acted: when a step ran the suite, before a commit that edited a guard
- Hook and function: `session-guards.test.mjs` (9,056 lines on 2 November)
- Told item: none
- Rules: CLAUDE-md-0601#46, CLAUDE-md-0601#47, CLAUDE-md-0601#48, CONFIG-md-0001#65
- Why it was built: lesson 412, The suite shared the live session's id and could rewrite its status page (recorded 19 October 2026): a reviewer read the live status page's header and took it for a test plan's while a suite ran, because a case had written the page through the inherited variable. Lesson 413, The plants ran in full for an edit that touched one gate (recorded 19 October 2026): there is one plant for nearly every line of every gate, so an edit to one file waited on the plants of every other; the narrowing flags are a quick look and the full run is the gate.
- The ask it states: the old instruction file's item on the planted session and the narrowed plants, and doctrine section 0g
- Today: back, in part. `session-guards.test.mjs` stands at 1,450 lines with its cases in `guard-cases/`. `session-guards.test.mjs:6` and `:12` hold the plants switch and "--plants --files=a.mjs,b.mjs | --touched | --dry   narrow or list the plants", `:8` holds the case switch, `:85` holds "const DECOY = `sg-live-${process.pid}`" for the planted session, and `:336` is the case for the narrowed plants. The cases for the retired guards are not in it (a search for the Drive, keep-information, compaction, doctrine-read, pending, reply, fence, report and approved-plan guards in it finds nothing). Whether each case still returns through the helper that names the failed assertion was not looked for.
- Missing today: the cases and plants of the retired guards, and the full-run-once rule as a rule (it stands at `doctrine/hub.md:748` to `:751`)
- Since 12 November: P-54, P-105, P-163, P-164 and P-169 (findings against the runner, named in the baseline), P-555 (every root command file held to the suite's file list, 14 November 2026, `PROGRAM.md:6428`)

### R-6-18. A paragraph a gate enforces whole is replaced by one line

- Did: When a gate enforced a paragraph of the doctrine whole, that paragraph was replaced by one line reading "Enforced whole by:" and the gate's file name in backticks, with what it said and why staying in the lesson that recorded it, and the suite failed when such a line named a file the hub did not have, so a replacement could not point at a gate that was not there.
- Spoke or acted: when a paragraph of the doctrine was written, and in the suite
- Hook and function: `session-guards.test.mjs` (the case that reads the doctrine for the lines), no hook
- Told item: none
- Rules: CLAUDE-md-0601#39, doctrine-plans-md-0751#5, doctrine-plans-md-0751#8
- Why it was built: lesson 396, A paragraph a gate enforces whole stayed in the doctrine, which is read in full at every start and only grew (recorded 12 October 2026): the doctrine had about two and a half thousand lines, every rule that gained a gate kept its paragraph and gained a sentence naming the gate, and the gate and its paragraph could then move apart. Which paragraphs those are is the person's choice, from a list a session prepares.
- The ask it states: lesson 396's fix, and doctrine section 0e
- Today: text only. `doctrine/hub.md:725` to `:731` holds the rule, `doctrine/plans.md:768` and `:777` hold it and its check in the old wording, and lines such as `doctrine/plans.md:1058` ("*Enforced whole by:* `stop-guard.mjs`.") stand. A search of the live `.mjs` files for "Enforced whole" finds nothing, so no check fails on a line that names a missing file.
- Missing today: the check that a replacement line names a file that exists
- Since 12 November: P-268 (the list of paragraphs of the instruction file a gate enforces whole, `PROGRAM.md:708`)

### R-6-19. The seed's rules for running the suite, the plants and the dry listing

- Did: The seed's rules for a plan told a step that edited a guard file the suite covers to run every case, with no case filter, once after its last edit and before its commit; to write a case switch whose name holds a space whole inside double quotes; for the file steps run at one time, to run their own cases each in a run of its own, their new plants by key (a run that exits 0 whatever it finds, so the step reads each plant's line and strengthens the case where one says MISSED), and the suite's dry listing once, re-pointing a stale plant in a file the step owns and naming it in the report where it sits in another step's file; a suite case never to write into the working copy; the landing step to take the stale-plant list from the suite's own report and to run the whole suite after its last edit and before its first commit; a red case or a missed plant to be put right at the start of the next send and never after a run in the same send, except once in a file written in that send.
- Spoke or acted: in the plan's standing text, printed into each plan at the entry to plan mode
- Hook and function: `plans/seed-template.md` blocks rules-of-this-plan, parallel-rules, landing-step and landing-round, read by `plan-seed.mjs`; the suite's switches in `session-guards.test.mjs`
- Told item: none
- Rules: plans-seed-template-md-0001#36, plans-seed-template-md-0001#41, plans-seed-template-md-0001#110, plans-seed-template-md-0001#111, plans-seed-template-md-0001#112, plans-seed-template-md-0001#116, plans-seed-template-md-0001#121, plans-seed-template-md-0001#141
- Why it was built: no lesson number is cited. The seed gives its own reasons: "because a step that ran only its own new cases left an existing case stale and the runner was the first to see it red", "because the suite refuses a name cut at a space", and, for a review sent while a sibling step still edited, "judged a state that moved under it and bought nothing". Lesson 413 is the source of the narrowed plants switches the seed's fifth and sixth rules use.
- The ask it states: the plans page's description of the shape a plan arrives in (doctrine section 0e rule 4)
- Today: back as text, with the code partly kept. `plans/seed-template.md:18`, `:23`, `:78`, `:81`, `:84` and `:87` hold these lines as written, for example "A step that edits a guard file the suite covers runs every case of the suite, with no case filter, once after its last edit and before its commit". `session-guards.test.mjs:6` to `:12` still hold the plants, `--files=`, `--touched`, `--dry` and `--case=` switches. `plan-seed.mjs`, which printed the block into each plan, and `plan-land.mjs`, whose verb prove ran the dry listing, the plants, the whole suite and the seven checks in one command, are listed at `archive/RETIRED-FILES.txt:12` and `:13` and are gone.
- Missing today: the print of the standing text into a plan, and the one command that ran the dry listing, the plants, the suite and the checks together
- Since 12 November: none found that asks for the print or the command back

### R-6-20. The shipped check, the review's sequence rule and the shape a plan arrives in

- Did: The plan guard refused the approval call for a plan with steps whose Roadmap marked an open item as work, for a repository whose notes keep a roadmap, unless the session's transcript held, read after the plan file was first written, a git log of that repository naming its production and staging branch, and the plan's Shipped check had a line for the item, "not shipped, read against main and staging on <date>"; a line saying it shipped was refused as work already done. The manager fence passed that read on the main thread, a review agent could write nowhere outside the scratchpad, and the review refused an Order that put two steps with no shared repository or dependency in sequence. A take-up step only claimed, running alone and first, and the file steps ran at once.
- Spoke or acted: at the approval call of a plan, and at each review of a plan's Order
- Hook and function: `plan-guard.mjs` and `shippedCheckProblem` in `hook-dispatch.mjs` (`gitHistoryRead`, `reviewWriteProblem` in `plan-fence.mjs`), and the Sequence rule of `aim-review.md`
- Told item: none
- Rules: CLAUDE-md-0601#35, doctrine-plans-md-0301#47
- Why it was built: lesson 423, A plan named five shipped roadmap items as work to build because it was written from the notes' roadmap and no gate read the app (recorded 24 October 2026): a plan approved that morning named five items already on the app's main (a button that takes a look off a photograph, the turn of an oval mask, the full view's Fit, a look file that opens on an iPad, and the Firefox start tiles), and three reviews and every gate passed it because every gate that read the plan read the notes. The lesson says a quoted line proves the line exists and never that it is current, and that the check forces the read and the statement and cannot tell that the statement is true.
- The ask it states: doctrine section 0e rule 15 (a statement of state is read, never remembered), applied to a plan
- Today: in part, as text and in the review. `aim-review.md:122` holds "- Sequence: the Order is read for wall clock as well as for commands. ROUTE-REFUSED". `doctrine/hub.md:708` to `:713` holds the shipped-check passage and `doctrine/plans.md:426` the take-up shape. `plan-guard.mjs` is a shell of 35 lines that refuses only the choice popup and whose check prints "The plan check is retired" (`plan-guard.mjs:17`), and the fence is gone, so nothing reads a roadmap or a Shipped check.
- Missing today: the refusal at the approval call for a plan that marks shipped work as work, and the read-only limit on the review agent's writes
- Since 12 November: none found that asks for the shipped check back

### R-6-21. A push is not a release: the deploy is checked for that exact commit

- Did: The handoff check `handoff-check.mjs` would pass no handoff without the acknowledgement `--ack=deploy-green`, that for every branch pushed the deploy for that exact commit was checked and seen to conclude, and the doctrine added that a push is not a CI run: there must be a run whose head is the commit, and its log read.
- Spoke or acted: at a handoff, and in the doctrine's list of rules that get broken anyway
- Hook and function: `handoff-check.mjs --ack=deploy-green`
- Told item: none
- Rules: CLAUDE-md-0751#22
- Why it was built: lesson 53, A push is not a release, and `git push` succeeding feels exactly like shipping (fauxplane releases 1.24.1, 1.25.0, 1.25.1 and 1.26.0, 4 August 2026): four releases were pushed, reported as shipped and never deployed, a device staying on 1.24.0, because a privacy check newly wired that afternoon read an ordinary sentence about console warnings as a disclosure and stopped the deploy, and every push had been verified against the remote, which is the wrong fact. A session that adds a hard gate to a pipeline has just added a new way for its own work to silently not arrive, and is least likely to check because it watched the gate pass locally. Lesson 161, A push that creates no workflow run at all leaves the last commit's green tick standing in its place: two releases created no run at all, nothing was red because nothing had run, and the eye read the newest green row as the answer.
- The ask it states: lessons 53 and 161
- Today: back. `handoff-check.mjs:6` and `:278` stand with the `deploy-green` acknowledgement, and `doctrine/hub.md:826` to `:838` holds the passage, including that "A session adding a hard gate to a pipeline has just added a new way for its own work to silently not arrive". `plans/seed-template.md:59` has the landing step read the doctrine gates run for the pushed commit.
- Missing today: nothing found
- Since 12 November: none found

### R-6-22. The shared gates' wiring, the scope check's door and the findings folder

- Did: The old instruction file listed `docs-check.mjs` as run from a sibling with `node ../noahjefferson/docs-check.mjs .`; said the plan-scope check was wired only in Jefferson-Photography-Studio and every other sibling owed an `also=` line in `.branch-guard`, so that a sibling without it "has the rule and not the refusal"; and said `found/` holds one file per finding, keyed `Q-HUB-N`, so two sessions never edit one file, ending with one line of four kinds, read by a closing check.
- Spoke or acted: when a sibling repository adopted the hub's gates, and at a plan's close
- Hook and function: `docs-check.mjs`, `plan-scope-check.mjs`, `.branch-guard`, and the closing check of the found folder
- Told item: none
- Rules: CLAUDE-md-1051#21, CLAUDE-md-1201#11, CLAUDE-md-1201#20
- Why it was built: no lesson number is cited for the first and third. For the scope check the old page gives its own measurement of 21 September 2026 in Jefferson-Photography-Studio: an approved plan naming five items and a Files list also shipped a committed walk of 183 lines the plan said should stay in the scratchpad, a new gate, seven rewritten scope declarations and a decision-record edit, none approved, and the plan file was never reopened across the whole run; a session cannot watch itself, so a subagent judged it by reading the plan by path. Lesson 183 (a gate that lives in the hub and runs in two repositories does not exist) is the reason for the wiring obligation.
- The ask it states: the old instruction file's list of the shared gates
- Today: in part. `docs-check.mjs` stands and `doctrine/hub.md:1129` to `:1131` still holds the relative command. `plan-scope-check.mjs` is a shell kept at its path that prints that the check was retired and exits 0, so the `also=` line it was named in still runs and refuses nothing. `found/` stands, `doctrine/hub.md:1279` holds the line, and `program.mjs:10` holds "file <findings.json>                           files each finding: its file in found/, its item in the program, both counts raised". `CLAUDE.md:38` calls the files active project files.
- Missing today: the scope verdict that judged an approved plan's diff, and the sibling obligation that went with it
- Since 12 November: found Q-HUB-1, Q-HUB-5, Q-HUB-27, Q-HUB-38 and Q-HUB-70 against the scope check, from before the rebuild; none found that asks for it back

### R-6-23. What the harness's own permission classifier refuses

- Did: The old pages recorded, as behaviours that are not hub code, that the harness's classifier refuses an edit of the session's own permissions list whatever a plan says, refuses a command that destroys local work (a stash drop, a checkout or restore of a file, a clean, a reset) and an amend as destructive, and refuses text of the instruction file as self-modification. The pages told the review to mark a step that orders such a command as refused by the classifier, a plan not to edit the permissions list, a commit with a wrong message to be replaced by new commits and never amended, and the person to be handed the refused text as one paste block.
- Spoke or acted: when a plan was reviewed, written or run
- Hook and function: the harness's permission classifier (no hub file), the review's route check in `aim-review.md`
- Told item: none
- Rules: CONFIG-md-0001#40, aim-review-md-0001#33, doctrine-plans-md-0301#35, plans-seed-template-md-0001#28, HANDOFF-md-0301#17
- Why it was built: lesson 370 (measured 28 September 2026): the session that built the gates wrote the step that switches them on as the person's own, an edit to the environment's setup script, without trying the install itself, and when challenged the harness refused it as self-modification. Lesson 405 (recorded 18 October 2026): in automatic mode a command no rule names is judged by the harness itself and that spoiled whole sessions, so each repository's settings allow one prefix rule per command shape a plan lists. Lesson 458 (recorded 2 November 2026) adds that a plan does not edit the permissions list in a session the classifier judges. The seed gives the amend reason: "the harness's classifier refuses an amend as destructive and a send is spent on the refusal".
- The ask it states: lessons 370, 405 and 458, and the baseline's item 1.5
- Today: back, as text. `aim-review.md:116` holds "The harness's permission classifier is a third, and it is visible in no code.", `doctrine/plans.md:403` holds "A plan does not edit `permissions.allow` of the session's own", `plans/seed-template.md:15` holds the amend rule, and `.claude/settings.json:2` and `:3` hold `permissions.allow`. The classifier is the harness's and not a file of the hub.
- Missing today: nothing found in the hub
- Since 12 November: P-13 (permission rules per repository, named in the baseline)

### R-6-24. The pins, the workflows and the dependency updates

- Did: The baseline of 2 November listed `pin-check.mjs` (npm hygiene: `npm ci` never `npm install`, a lockfile beside every `package.json`, no undeclared dependency), `hub-pin-check.mjs` and `hub-gates-local.mjs` (every pin is a commit the hub's main reaches, and the gates run from the pinned commit), the seven workflow files holding 17 `uses:` lines of three actions pinned by a full commit with a tag comment, the shared gates workflow's Node 22 default, `.github/zizmor.yml`, and `zizmor==1.29.0` with 11 hashes, installed with hashes required, with an update to 1.31.1 open as pull request 14.
- Spoke or acted: in CI at each push, and when a sibling adopted a pin
- Hook and function: `pin-check.mjs`, `hub-pin-check.mjs`, `hub-gates-local.mjs`, `.github/workflows/`, `.github/requirements-ci.txt`
- Told item: none
- Rules: CONFIG-md-0001#78, CONFIG-md-0001#79, CONFIG-md-0001#87, CONFIG-md-0001#94, CONFIG-md-0001#95
- Why it was built: no lesson is cited by the baseline, which records how each item was read and the item that may change it (P-31 to P-34 for the updates, P-72 for the pin check, P-167 for the pin and local-run files). Lesson 334 (the rewrite of 18 September 2026 froze four of five recorded pins on commits no branch reaches, still served and still green) is the cause of `hub-pin-check.mjs`; lesson 53 names the stale mirror of a shared check as a different gate.
- The ask it states: the baseline's sections 4 and 5
- Today: back. `pin-check.mjs`, `hub-pin-check.mjs`, `hub-gates-local.mjs` and `.github/zizmor.yml` stand. `.github/requirements-ci.txt:17` holds "zizmor==1.31.1 \", so the update was made; the seven workflow files now hold 20 lines with `uses:`; `.github/workflows/hub-gates.yml:37` holds "default: '22'". The baseline file `CONFIG.md` is not in the tree, so the counts above are no longer listed anywhere as a baseline.
- Missing today: the baseline that listed these items and the item that may change each
- Since 12 November: P-31 (zizmor 1.29.0 to 1.31.1), P-72, P-167, and found Q-HUB-117, Q-HUB-144, Q-HUB-155, Q-HUB-249, Q-HUB-250, Q-HUB-310 and Q-HUB-378

### R-6-25. The cost instrument and the plan's measure

- Did: `session-cost.mjs` was the cost instrument: it printed the figures of a session's transcript, and a plan's close recorded them under the measure item by the program command's verb measure, every figure copied from the print. The plan's last step pulled the live clone when no other step ran, because it changes the gates under every agent.
- Spoke or acted: at a plan's close
- Hook and function: `session-cost.mjs` (408 lines on 2 November), `program.mjs` verb measure
- Told item: none
- Rules: CONFIG-md-0001#63, plans-seed-template-md-0001#88, plans-seed-template-md-0001#94
- Why it was built: no lesson is cited. The baseline says the file was tracked later (found untracked at 395 lines) and names P-10, the measure. The seed gives its own reasons: the instrument prints its figures and the manager records them, and the live-clone pull is last "because it changes the gates under every agent".
- The ask it states: the baseline's item on the cost instrument, and the seed's close step
- Today: back. `session-cost.mjs` stands and `program.mjs:12` holds "measure <session transcript> [--plan=<n>] [--root ...]   writes the close entry of the plan the instrument numbers n (the plan last approved without --plan) under P-10, from session-cost.mjs". `plans/seed-template.md:72` holds the text.
- Missing today: nothing found
- Since 12 November: P-10, and found Q-HUB-131, Q-HUB-134, Q-HUB-136, Q-HUB-153 and Q-HUB-589

### R-6-26. The app's harness guard and identifier guard, and the made-to-fail block

- Did: Two hooks of Jefferson-Photography-Studio met an agent that ran commands there. `tools/harness-guard.mjs` refused a node run on a file under the session scratchpad (a worktree's tracked files included) that did not print a MADE TO FAIL block in a `console.log` of its own, so a check of such a file was a child process of a scratch script that carried the block; `.claude/hooks/ident-guard.mjs` refused any tool call whose input carried a run of seven or more hexadecimal characters that no earlier tool result of the session printed, counting a hex run only as a whole word. The hub's agent rules told every agent to write that block and to write no such run. The old handoff page listed what each still owed: every scratchpad measurement script checked however the command reaches it, a block printed in any ordinary way passing and a comment alone not, only a script run as a measurement gated, a value printed by a command that failed counting as read, and trimming never losing an entry appended at the same moment.
- Spoke or acted: before a node run on a scratchpad file, and before any tool call of an agent
- Hook and function: Jefferson-Photography-Studio `tools/harness-guard.mjs`, `.claude/hooks/ident-guard.mjs` and `.claude/hooks/ledger.mjs`; the hub's `agent-rules.md` and `aim-review.md`
- Told item: none
- Rules: HANDOFF-md-0151#33, HANDOFF-md-0151#34, HANDOFF-md-0151#35, HANDOFF-md-0151#41, HANDOFF-md-0151#42, HANDOFF-md-0151#50, agent-rules-md-0001#50, agent-rules-md-0001#51, agent-rules-md-0001#52, agent-rules-md-0001#53, agent-rules-md-0001#54, aim-review-md-0001#31, aim-review-md-0001#32
- Why it was built: lesson 437, The app's identifier gate kept one ledger for every thread and refused an honest value printed in the calling thread's own run (recorded 29 October 2026): the shared ledger was capped near four megabytes and trimmed from the front, so one thread's results pushed another's earlier print off the file, an agent's own commit id was refused and the refusal latched the agent and cost a send. Lesson 370 lists the two hooks among those that ran zero times in a session launched above the repositories. Lesson 371, Work on a gate is written as the outcome it must produce, never as what could get past it (recorded 29 September 2026), is why the old handoff page writes each owed item as an outcome.
- The ask it states: the old handoff page's findings and the agent rules' made-to-fail lines
- Today: back, as text, with the hooks in the app. `agent-rules.md:28` and `:29` hold both rules as written, "Every scratch script prints, before its own results, a MADE TO FAIL block" and "EVERY FILE UNDER THE SCRATCHPAD IS RUN THROUGH A HARNESS."; `aim-review.md:107` to `:116` hold the two hooks; `hook-dispatch.mjs:87` names `ident-guard.sh` and `ident-guard.mjs` among the shims it recognises. The two hooks and the ledger are files of the other repository and are not in this checkout, so their present behaviour was not read.
- Missing today: whether the hooks hold the outcomes the handoff page listed, which this checkout cannot show
- Since 12 November: none found in the hub

### R-6-27. A whole plan pasted into chat

- Did: The old handoff page records among the session's defects of 28 September 2026 that it pasted a whole plan into chat instead of saying what it was doing, and put it into the doctrine as rule 4 of section 0e, with a reminder injected on each message that carried rules 1, 2 and 4.
- Spoke or acted: at each message, through the UserPromptSubmit reminder
- Hook and function: the dispatcher's UserPromptSubmit reminder in `hook-dispatch.mjs`
- Told item: none
- Rules: HANDOFF-md-0151#52
- Why it was built: no lesson number is cited. The handoff page names it among the session defects found while building the gates, with the estimated statuses forty minutes off the clock (see R-5-2).
- The ask it states: doctrine section 0e rule 4
- Today: in part. `hook-dispatch.mjs:50` to `:52` say the UserPromptSubmit event prints the one line and files the typed message, and no reminder of rules is printed. `plans/native/page.md:37` holds "Brief before the button. One turn says what a page does and why and asks nothing, the owner decides, and only then does the page go up for a signature."
- Missing today: the injected reminder, and any line against pasting a plan
- Since 12 November: none found

### R-6-28. The lessons check failing where the app sat beside the hub

- Did: `lessons-check.mjs` failed wherever Jefferson-Photography-Studio was checked out beside the hub, because lesson 369 cites that repository's `tools/owner-images.mjs`, which stood only on an unmerged branch; CI did not see it because there the citation read as unverified. Merging that branch was the remedy.
- Spoke or acted: when the check ran with the app beside the hub
- Hook and function: `lessons-check.mjs`
- Told item: none
- Rules: HANDOFF-md-0151#56
- Why it was built: found while building the gates and recorded as found and not fixed on the old handoff page (28 September 2026); no lesson number is cited.
- The ask it states: the old handoff page's list of what was found and not fixed
- Today: `lessons-check.mjs` stands, and lesson 369 still cites "GATE Jefferson-Photography-Studio:tools/owner-images.mjs" in its first line. Whether the check still fails with the app beside the hub was not run.
- Missing today: not read
- Since 12 November: found Q-HUB-142, Q-HUB-213 and Q-HUB-582

### R-6-29. The rules version a plan pins

- Did: The agent rules file carried a version number that plans pointed to, and while the file's version was not the plan's the dispatch gate sent no step, so the rules the agents followed were the rules the plan was approved with. A change to the file raised the version and landed only when no plan was in force, as the last step of the plan that made it.
- Spoke or acted: before each send of an agent
- Hook and function: `rulesGate` and `rulesPinProblem` in `hook-dispatch.mjs`, `rulesProblem` in the plan guard
- Told item: none
- Rules: agent-rules-md-0001#1
- Why it was built: lesson 435, A plan was refused one fault per approval call and each refusal latched (recorded 29 October 2026): the rules line had been part of the approved scope since lesson 433, an amendment could not carry a new version, and a send refused for a stale version is answered by a new plan through plan mode; the lesson raised the file's version to 2 and rewrote the sentence that said to amend the Rules line.
- The ask it states: lesson 435's last change
- Today: in part, as text. `agent-rules.md:3` holds "Rules version: 6" and `:7` holds "A change to the rules below raises the version, and lands only when no plan is in force, as the last step of the plan that makes it". A search of the live `.mjs` files for `rulesGate` and `rulesPinProblem` finds nothing, so no send is refused for a stale version.
- Missing today: the refusal of a send under a stale version
- Since 12 November: none found

### R-6-30. No agent reads a clock

- Did: The rule that no agent reads a clock because the status command stamps every time the person sees.
- Spoke or acted: in the agent rules every agent read first
- Hook and function: the status command of `report.mjs`, which wrote the clock's time into every status
- Told item: none
- Rules: agent-rules-md-0001#17
- Why it was built: see R-5-2: five statuses in a row on 28 September 2026 carried estimated times forty minutes off the clock, and three on 29 September carried 02:12 to 02:17 while the clock read 02:07; no lesson is cited.
- The ask it states: doctrine section 0e rule 2, read from the clock and never estimated
- Today: the line stands and its reason is gone. `agent-rules.md:19` holds "and no agent reads a clock: the status command stamps every time the owner sees." and `report.mjs` is listed at `archive/RETIRED-FILES.txt:11`, so no status command stamps anything. `plans/native/page.md:155` holds "Every time given to the owner is California time."
- Missing today: the stamping command
- Since 12 November: P-146 (see R-5-2)

### R-6-31. The wall line before a send

- Did: Before a step went, one written sentence answered whether the step still served the item's acceptance, whether the item still served the thesis, and whether what was just seen moved either; it stood in each agent's report after its verdict word and in the review's hand-back, and a no was an eject. No gate refused a send for lacking it: step 58 of the redesign plan removed `judgedGate`.
- Spoke or acted: before each send, in each report and each hand-back
- Hook and function: `judgedGate` (removed at step 58 of the redesign plan), the agent rules at version 6 and `aim-review.md`
- Told item: none
- Rules: doctrine-plans-md-0001#21, doctrine-plans-md-0001#22, doctrine-plans-md-0751#14, doctrine-plans-md-0751#15
- Why it was built: lesson 407, The next step was sent on a hand-back the manager had not judged in writing (recorded 19 October 2026): nothing recorded that the reading happened, so a gate required a line for each hand-back. Lesson 417 (recorded 20 October 2026): that line could be any sentence, so the gate was made to want five named parts for a hand-back and four for the step about to go, and the lesson says it could not tell that any part was true, ten characters of filler satisfying it. Step 58 removed the gate because those lines recorded that a judgement was made and could not show it was sound.
- The ask it states: the redesign's design part 2, the wall line
- Today: back, as text and as a rule of the agents. `agent-rules.md:24` holds "THE WALL LINE IS ONE SENTENCE, FIRST AFTER THE VERDICT WORD IN EVERY REPORT AND HAND-BACK.", and `doctrine/plans.md:65`, `:69`, `:797` and `:801` hold the passages ("*Held by:* no gate").
- Missing today: the five-part and four-part judgement lines and the gate that demanded them, which step 58 had already taken out
- Since 12 November: none found that asks for them back

### R-6-32. The plan mode the harness restores at a resume

- Did: A container restart could bring plan mode back to the main thread and to every agent sent after it while the approval marker still matched the plan file. The approval call was then refused as already approved but passed on a go-word typed after the restore; an Artifact publish was refused until a reply said that plan mode began at a restart, with no latch; the person's exit from plan mode in the app, and an exit under auto mode, wrote no marker; and a refusal for an exit under auto mode set no latch.
- Spoke or acted: at the approval call, at a publish, and at the end of plan mode
- Hook and function: `restartedPlanMode` in `report.mjs`, `restartPublishGate` and `APPROVED_NO_LATCH` in `hook-dispatch.mjs`, `endsWithGoWord` in `plan-guard.mjs`, `recordAppExit`, `AUTO_EXIT_NOTE` and `AUTO_EXIT_NO_LATCH` in `approved-plan-guard.mjs`
- Told item: none
- Rules: doctrine-plans-md-0301#16, doctrine-plans-md-0301#18, doctrine-plans-md-0301#19, doctrine-plans-md-0601#17
- Why it was built: lesson 432, Instructions, doctrine and hooks outrank the notices the harness prints (recorded 28 October 2026): measured three times in one morning, a notice of plan mode printed after the approval was answered with an exit call and the approval needed a second press, and each cost the person another message. Lesson 460 (recorded 2 November 2026): after a resume on 1 November between 05:43 and 05:48 California time the first publish raised an approval popup and four messages were typed about it before anything said what it was. The old plans page adds that four fixes of this one state were made at four walls before it was stated whole, and that on 3 October 2026 the same plan was approved twice.
- The ask it states: lessons 432 and 460
- Today: gone as code, kept as text. `doctrine/plans.md:351` to `:357` hold the passage, including "A publish is refused until a reply says the plan mode began at a restart (`restartPublishGate`, LESSONS §460)". A search of the live `.mjs` files for `restartedPlanMode`, `restartPublishGate`, `APPROVED_NO_LATCH`, `recordAppExit` and `AUTO_EXIT_NO_LATCH` finds none; `endsWithGoWord` stands at `hook-dispatch.mjs:317` and serves the typed-word hold.
- Missing today: the refusals and the first-reply line they asked for
- Since 12 November: P-17 (the harness's blind areas, named in the baseline), found Q-HUB-303 and Q-HUB-305 against the earlier fixes

### R-6-33. A new plan is drawn on the top tier and an amendment stays where it runs

- Did: The plan check faulted a plan last written by a reply served below the top tier, unless the approval marker named a plan with a step of its Order open, so an amendment stayed on its running tier even after plan mode had removed the marker, because the previous approval kept beside it, with the plan's title, said the plan was the same.
- Spoke or acted: at the approval call of a plan
- Hook and function: `plan-guard.mjs` plan check (Q-HUB-412)
- Told item: none
- Rules: doctrine-plans-md-0451#3
- Why it was built: no lesson number is cited; the old page names the finding Q-HUB-412.
- The ask it states: doctrine section 0e rule 4
- Today: reversed in text and gone in code. `doctrine/plans.md:453` holds the old line, and `plans/native/page.md:59` holds "A page is drawn on whatever tier serves the thread, which is the owner's switch." `plan-guard.mjs` is a shell. `hook-dispatch.mjs:1078` (`servingModel`) reads the model serving the main thread for the tier holds.
- Missing today: the fault for a plan drawn below the top tier, which the short page now allows
- Since 12 November: found Q-HUB-412

### R-6-34. A matter the record settled is not served as a choice

- Did: At each serving of an open choice the record was read for whether it settled the matter; if it did, the item was acted on or dropped, and an option that skipped what the doctrine required (a status page republished only at a plan's end, a commit identity changed on a reading) was struck and not recommended.
- Spoke or acted: each time a choice was written or written again
- Hook and function: none (judgement; no gate can read whether a record settles a matter)
- Told item: none
- Rules: doctrine-plans-md-0451#18
- Why it was built: lesson 465, A matter the record had settled was served as a choice fifteen times, and a recommendation that broke a standing rule went with it (recorded 2 November 2026): the commit identity was put up as a choice at 16:37 California time on 31 October and served thirteen more times between 06:37 and 07:11 the next morning, once at the top of every reply the environment's git hook forced, with the recommendation flipping once; at 05:45 a question whether to republish the status page recommended the option that breaks the rule that the page is updated at each status. Four messages were typed to stop it and three go-words were needed to send an amended plan back through the button.
- The ask it states: lesson 465's test, and lessons 258, 438 and 450
- Today: back, as text. `doctrine/plans.md:487` holds "At each serving the record is read for whether it settles the matter". `plans/native/page.md:32` holds "Bring back to the owner only a choice that is the owner's, with the recommended option first." and `:34` ends "A choice is offered only where each option leaves the work whole and the record cannot rank them."
- Missing today: nothing found
- Since 12 November: none found

### R-6-35. A call a gate must see goes in a turn of its own

- Did: A call a gate had to see was sent in a turn of its own: a tool result returned in the same assistant turn is not yet in the transcript when a later call's hook in that turn runs, so a Read, a note or a Grep sent beside the judged call was not seen and the call was refused as unread; the refusal words of the gates that read an earlier call said so.
- Spoke or acted: before a call a gate judged against an earlier call
- Hook and function: the gates that read an earlier call (Q-HUB-327), among them the reads gate and the plan gate's name check
- Told item: none
- Rules: doctrine-plans-md-0451#49, doctrine-plans-md-0451#50
- Why it was built: no lesson number is cited; the old page names the sixth finding of the take-up of 8 November, Q-HUB-327.
- The ask it states: doctrine section 0e rule 13
- Today: text only. `doctrine/plans.md:586` and `:590` hold the rule and the words. The live hold on the standing pages reads the transcript through a widening tail (`hook-dispatch.mjs:1032`), and the refusal words of the live holds were not read for this sentence.
- Missing today: the refusal words that said a same-turn read was not seen
- Since 12 November: none found

### R-6-36. Refusals of the dispatch gate that set no latch

- Did: These refusals of the dispatch gate set no latch because something other than the person's next message answered each: a send the approved plan's Steps did not hold, a Standing step not on the Standing line or neither the review nor a route check, any send once no Standing step named the review file (answered by a new plan through plan mode and the button); a send while no approved plan was in force (answered by entering plan mode); a send past the plan's priced count (answered by a new plan that raised the line); a move the review gate refused, the plan's first send and the first after an eject, a failure, a refusal or a correction (answered by sending the review step); a send the rules gate refused (a new plan with the current version); a send the reads gate refused (answered by reading the file); and a send while the main thread was served by the top tier (answered by the person's switch of model, said in the reply's first line).
- Spoke or acted: before each send of an agent or a step
- Hook and function: `dispatchGate`, `reviewGate`, `reviewDue`, `rulesGate`, `readsGate`, `approvalSetProblem`, `reviewRecordProblem`, `servingModel` and `FENCE_NO_LATCH` in `hook-dispatch.mjs`
- Told item: none
- Rules: doctrine-plans-md-0601#8, doctrine-plans-md-0601#9, doctrine-plans-md-0601#10, doctrine-plans-md-0601#11, doctrine-plans-md-0601#12, doctrine-plans-md-0601#13, doctrine-plans-md-0601#26
- Why it was built: the old page says twenty-five refusals are not ends of a route, "because something other than the owner's next message answers each and a latch would only add a wait for the owner to a miss that changed nothing". Lesson 435 (recorded 29 October 2026) measured the cost for the plan's shape: a plan reached the button three times in a few minutes and each refusal latched until a message arrived. Lesson 424 (recorded 26 October 2026): a refusal whose remedy is a read must leave the read open, and the latch behind two name checks refused the read that answers it.
- The ask it states: doctrine section 0e rule 14
- Today: the gates are gone and the principle is kept in code. `doctrine/plans.md:617` to `:635` hold the list. `hook-dispatch.mjs:30` to `:33` hold "A refusal of hold 1 or 3, or of an agent's call, writes none", and `:1344` lists the live holds (the read hold, the typed word hold, the latch hold, the manager hold, the plan file hold, the eject hold, the walk hold, the decision hold, the run tier hold and the send tier hold). A search for `dispatchGate`, `reviewGate`, `rulesGate` and `readsGate` in the live `.mjs` files finds none; `servingModel` stands at `hook-dispatch.mjs:1078`.
- Missing today: the review gate, the rules gate, the reads gate and the priced-count gate, which are the entries of the dispatcher's sends
- Since 12 November: none found

### R-6-37. Refusals of the approval guard, the reply guard and the identifier guard that set no latch

- Did: Five more refusals set no latch: the approval guard's refusal of a write of a finished plan's file (answered by entering plan mode and writing the next plan there); the reply guard's refusal of the main thread's Read of a file of the record, because the reads gate already held every send until it was read, while a refusal of any other call kept its latch; the plan gate's refusal of the approval call for a name the session had not seen (answered by a read that shows the name, or by the file existing); the plan gate's refusal for a fault of the plan's shape (answered by a write of the plan file), while the talk before the plan was the one refusal that still latched; and the app's identifier guard's refusal of the approval call, which still refused and whose guard was untouched.
- Spoke or acted: at the approval call and at a Read of the record
- Hook and function: `FINISHED_PLAN_NOTE` and `planPhase` in `approved-plan-guard.mjs`, `replyReadOfRecord` in `reply-guard.mjs`, `NAMES_NO_LATCH`, `SHAPE_NO_LATCH` and `noLatchRepoRefusal` in `hook-dispatch.mjs`
- Told item: none
- Rules: doctrine-plans-md-0601#14, doctrine-plans-md-0601#21, doctrine-plans-md-0601#22, doctrine-plans-md-0601#24, doctrine-plans-md-0601#25
- Why it was built: lesson 424 (recorded 26 October 2026): the plan gate's name check read the last 16 MB of the transcript and never looked on disk, so a bare file name a tool result had printed the day before counted as made up, and the app's identifier check had forgotten an identifier by trimming its ledger; each refusal latched, so the Read that would have shown the value was refused as well, and together they cost a plan three sends and two messages. Lesson 435 (recorded 29 October 2026): a plan was refused one fault per approval call and each refusal latched; the check mode of the plan guard was made to print every fault in one run, a finished plan held nothing against the next, and the reply guard's refusal of a Read of the record was given no latch.
- The ask it states: doctrine section 0e rule 14, as lessons 424 and 435 changed it
- Today: gone as code, kept as text. `doctrine/plans.md:637` to `:677` hold the entries. A search of the live `.mjs` files for `FINISHED_PLAN_NOTE`, `NAMES_NO_LATCH`, `SHAPE_NO_LATCH`, `noLatchRepoRefusal`, `replyReadOfRecord` and `planPhase` finds none, and `plan-guard.mjs --check` prints "The plan check is retired" (`plan-guard.mjs:17`).
- Missing today: the whole-plan check before the talk turn, and each refusal
- Since 12 November: none found that asks for the check back

### R-6-38. A refusal inside an agent latches that agent alone, the first shell-shape refusal latches nothing, and the status carries the refusal

- Did: A refusal inside an agent was written under that agent's id, so every later call of that agent was refused but its own return and its own report, and the main thread and the other agents were not held. An agent's first refusal for the shape of a shell line (a `cd`, commands joined, a variable assignment in front, a write by redirect) set no latch and was answered by rewriting the line; the second latched the agent. The main thread read an agent's refusal from the status print, which carried every hook refusal each agent received, and reported it.
- Spoke or acted: at an agent's refused call, and at each status
- Hook and function: `shapeFaultFirst` and `SHAPE_FAULT_MARK` in `hook-dispatch.mjs`, the status print of `report.mjs`
- Told item: none
- Rules: doctrine-plans-md-0601#15, doctrine-plans-md-0601#40
- Why it was built: the old plans page measures it three times on 4 October 2026: one agent's refused first command latched the whole session and ended the other agent's run, and each time the person had to write again to restart the work. Lesson 404 (recorded 18 October 2026): a refusal inside an agent latched it, and the latch refused its own report write, so an agent stopped at its first refusal left its step with no report file. Lesson 415 (recorded 20 October 2026): the rules-first refusal latched an agent at its very first call, so the first such refusal now sets none and says the next call is the Read of the rules.
- The ask it states: doctrine section 0e rule 14 and lessons 404 and 415
- Today: in part, in code. `hook-dispatch.mjs:30` to `:33` hold "A refusal of hold 1 or 3, or of an agent's call, writes none", so an agent's refusal writes no latch for the session. `doctrine/plans.md:648` to `:651` and `:731` to `:741` hold the text. The first-refusal exception, the report write that passes the latch and the status print are not in the live code (`report.mjs` is gone).
- Missing today: the report an agent writes through its refusal, and the status line that carried each agent's refusals to the main thread
- Since 12 November: none found

### R-6-39. An instruction in a file stops nothing

- Did: The old plans page states as a standing fact, after the stop guard's account, that an instruction in a file never once refused the commit it forbade, and that the rule a session has to remember at the end of four hours is not the same object as the rule the harness runs regardless, which is the escalation the branch guard is built on.
- Spoke or acted: as a standing statement of method
- Hook and function: none
- Told item: none
- Rules: doctrine-plans-md-0901#34
- Why it was built: no lesson number is cited. The statement follows the account of 22 August 2026, when a reply ended "I'm waiting on it" over a background CI poll and went quiet, the fourth time and the second time after the rule existed and was indexed in two instruction files.
- The ask it states: doctrine section 0e
- Today: text only, beside a different position. `doctrine/plans.md:1047` holds "**This is the same escalation `branch-guard.mjs` is built on.**" The short page holds `plans/native/page.md:21` "A control is something a session's own words cannot satisfy." and `:44` "A hold is the last catch and never what steers."
- Missing today: nothing is missing as a statement; the page and the old line differ on how much to rely on a hold
- Since 12 November: none found

### R-6-40. An agent's first call is the read of the rules, made alone

- Did: The seed told an agent that its first call is the Read tool on the agent rules, made alone, with no other call in the same turn, because a first call sent beside another was refused and latched an agent on 3 November.
- Spoke or acted: at an agent's first call
- Hook and function: `rulesFirst` in `plan-fence.mjs`, with `plans/seed-template.md` block rules-of-this-plan
- Told item: none
- Rules: plans-seed-template-md-0001#11
- Why it was built: lesson 404 (recorded 18 October 2026): the rules are one file a plan points at and an agent is sent only a plan path and a step number, so it met the rules only if it chose to read them, and nothing enforced the first rule of the file. Lesson 415 (recorded 20 October 2026): the refusal of every other first call latched an agent at its first call, so the first such refusal says the next call is the Read.
- The ask it states: lessons 404 and 415
- Today: back, as text and in the roles. `plans/seed-template.md:8` holds the line, `.claude/agents/worker.md:9` holds "Read the short page first, at /home/user/noahjefferson/plans/native/page.md, as your first call and alone, and follow it." The fence that refused is gone (`plan-fence.mjs` at `archive/RETIRED-FILES.txt:7`).
- Missing today: the refusal and the no-latch first refusal
- Since 12 November: none found

### R-6-41. Commit identity, no trailer, and who pushes

- Did: The seed told each plan that every commit was made under the container's default git identity with a plain message carrying no chat link, no model's name and no trailer whatever the harness's attribution reminder asked, and that nothing was pushed except by the take-up step and the landing step, each fetching the remote's main, rebasing on top and pushing main as a fast-forward, never forced, with a conflict in `PROGRAM.md` alone resolved by hand so both sessions' items stood.
- Spoke or acted: in each plan's standing text, and at a commit
- Hook and function: the landing command's commit verb refusal, the repository's commit hook, `push-guard.mjs`
- Told item: none
- Rules: plans-seed-template-md-0001#27, plans-seed-template-md-0001#29
- Why it was built: no lesson number is cited. The old instruction file gives the count: the harness's reminder put a chat link or a model's name in 365 of 372 commits on one production branch, all 127 on the hub and 120 of 127 pull request descriptions before anyone stopped it. Lesson 465 records the commit identity put up as a choice on 31 October 2026 and served fourteen times.
- The ask it states: doctrine section 9b and the never-rules
- Today: back. `plans/seed-template.md:15` holds the text; `plans/native/page.md:153` holds "No chat link, model name or trailer goes in a commit or a pull request."; `.githooks/commit-msg` stands; `.claude/skills/landing/SKILL.md:8` to `:10` and `:23` hold the fetch, the rebase and the check that the remote's head has not moved before one push; `push-guard.mjs` holds each push. The landing command that refused a message of more than one line is gone (`archive/RETIRED-FILES.txt:13`).
- Missing today: the landing command's refusal of a long message or a trailer, which the commit hook now covers in part
- Since 12 November: none found

### R-6-42. The doctrine marker and the workflow pin move together

- Did: An app's doctrine marker and the calling workflow's hub pin moved together or not at all, because a commit that adopted one without the other met the hub pin check at the commit.
- Spoke or acted: at a commit in a sibling repository
- Hook and function: `hub-pin-check.mjs`
- Told item: none
- Rules: plans-seed-template-md-0001#47
- Why it was built: lesson 334 (the rewrite of 18 September 2026 froze four of five pins on commits no branch reaches, both records agreeing on a commit on no branch). The seed gives no further reason.
- The ask it states: lesson 334
- Today: back. `hub-pin-check.mjs` stands, and `plans/seed-template.md:57` holds the line.
- Missing today: nothing found
- Since 12 November: P-167, and found Q-HUB-155 and Q-HUB-249

### R-6-43. The take-up step: claim the item and keep the title clean

- Did: The first step of a plan only claimed: it read `PROGRAM.md` whole, ran the program command's verb claim with each named key and the plan file's path, which set State to planned and Plan to the plan's first-line title and changed no other field, so a seed printed by another session skipped the item. The plan's title was copied whole into the entry, so it was written with no phrase the third-person check refuses, and `PROGRAM.md`, which passes the Read tool's limit, was searched with Grep for the keys and read at the lines around each entry.
- Spoke or acted: as the first step of a plan, and in the plan's standing text
- Hook and function: `plan-seed.mjs` block take-up, take-up-new and take-up-batch, `program.mjs` verb claim
- Told item: none
- Rules: plans-seed-template-md-0001#61, plans-seed-template-md-0001#63, plans-seed-template-md-0001#71, plans-seed-template-md-0001#79
- Why it was built: the seed's own reason: "a seed printed by another session reads an entry whose State is open as work to take". No lesson is cited.
- The ask it states: doctrine section 0e rule 4, the shape a plan arrives in
- Today: back in part. `program.mjs:9` holds "claim P-12 P-13 --plan <plan file>             sets each open item planned, with the plan's title on its plan line", `program.mjs:26` and `:27` import the privacy and third-person patterns, and `plans/seed-template.md:63`, `:66` and `:69` hold the blocks. `plan-seed.mjs`, which printed them into a plan, is gone.
- Missing today: the print of the take-up block into a plan, and the form for work with no entry yet (the program's verbs hold no such form)
- Since 12 November: Q-HUB-473 (`program.mjs:3`, the five commands)

### R-6-44. The close step: findings filed, lessons written, items closed

- Did: A plan's close step read `PROGRAM.md` whole and wrote the item's state from the step reports, done where every step handed back DONE; wrote each unfixed Found line as one entry of one JSON file in the scratchpad and ran the program command's verb file on it, which wrote one file in `found/` and one open program item for each, raising the counts and printing each key; ended each found file, after one empty line, with one line of its own kind (Fix in, Not the repository's, or Not placed); added each finding passed in from another session in the session's own words; ran the verb lesson for a line opening Lesson; and named each filed key beside the line it came from, key by key and never as a range.
- Spoke or acted: at a plan's close
- Hook and function: `plan-seed.mjs` block close-step, `program.mjs` verbs done, file and lesson
- Told item: none
- Rules: plans-seed-template-md-0001#89, plans-seed-template-md-0001#90, plans-seed-template-md-0001#91, plans-seed-template-md-0001#92, plans-seed-template-md-0001#93
- Why it was built: the seed says every Found line of a plan's reports not marked fixed "is a finding and stands only in those reports until it is filed". No lesson is cited.
- The ask it states: doctrine section 0e rule 4, and the old instruction file's item on `found/`
- Today: back, in code. `program.mjs:9` to `:13` hold the verbs claim, file, done, measure and lesson, `program.mjs:18` to `:20` hold the findings file's shape and the four kinds, and `plans/seed-template.md:72` holds the block. The close is made by a session by hand where the print of `plan-seed.mjs` is gone.
- Missing today: the print of the close step into a plan
- Since 12 November: Q-HUB-473

### R-6-45. The landing step: one landing, the close in the program and the keys

- Did: The seed's landing blocks told a plan's landing step to read the program's count lines, its newest keys and the found folder's newest key from the working copy and take the next free keys; to run the done verb for the items the take-up set to planned, leaving open with its step's reason any item whose finding a report said was not put right; to write the unfixed Found lines as one JSON file and run the file verb; to give each found file its kind line; to add the findings passed in, in the first round's landing step only; to run the lesson verb; and the repository's commit hook ran the example, privacy and scope checks at each commit.
- Spoke or acted: as a plan's last step, and in its last step of each round
- Hook and function: `plan-seed.mjs` blocks landing-step and landing-round, `plan-land.mjs`, `program.mjs`
- Told item: none
- Rules: plans-seed-template-md-0001#122, plans-seed-template-md-0001#130, plans-seed-template-md-0001#131, plans-seed-template-md-0001#132, plans-seed-template-md-0001#133, plans-seed-template-md-0001#145, plans-seed-template-md-0001#146
- Why it was built: the seed's own reasons: another session can land entries between the print and the rebase, so the keys are read again at the time of use from the remote's head; the take-up can have found an entry under a later key than the one printed. No lesson is cited.
- The ask it states: doctrine section 0e rule 4
- Today: back in part. `plans/seed-template.md:84` and `:87` hold the blocks as written, `program.mjs:9` to `:13` hold the verbs, `.claude/skills/landing/SKILL.md:8` to `:23` hold the landing, and `.branch-guard:3` to `:5` hold the commit hook's checks. `plan-land.mjs` and `plan-seed.mjs` are listed at `archive/RETIRED-FILES.txt:12` and `:13` and are gone.
- Missing today: the landing command's verbs prove, commit and push, and the seed's print of these blocks
- Since 12 November: Q-HUB-473; P-555 (`plan-land.mjs` retired and absent, `PROGRAM.md:6428`)
