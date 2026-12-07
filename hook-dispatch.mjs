#!/usr/bin/env node
/**
 * THE HUB'S HOOKS ARE ONE SMALL DISPATCHER (plans/native-setup.md, Part D).
 *
 * Three rules keep a hook: where a push may go, nothing personal in a repository, and the check before a push. Everything else a
 * session's hooks once ran is retired. What is left here is the entry for the nine events the family wires:
 *
 *   PreToolUse     the choice popup (AskUserQuestion) is refused in every repository; push-guard.mjs, from this folder, judges the call
 *                  and its refusal is returned (the check before a push is always on); a tool that is not a read is refused when the
 *                  push guard did not run cleanly; then five holds, in this order, each wrapped so that an error inside it passes
 *                  the call and prints one line to the error output, and none of them refusing a read of the main thread (READS) but the
 *                  connector hold, which refuses a read through a connector unless it was handed over, as the connector hold says; an agent
 *                  that is held after a refusal is refused its reads too, as the latch hold of an agent says):
 *                    0. the read at a start (holdRead): after a start, a clear or a compaction the main thread may only read until the
 *                       short page, doctrine/never.md and doctrine/hub.md have each been read whole, in the hub's copy or in a checkout of
 *                       the hub; after a compaction the file of the typed messages (`fileTypedMessages`, written whole at a start only where it is not
 *                       there and otherwise added to, and kept current by `keepTypedMessages`) is due as well, where it is there, as far as the lines it held at the compaction (`recallDueLines`; due whole where
 *                       no count is recorded), and a resume makes nothing due;
 *                       an agent is not held by it (HOOK_DISPATCH_READ_HOLD=off is its test seam).
 *                    1. the typed word: a newest typed message that is the word stop by itself, or has it as a whole sentence, and has no
 *                       go-word at its end (a sentence ends at a full stop, an exclamation mark, a question mark or a line's end, and
 *                       the word beside another word in its sentence is no stop) holds every call of
 *                       the main thread and of every agent but a read (and TaskStop on the main thread, an agent's own hand-back);
 *                       a newest typed message with no go-word at its end holds the main thread's new starts (Agent, Task,
 *                       SendMessage, Workflow, and a write of a file that is neither directly under ~/.claude/plans/ nor in the
 *                       session scratchpad). A later message ending with go, ok, continue, approved or yes lifts either, and so does
 *                       an approval of a plan at the button (the result of ExitPlanMode opening "User has approved your plan") that
 *                       comes after the message. A task notification, an agent's hand-back, hook feedback, a restart notice, a
 *                       slash command's entry and a system reminder are harness text and set or lift nothing. A typed message still
 *                       waiting in the queue (waitingMessages) holds as a delivered one does, its refusal says a message is waiting and
 *                       prints it, and it lifts nothing. A message the queue passed over (passedOverMessages: still in the queue, never
 *                       delivered, and a message typed after it has arrived) holds nothing where it is no stop, the later message being read
 *                       in its place; a stop among them holds as a delivered stop does, the main thread and every agent, until a typed
 *                       message that arrived after it ends with a go-word or an approval at the button follows it, with a refusal that opens
 *                       STOP PASSED OVER, prints the message and says the queue passed it over.
 *                    2. the latch: a main-thread call the dispatcher refused (the popup, the push guard, a repository's own hook)
 *                       writes a latch file for the session; while it stands the main thread passes only reads and TaskStop, and the
 *                       refusal repeats what was first refused. Only a message typed after the latch clears it. A refusal of hold 1
 *                       or 3 writes none for the main thread, and no refusal of an agent's call writes one for the main thread.
 *                    3. the manager does no work: on the main thread, a write of a file that is neither directly under
 *                       ~/.claude/plans/ nor in the session scratchpad, a git command that changes a repository, and a Bash line that
 *                       writes a file outside the scratchpad by a redirect, sed -i or tee, are refused. An agent is not held by it.
 *                    4. the approved page (holdPlan): on the main thread, a write of a file under ~/.claude/plans/ passes only in plan
 *                       mode; where the call does not say its mode it passes, as before.
 *                    the drawn page (holdDrawn): on the main thread, a write of a file under ~/.claude/plans/ passes only once the piece-of-work
 *                       procedure (plans/native/skills/piece-of-work/SKILL.md) has been read whole since the session's last compaction, or since its
 *                       start where there was none, in the hub's copy or in a checkout of the hub; it sets no latch, an agent is not held by it, and
 *                       HOOK_DISPATCH_READ_HOLD=off is its test seam too.
 *                  the change of directory hold (key `cd`, directly after the latch hold): a Bash line of the main thread or of an agent that
 *                       runs cd, pushd or popd as a command, at any depth of the line as the shell reader gives its commands, is refused
 *                       with words that open CHANGE OF DIRECTORY and say that every path is written in full, that git takes -C and npm
 *                       takes --prefix, and that the same line sent again with full paths lifts it. The words cd, pushd or popd inside a
 *                       quoted string are no command. It sets no latch for the main thread. An agent's first refusal by it writes no latch
 *                       for that agent and its words say so; a second one writes it.
 *                  an agent held after a refusal (the latch hold, for an agent): where the dispatcher refuses an agent's call, by the choice
 *                       popup, the push guard, a hold of the list or a repository's own hook, a latch for that agent is written, a file named by
 *                       the session and the agent's id in the folder that holds the main thread's (`setAgentLatch`). While it stands every later
 *                       call of that agent is refused, with words that open HELD AFTER A REFUSAL, repeat what was first refused and say that
 *                       another command, tool or wording for the same end is a second route and that the agent writes its report and hands
 *                       back REFUSED with the refusal's words. Two kinds of call pass it: the agent's own return (AGENT_RETURN) and a Write or an
 *                       Edit of a step's report, a file directly in `progress/` of the scratchpad named `step-N-report.txt` or
 *                       `step-N-K-report.txt`. A typed message does not remove it, and nothing does while that agent lives; the main thread and
 *                       every other agent are not held by it. An agent the typed word hold refuses under a stop is held the same way. The report
 *                       that passes is the report of the step the agent was sent: its number is read from the opening of the agent's own
 *                       record with the page (`agentSent`), and another step's report does not pass; where the record is not found or names no
 *                       step, the report of any step passes.
 *                  the page's files hold (key `files`, directly after the change of directory hold): a call of an agent that writes a file, by Write,
 *                       Edit, MultiEdit or NotebookEdit or by a Bash line whose redirect, `sed -i` or `tee` writes one, passes only where the file
 *                       is in the session scratchpad or is named by the part headed Files this page may change of the page the agent was sent. The
 *                       agent's own record is found by its id (`agentRecord`, with the readers of agent-read.mjs, loaded as the other readers are)
 *                       and the page is read from the record's opening, in both shapes it has: the words the main thread sent, and the last line of
 *                       the harness's note on a run script's task. Each path of the part is taken from the root of each repository of the session,
 *                       and one that ends with a slash stands for every file under that folder. Where the record is not found or cannot be read,
 *                       names no page, or the page holds no such part, only a write in the scratchpad passes, and the words say which it was. The words
 *                       open WRITE OUTSIDE THE PAGE'S FILES and say that nothing lifts it for the agent. A git command is not judged by it, nor is a
 *                       call of the main thread.
 *                  the connector hold (key `connector`, directly after the page's files hold): a call of a connector's tool, a tool named mcp__ and its
 *                       server's name and `__` and its own name, by the main thread or by an agent. The servers claude-code-remote, ccd_session and github are
 *                       the session's own and are not judged (what reaches GitHub is the push guard's). A tool that does not read is refused, with words that
 *                       open CONNECTOR WRITE, name the tool and say that a session writes nothing through a connector and that nothing in a session lifts it:
 *                       the act is made in that service by a person. A tool reads where its name opens or ends with get, list, search, read, describe, status or
 *                       count, as the old plan guard read it, or where it is one of six named reads on its own server: download_file_content on the Drive
 *                       connector, download_gmail_attachment on the mail connector, suggest_time on the calendar connector, and guide, query and export on the
 *                       documents connector. A read through the Drive connector is judged as the Drive guard judged it before 12 November 2026
 *                       (`driveRead`, with its words): a listing of recent files, a search of the whole Drive's text and a search whose clauses use or, not or
 *                       != are refused; a search passes only where each folder it names is in an index of handed-over files (tools/owner-images.json) or was
 *                       returned by an earlier call of the session, or each title it names is a whole phrase of the newest typed message; a read by id passes
 *                       only for an id in the index or one a result of the session returned. A read through any other connector is refused for an agent, and
 *                       for the main thread passes only where the newest typed message names what is read: mail, email, inbox or gmail for a server whose
 *                       name holds mail; calendar, event or meeting for one whose name holds calendar; doc or docs for one whose name holds doc; and for any
 *                       other, its server's name. Those refusals open CONNECTOR READ, and say that what is read through a connector is what was handed over and
 *                       that a typed message that asks for it lifts this for the main thread. It sets no latch for the main thread; a refusal of an agent's call
 *                       writes that agent's latch.
 *                  the send hold (key `send`, directly before the run tier hold): on the main thread a call of Agent or Task and a launch of a Workflow
 *                       pass only as a walk (`isWalkSend`), as the hub's run script launched for a page that stands as it was approved, or as a worker or
 *                       a checker sent the path of such a page, the word step and a number, whatever model serves; the tier of the thread and the order of
 *                       the script's launch and a step stay with the run tier hold. Every other send is refused, with words that open NO PAGE BEHIND THIS
 *                       SEND and say that a read by an agent before a page exists is item P-654 and is not built. It sets no latch.
 *                  the readers hold (key `readers`, directly after the manager hold): on the main thread, in every mode, a Bash line passes only
 *                       where every command in it, at any depth as the shell reader gives its commands, is a reader, and no redirect in it writes a
 *                       file. A reader is judged as the old plan guard judged one (`notReader`): the first word is in a list of readers, and the
 *                       ones that can write when asked to carry a limit each (`sed` only as a print, `find` with no action that runs or writes,
 *                       `sort` with no output file, `awk` with no redirect, `tee` and `xargs` never, `git` only with a reading subcommand in its
 *                       reading form). `node` passes in three forms only: with --check; on the program.mjs of a copy of the hub (`hubCopies`) with
 *                       `stands`, alone or with --check; and on the session-guards.test.mjs of such a copy with --plants --dry, alone or with
 *                       --files= and names. `gh` is a reader only as `gh api` with the method GET named, or with no method named and no field or
 *                       input. What the shell reader cannot read as commands is refused. The words open NOT A READER, name the command, say that
 *                       the main thread's shell reads and a worker does the rest, and say that the line is sent again with readers or the Read,
 *                       Grep or Glob tool is used. It sets no latch, and an agent's call is not judged by it.
 *                  the decision hold (key `decision`): on the main thread the button (ExitPlanMode) is refused, with words that open NO DECISION ON
 *                       THIS PAGE, unless the newest typed message ends with a go-word and was typed after the last write of the newest page under
 *                       ~/.claude/plans/; and, with words that open NO BRIEF BEFORE THIS BUTTON, unless the main thread's record holds a final reply
 *                       written after the page's last write and before that go-word was typed. A final reply is a reply of the main thread that holds
 *                       text and no call of a tool (entries that share a message id are one reply). The brief is that reply, and a go-word typed
 *                       after it lifts the hold. An entry whose model reads `<synthetic>`, the harness's own words at a usage limit's refusal, is no
 *                       reply. It sets no latch, and an agent's call and a folder with no page pass.
 *                  Then each repository's own hooks run. Where the handling of a call before a tool runs throws outside a hold, the dispatcher
 *                       prints one line that opens THE DISPATCHER FAILED with the error and refuses the call where its tool is not a read
 *                       (dispatcherFailure): a tool of READS, TaskStop, an agent's own return and the one Bash line that is `git -C`, the installed
 *                       copy's full path and `pull --ff-only origin main`, with nothing joined to it, pass. No latch is written, for the main thread
 *                       or for an agent. HOOK_DISPATCH_THROW=main plants the failure for a case.
 *   Stop         on the main thread, stop-guard.mjs from this folder is run once with the payload on its input and its refusal is
 *                  returned, whether or not a repository's settings carry a shim for it; then each repository's own other hooks.
 *   SessionStart   no agent_id: at a startup or a resume this folder's own copy of the hub, and any hub checkout beneath or beside the
 *                  launch folder, are brought forward from the remote's main (`bringForward`); the lines are printed, then the one
 *                  line naming the short page, then each repository's own hooks and what they print. After the short-page line, at a
 *                  startup or a resume, one more line names the repositories when the launch folder is not itself a repository and two or
 *                  more sit directly beneath it (`moreThanOneRepoLine`); it tells and refuses nothing. Then the typed messages of the session
 *                  are filed in the session scratchpad (`fileTypedMessages`): the file is written whole only where it is not there, and otherwise each
 *                  typed message it does not hold is added to its end, so a record that was cut takes nothing out of it; a compaction's print names
 *                  the file and the count of messages the file holds, and a file that cannot be written is one line that says so. Last, at a startup or a
 *                  resume, one line that opens RUN WITH NO END names each launch of the main thread's record that has no later notice of its end
 *                  and that no earlier start of that kind has ended (`runWithNoEndLine`): its id, the first eighty characters of what the call
 *                  said it was launching, and the time of the launch in California time. A start whose source is a compaction prints none, and
 *                  nothing is printed where none is counted. A later start of source startup or resume ends a launch (`runsOut` counts it no
 *                  more), as a restart of the container ends every process it launched. At a startup or a resume, after the line that tells the
 *                  serving tier, one line that opens LIMIT is printed where a usage limit refused requests of the main thread after its newest reply
 *                  (`limitRefusals`, `limitLine`); it is the same line as at a typed message, and a start whose source is a compaction prints none.
 *   UserPromptSubmit   the one line, then (main thread) the line that tells the serving tier, then, where a usage limit refused requests of the thread
 *                  after its newest reply (an entry of the type assistant whose `apiError` reads usage_limit_reached and whose model reads
 *                  `<synthetic>`; an agent's or a sidechain's is not counted), one line that opens LIMIT: how many, the times of the first and the
 *                  last in California time, the harness's words, and the time the limit is due back, from `resetsAt` of the newest (`limitRefusals`,
 *                  `limitLine`); then each typed message the queue passed over that no earlier prompt has printed, whole, under a line
 *                  that opens A MESSAGE THE QUEUE PASSED OVER with the time it was typed in California time (`freshPassedOver`; what was printed is
 *                  recorded in a folder beside the latch's, which PASSED_OVER_DIR moves for a case, so that it is printed once), then the typed message the
 *                  prompt carries is added to the end of the file of the typed messages
 *                  (`keepTypedMessages`; before a send of an agent or a workflow passes it adds the typed messages the tail holds as well), and each message
 *                  passed over is added there too where the file does not hold it (`filePassedOver`), then
 *                  each repository's own hooks and what they print.
 *   every other event  each repository's own hooks.
 *
 * `node hook-dispatch.mjs --install` writes the wiring of the nine events into the user-level settings file. It runs from a stable
 * clone (the setup script puts one at ~/.claude/hub), so a broken edit in a working copy cannot refuse its own fix.
 *
 * Its own fault does not let every call through: a hold that throws passes the call and prints one line to the error output, an error thrown at
 * an event other than PreToolUse is printed and the event exits 0, and an error thrown while a call is handled before its tool runs, outside a
 * hold, is told and refuses what is not a read (`dispatcherFailure`), with the one way out said in the words. It imports only node's own modules.
 */
import { existsSync, readFileSync, writeFileSync, appendFileSync, readdirSync, mkdirSync, realpathSync, statSync, rmSync, openSync, readSync, closeSync } from 'node:fs';
import { join, dirname, resolve, basename } from 'node:path';
import { homedir, tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

// The readers of a transcript and of a shell line are loaded here and not imported statically, so a copy of the dispatcher without
// them still runs every other decision (push-guard.mjs does the same); a hold that needs one then errors, and an error passes the call.
let tail = null;
let shell = null;
try { tail = await import('./transcript-tail.mjs'); } catch { tail = null; }
try { shell = await import('./shell-words.mjs'); } catch { shell = null; }
// The push guard's reading of a checker's answer serves the walk of a page as well: one reading, held by the push guard's own cases.
let pushGuard = null;
try { pushGuard = await import('./push-guard.mjs'); } catch { pushGuard = null; }
// The readers of a session's agents (`sessionFiles`, `agentFiles`) find an agent's own record; loaded here as the readers above are, so a copy
// of the dispatcher with no agent-read.mjs beside it still runs, and the hold that needs the record then says it could not be loaded.
let agentRead = null;
try { agentRead = await import('./agent-read.mjs'); } catch { agentRead = null; }

const HUB = dirname(fileURLToPath(import.meta.url));
const EVENTS = ['SessionStart', 'UserPromptSubmit', 'PreToolUse', 'PostToolUse', 'PostToolUseFailure', 'Stop', 'PreModelSwitch', 'PostModelSwitch', 'ConfigChange'];
const READS = new Set(['Read', 'Glob', 'Grep', 'WebFetch', 'WebSearch', 'ToolSearch', 'TaskList', 'TaskGet',
  'ListAgents', 'ReadNotifications', 'EnterPlanMode', 'ExitPlanMode', 'Skill']);
// Repo shims that only call a hub script: run once per event, not once per repo, as this folder's script.
const SHARED_SHIMS = new Set(['plan-guard.sh', 'stop-guard.sh']);
// The hook shims of the app's identifier guard. A stop of a task the session itself launched is not put to it.
const IDENT_SHIMS = new Set(['ident-guard.sh', 'ident-guard.mjs']);
// Events the repositories' own hooks are not asked about.
const NO_REPO_HOOKS = new Set(['ConfigChange', 'PreModelSwitch', 'PostModelSwitch']);

/** The one line every start and every prompt prints. */
export const PAGE_LINE = `HOW WORK GOES HERE: the short page, ${HUB}/plans/native/page.md. The procedures and the roles are files under ${HUB}/plans/native/skills and ${HUB}/plans/native/roles. The push guard and the check before a push hold every push of staging and main, and the choice popup is refused.`;

/**
 * Write the user-level wiring.
 * @returns {string} the settings file written. Existing hooks from other sources are kept; any earlier hook-dispatch entry is
 *   replaced, so running it on every session start never stacks duplicates.
 */
export function install() {
  const file = process.env.HOOK_DISPATCH_SETTINGS_FILE || join(homedir(), '.claude', 'settings.json');
  let s = {};
  try { s = JSON.parse(readFileSync(file, 'utf8')); } catch { /* none yet */ }
  s.hooks ??= {};
  for (const ev of EVENTS) {
    const kept = (s.hooks[ev] ?? []).filter((g) => !JSON.stringify(g).includes('hook-dispatch.mjs'));
    kept.push({ matcher: '', hooks: [{ type: 'command', command: `node "${join(HUB, 'hook-dispatch.mjs')}" ${ev}`, timeout: 120 }] });
    s.hooks[ev] = kept;
  }
  // An approval taken with "clear context" is a DENY of ExitPlanMode; it is off by default, and this keeps it off.
  s.showClearContextOnPlanAccept = false;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(s, null, 2) + '\n');
  try { installRoles(); } catch (e) { process.stderr.write(`hook-dispatch.mjs: the roles were not written at the user level: ${e?.message ?? e}\n`); }
  return file;
}

/** The folder the harness lists custom agents from for every project: the user-level agents folder. */
const agentsDir = () => process.env.HOOK_DISPATCH_AGENTS_DIR || join(homedir(), '.claude', 'agents');

/**
 * Write the hub's worker and checker roles at the user level, from this copy's `plans/native/roles/`, so that a session started in any
 * repository of this container lists them. The documentation gives a role already in that folder when a session starts as listed from the
 * start; a folder made after a session started was taken up only about half an hour later on 28 November 2026, so the roles are written before a start, by the
 * setup script's install, and again at every start for the next one. A session's own `.claude/agents/` holds a role of the same name over
 * them. An older copy is written over with the hub's text.
 * Why: a role the harness lists only from the launch folder never reached an app's session.
 * @returns {string[]} the files written.
 */
export function installRoles() {
  const dir = agentsDir();
  mkdirSync(dir, { recursive: true });
  return ['worker', 'checker'].map((name) => {
    const file = join(dir, `${name}.md`);
    writeFileSync(file, readFileSync(join(HUB, 'plans', 'native', 'roles', `${name}.md`), 'utf8'));
    return file;
  });
}

/**
 * The repos this session can touch.
 * @param {string} root  the launch directory.
 * @returns {string[]} absolute repo roots under it (itself included when it is one) and, launched inside a repo, beside it; minus a
 *   launch-directory repo whose own settings already run.
 */
export function reposUnder(root) {
  const out = [];
  const scan = (dir) => { try { return readdirSync(dir).map((n) => join(dir, n)); } catch { return []; } };
  const at = resolve(root);
  const cands = [at, ...scan(at)];
  if (existsSync(join(at, '.git'))) cands.push(...scan(dirname(at)));
  for (const d of new Set(cands.map((x) => resolve(x)))) {
    if (!existsSync(join(d, '.git'))) continue;
    if (d === at && existsSync(join(d, '.claude', 'settings.json'))) continue;
    out.push(d);
  }
  return out;
}

/**
 * Does a settings matcher select this event?
 * @returns {boolean} tool events match on tool name, SessionStart on source, every other event always.
 */
function matches(event, m, p) {
  if (!m || m === '*') return true;
  if (event !== 'PreToolUse' && event !== 'PostToolUse' && event !== 'PostToolUseFailure' && event !== 'SessionStart') return true;
  const subject = event === 'SessionStart' ? (p.source ?? '') : (p.tool_name ?? '');
  try { return new RegExp(`^(?:${m})$`).test(subject); } catch { return m === subject; }
}

/**
 * Read one hook run's outcome.
 * @param {object} r  a spawnSync result.
 * @returns {{deny: boolean, reason: string, out: string, status: number|null, err: string}} a refusal is exit 2 or a JSON decision
 *   of deny/block, the two shapes the family's hooks use. `status` is the raw exit code.
 */
function outcome(r) {
  const out = r.stdout ?? '', err = r.stderr ?? '';
  let j = null;
  try { j = JSON.parse(out.trim()); } catch { /* plain text */ }
  const jsonDeny = j?.hookSpecificOutput?.permissionDecision === 'deny' || j?.decision === 'block';
  if (r.status === 2 || jsonDeny) {
    const reason = j?.hookSpecificOutput?.permissionDecisionReason || j?.reason || err.trim() || out.trim() || 'refused';
    return { deny: true, reason, out, status: r.status, err };
  }
  return { deny: false, reason: '', out, status: r.status, err };
}

/**
 * Run one command as a hook.
 * @returns {{deny: boolean, reason: string, out: string, status: number|null}} see `outcome`; `error` is set when it never started.
 */
function run(command, raw, projectDir, timeoutS = 60) {
  const r = spawnSync('bash', ['-c', command], {
    input: raw, cwd: projectDir, encoding: 'utf8', timeout: timeoutS * 1000,
    env: { ...process.env, CLAUDE_PROJECT_DIR: projectDir },
  });
  // A hook that exits without reading its stdin breaks the pipe, and spawnSync reports EPIPE although the hook ran and its exit
  // status is there. Only a hook that never produced a status (it could not start, or timed out) is an error.
  if (r.error && r.status === null) return { deny: false, reason: '', out: '', status: null, err: '', error: r.error.message };
  return outcome(r);
}

/**
 * Is the id a main-thread stop names one a launch result of the session printed?
 * @returns {boolean} true only for the main thread's TaskStop whose id (at least six letters, digits, hyphens and underscores) occurs
 *   in a tool result of the transcript; false for every other call and for any transcript that cannot be read.
 */
function idInLaunchResult(p) {
  if (p?.agent_id || p?.tool_name !== 'TaskStop') return false;
  const id = String(p.tool_input?.task_id ?? p.tool_input?.shell_id ?? '').trim();
  if (!/^[A-Za-z0-9_-]{6,}$/.test(id) || !p.transcript_path) return false;
  try {
    const file = String(p.transcript_path);
    if (statSync(file).size > 16 * 1024 * 1024) return false;
    for (const line of readFileSync(file, 'utf8').split('\n')) {
      if (!line.includes(id)) continue;
      let e = null;
      try { e = JSON.parse(line); } catch { continue; }
      const c = e?.message?.content;
      if (e?.type !== 'user' || !Array.isArray(c)) continue;
      for (const b of c) {
        if (b?.type !== 'tool_result') continue;
        const t = typeof b.content === 'string' ? b.content : JSON.stringify(b.content ?? '');
        if (t.includes(id)) return true;
      }
    }
  } catch { return false; }
  return false;
}

/**
 * Is a folder a checkout of the hub?
 * @returns {boolean} true when it has a `.git` of its own and holds this dispatcher's file and the doctrine's index at its top.
 */
export function isHubCheckout(dir) {
  try { return existsSync(join(dir, '.git')) && existsSync(join(dir, 'hook-dispatch.mjs')) && existsSync(join(dir, 'DOCTRINE.md')); } catch { return false; }
}

/**
 * Bring this folder's own copy of the hub, and each checkout of the hub among the session's repositories, forward from the remote's main.
 * @param {object} p  the SessionStart payload: `source`, `cwd`.
 * @param {{copy?: string, root?: string, repos?: string[], git?: Function, seconds?: number}} [opts]  the copy, the launch folder the
 *   repositories are found under, those repositories, the git runner `(dir, args) => {ok, out}` and the seconds each git call is given.
 * @returns {string[]} one line for each copy: brought forward, by how many commits and with five of their subjects at most; already
 *   current; or left as it stands and why (another branch than main, uncommitted changes, a fetch that failed). [] for a compaction,
 *   an agent's start, or no copy to look at. Any failure is a line, never a thrown error. The only change made is a fast-forward merge
 *   of `origin/main` into a copy on main with nothing uncommitted.
 */
export function bringForward(p, opts = {}) {
  if (p?.agent_id || !(p?.source === 'startup' || p?.source === 'resume')) return [];
  const seconds = opts.seconds ?? 20;
  const git = opts.git ?? ((dir, args) => {
    const r = spawnSync('git', ['-C', dir, ...args], { encoding: 'utf8', timeout: seconds * 1000, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } });
    return { ok: r.status === 0 && !r.error, out: String(r.stdout ?? '').trim(), err: String(r.stderr ?? r.error?.message ?? '').trim() };
  });
  const copies = [];
  const seen = new Set();
  const add = (dir, label) => {
    let key = resolve(dir);
    try { key = realpathSync(dir); } catch { /* the path as written */ }
    if (seen.has(key) || !isHubCheckout(dir)) return;
    seen.add(key);
    copies.push({ dir, label });
  };
  add(opts.copy ?? HUB, 'the gates\' copy');
  let repos = opts.repos;
  if (!repos) { try { repos = reposUnder(resolve(String(opts.root || p?.cwd || process.env.CLAUDE_PROJECT_DIR || process.cwd()))); } catch { repos = []; } }
  for (const r of repos) add(r, `the hub checkout ${r}`);
  const lines = [];
  for (const { dir, label } of copies) {
    const reasons = [];
    const branch = git(dir, ['rev-parse', '--abbrev-ref', 'HEAD']);
    if (!branch.ok) reasons.push('its branch cannot be read');
    else if (branch.out !== 'main') reasons.push(`it is on the branch ${branch.out}`);
    const dirty = git(dir, ['status', '--porcelain']);
    if (!dirty.ok) reasons.push('its changes cannot be read');
    else if (dirty.out) reasons.push('it has uncommitted changes');
    const fetched = git(dir, ['fetch', 'origin', 'main']);
    if (!fetched.ok) { lines.push(`HUB COPY (${label}): left as it stands, the fetch failed${reasons.length ? ` and ${reasons.join(' and ')}` : ''}.`); continue; }
    const behind = git(dir, ['rev-list', '--count', 'HEAD..origin/main']);
    const n = behind.ok ? Number(behind.out) : NaN;
    if (!Number.isInteger(n)) { lines.push(`HUB COPY (${label}): left as it stands, how far it is behind cannot be read${reasons.length ? ` and ${reasons.join(' and ')}` : ''}.`); continue; }
    if (reasons.length) { lines.push(`HUB COPY (${label}): left as it stands, ${reasons.join(' and ')}; ${n} commit${n === 1 ? '' : 's'} behind origin main.`); continue; }
    if (n === 0) { lines.push(`HUB COPY (${label}): already current.`); continue; }
    const subjects = git(dir, ['log', '--format=%s', '-5', 'HEAD..origin/main']);
    const merged = git(dir, ['merge', '--ff-only', 'origin/main']);
    if (!merged.ok) { lines.push(`HUB COPY (${label}): left as it stands, it cannot be fast-forwarded; ${n} commit${n === 1 ? '' : 's'} behind origin main.`); continue; }
    const list = subjects.ok && subjects.out ? `: ${subjects.out.split('\n').filter(Boolean).join('; ')}` : '';
    lines.push(`HUB COPY (${label}): brought forward by ${n} commit${n === 1 ? '' : 's'}${list}.`);
  }
  return lines;
}

/**
 * The one line a start or a resume prints when the session holds more than one repository.
 * @param {object} p  the SessionStart payload: `source`, `agent_id`.
 * @param {string} root  the launch folder.
 * @returns {string} the line (no line break), naming the folders of the repositories beneath the launch folder, when the event has no
 *   agent_id, its source is startup or resume, the launch folder has no `.git` of its own and `reposUnder` finds two or more repositories
 *   directly beneath it; '' in every other case, a launch folder that is itself a repository included. It reads only; it can refuse nothing.
 */
export function moreThanOneRepoLine(p, root) {
  if (p?.agent_id || !(p?.source === 'startup' || p?.source === 'resume')) return '';
  const at = resolve(String(root));
  if (existsSync(join(at, '.git'))) return '';
  const names = reposUnder(at).filter((d) => dirname(d) === at).map((d) => basename(d));
  if (names.length < 2) return '';
  return `MORE THAN ONE REPOSITORY IN THIS SESSION: ${names.join(', ')}. None of them loaded its own roles, settings or instruction file. Sessions are started with one repository, the app alone: ${HUB}/plans/native/running.md`;
}

// ---- the three holds at PreToolUse ----

/** The go-words: a typed message whose LAST word is one of these is a go message. The list is fixed. */
export const GO_WORDS = ['go', 'ok', 'continue', 'approved', 'yes'];
const wordsOf = (t) => String(t ?? '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ');
/** @returns {boolean} true when, case and punctuation set aside, the last word of the text is a go-word. */
export function endsWithGoWord(text) { const w = wordsOf(text); return GO_WORDS.includes(w[w.length - 1]); }
// The word stop holds only by itself: a sentence is the word and nothing else. A sentence ends at a full stop, an exclamation mark, a question mark or the end of a line;
// within it only its words are read, so a comma, a quotation mark or a dash counts for nothing. The word beside another word in its sentence (a negative before it, the
// words hook or guard after it, "stopped") is no stop, and the message is read as any other.
/** @returns {boolean} true when a sentence of the text is the word stop and nothing else, in any case, said once or several times. */
export function hasStopWord(text) {
  return String(text ?? '').split(/[.!?\n\r]+/).some((s) => {
    const w = s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
    return w.length > 0 && w.every((x) => x === 'stop');
  });
}
/** @returns {boolean} a stop message: the word stop by itself or as a whole sentence, and no go-word at the end. */
export function isStopMessage(text) { return hasStopWord(text) && !endsWithGoWord(text); }

const WHY_WORD = 'Why: without the hold the work goes on over a message and the message is never answered, and only the one who typed it can say it was answered, which is what the go-word is. ';
const WHY_LATCH = 'Why: another route to the same end puts the session\'s judgement above the control that refused it. ';
const WHY_MANAGER = 'Why: the top tier is paid for judgement, and the cheapest tier that holds the rules does the rest. ';
const STOP_TEXT =`STOP: the newest typed message is the word stop by itself, or has it as a whole sentence, and does not end with a go-word, so every call is held, the main thread's and every agent's. `
  + 'Only reads pass, TaskStop on the main thread, and a write of a plan file directly under ~/.claude/plans/ made in plan mode (an agent may still hand back what it has, and write its own report or progress note, a file directly in progress/ of the session scratchpad). The session\'s own entry to plan mode and the button are refused. '
  + `A later typed message whose last word is one of ${GO_WORDS.join(', ')} lifts it, and so does an approval of a plan at the button given after it. `
  + WHY_WORD
  + 'Say in plain text what was running and that it is stopped, and end the turn.';
const CORRECTION_TEXT = `NEW STARTS HELD: the newest typed message does not end with a go-word, so the main thread starts nothing new: no Agent, Task, SendMessage or Workflow, and no write of a file other than a plan file directly under ~/.claude/plans/ or a file in the session scratchpad. `
  + 'Reads, Bash, plan mode set in the app and the button pass, and agents already running go on; the session\'s own entry to plan mode is refused. '
  + `A later typed message whose last word is one of ${GO_WORDS.join(', ')} lifts it, and so does an approval of a plan at the button given after it. `
  + WHY_WORD
  + 'Answer the message in plain text first.';
const MANAGER_TEXT = (what) => `MANAGER DOES NO WORK: ${what} is refused on the main thread. The main thread manages and a worker does the step: send a worker with the approved page's path and the step number. `
  + 'Reads, Bash that changes no repository and no file outside the scratchpad, a plan file directly under ~/.claude/plans/ and the session scratchpad pass. '
  + WHY_MANAGER.trimEnd();
const WHY_WAITING = 'Why: a message that waits in the queue while a turn runs is not seen by the session, so without the hold the work goes on over it and it is never answered. ';
const WHY_READ = 'Why: every other rule rests on the standing pages, because a session that has not read the rules cannot follow them. ';
const WHY_PLAN = 'Why: an approved page is changed only by a change that is written and approved, and the button follows only in plan mode, so a write outside it puts work under a page nobody approved. ';
/** The refusal of a message still waiting; it prints each waiting message word for word, so that it can be answered. */
const WAITING_TEXT = (stop, texts) => `MESSAGE WAITING: ${texts.length === 1 ? 'a typed message is' : `${texts.length} typed messages are`} in the queue and not yet delivered to the session, and the session cannot see ${texts.length === 1 ? 'it' : 'them'} until the turn ends. `
  + (stop
    ? 'One is the word stop by itself, or has it as a whole sentence, and does not end with a go-word, so every call is held, the main thread\'s and every agent\'s. Only reads pass, TaskStop on the main thread, and a write of a plan file directly under ~/.claude/plans/ made in plan mode (an agent may still hand back what it has). The session\'s own entry to plan mode and the button are refused. '
    : 'The newest does not end with a go-word, so the main thread starts nothing new: no Agent, Task, SendMessage or Workflow, and no write of a file other than a plan file directly under ~/.claude/plans/ or a file in the session scratchpad. Reads, Bash, plan mode set in the app and the button pass, and agents already running go on; the session\'s own entry to plan mode is refused. ')
  + `A later typed message whose last word is one of ${GO_WORDS.join(', ')} lifts it, and so does an approval of a plan at the button given after it. `
  + WHY_WAITING
  + 'Answer it now in plain text, point by point, and end the turn; ending the turn is what delivers it. '
  + `The waiting message${texts.length === 1 ? '' : 's'}, word for word:\n${texts.map((t, i) => `--- message ${i + 1} of ${texts.length} ---\n${t}`).join('\n')}\n--- end ---`;
/** The refusal of a stop the queue passed over; it prints the message word for word. */
const PASSED_TEXT = (m) => `STOP PASSED OVER: a typed message that is the word stop by itself, or has it as a whole sentence, was never delivered to the session, and the queue passed it over when a message typed after it arrived. `
  + 'It holds as a delivered stop does, so every call is held, the main thread\'s and every agent\'s. Only reads pass, TaskStop on the main thread, and a write of a plan file directly under ~/.claude/plans/ made in plan mode (an agent may still hand back what it has, and write its own report or progress note, a file directly in progress/ of the session scratchpad). The session\'s own entry to plan mode and the button are refused. '
  + `A typed message that arrived after it and whose last word is one of ${GO_WORDS.join(', ')} lifts it, and so does an approval of a plan at the button given after it; a message after it with no go-word lifts nothing. `
  + WHY_WORD
  + 'Answer it now in plain text, point by point, say what was running and that it is stopped, and end the turn. '
  + `The message the queue passed over, typed at ${californiaStamp(m.at)} California time, word for word:\n--- message 1 of 1 ---\n${m.text}\n--- end ---`;
const NO_PAGE_TEXT = 'NO PAGE WAS ASKED FOR: the newest typed message does not end with a go-word, and the session\'s own entry to plan mode is refused under it. '
  + 'A page is drawn after a message that ends with a go-word, or when plan mode is set in the app, which is not held. '
  + 'Why: plan mode set in the app is itself the ask for a page, and a page nobody asked for costs a turn of the top tier. '
  + 'Answer the message in plain text.';
const PLAN_TEXT = 'PLAN FILE WRITE OUTSIDE PLAN MODE: a write of a file under ~/.claude/plans/ is refused on the main thread unless the call is made in plan mode, where the button follows. '
  + 'Reads, an agent\'s calls, and every write of a file outside the plans folder are not held by it. '
  + 'Entering plan mode lifts it for the writes made there, and the change is written in full and approved at the button before any work goes on under it. '
  + WHY_PLAN
  + 'Say in plain text what change the page needs, and make it in plan mode.';
const NEW_STARTS = new Set(['Agent', 'Task', 'SendMessage', 'Workflow']);
const FILE_WRITES = new Set(['Edit', 'Write', 'MultiEdit', 'NotebookEdit']);
const AGENT_RETURN = /^(?:SubagentHandback|StructuredOutput)$/;

const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const safeId = (p) => String(p?.session_id || 'no-session').replace(/[^A-Za-z0-9_-]/g, '_');
const norm = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();

/**
 * Is a path inside this session's scratchpad? (lifted from the old dispatcher)
 * @returns {boolean} true only for a path strictly below `<tmp>/claude-<uid>/<project>/<sid>/scratchpad/`.
 */
export function inScratchpad(path, sid) {
  if (!sid || !path) return false;
  const t = resolve(String(path));
  const bases = [...new Set(['/tmp', tmpdir()])].map(esc).join('|');
  return new RegExp(`^(?:${bases})/claude-\\d+/[^/]+/${esc(sid)}/scratchpad/.`).test(t);
}

/** Is the path a file directly in `progress/` of this session's scratchpad? (an agent's own report and progress note) */
function isProgressFile(a, sid) {
  const d = dirname(a);
  return basename(d) === 'progress' && inScratchpad(a, sid) && inScratchpad(d, sid) && !inScratchpad(dirname(d), sid);
}

/** A path as a call writes it: `~` opened, a relative path taken from the call's folder. */
function absPath(p, path) {
  const s = String(path);
  const home = s === '~' || s.startsWith('~/') ? join(homedir(), s.slice(1)) : s;
  return resolve(String(p.cwd || process.cwd()), home);
}
/** Is the file one the main thread may write: directly under ~/.claude/plans/ or in the session scratchpad? */
function mayWrite(p, path) {
  const a = absPath(p, path);
  return dirname(a) === join(homedir(), '.claude', 'plans') || inScratchpad(a, p.session_id);
}

/**
 * The main session's transcript for a call. An agent's payload may carry its own transcript, beneath `<session>/subagents/`; the
 * session's is then the file of that name beside the folder, or else the session's file found under ~/.claude/projects.
 */
export function mainTranscript(p) {
  const t = String(p.transcript_path ?? '');
  const m = t.match(/^(.*?)\/subagents\//);
  if (m) return `${m[1]}.jsonl`;
  if (t) return t;
  const sid = String(p.session_id ?? '');
  if (/^[\w-]+$/.test(sid)) {
    const projects = join(homedir(), '.claude', 'projects');
    try { for (const d of readdirSync(projects)) if (existsSync(join(projects, d, `${sid}.jsonl`))) return join(projects, d, `${sid}.jsonl`); } catch { /* none */ }
  }
  return '';
}

const APPROVED = /^\s*User has approved your plan/;
// The harness saves a result past a size to a file and records an envelope: `<persisted-output>`, a line that says where the result was
// saved, a line that opens the preview, and then the result's first part.
const APPROVED_SAVED = /^\s*<persisted-output>[^\n]*\n[^\n]*\n(?:\s*\n)?(?:Preview[^\n]*\n)?\s*User has approved your plan/;
const REJECTED = /^\s*(?:<persisted-output>[^\n]*\n[^\n]*\n(?:\s*\n)?(?:Preview[^\n]*\n)?\s*)?(?:The user doesn't want to proceed|User rejected|The user rejected)/;
/**
 * Where, in the entries, the plan was approved at the button.
 * @returns {number[]} the index of each user entry carrying the result of an ExitPlanMode call (found by the call's id, or by the entry's
 *   own `toolUseResult.plan` when the call is not in the entries) whose text opens "User has approved your plan", or, where the harness
 *   saved the result to a file, whose text carries those words after the envelope's opening, or whose own `toolUseResult` holds a plan
 *   and answers an ExitPlanMode call that was not rejected. An agent's entry, an error result, a rejected exit and the same words in
 *   the result of any other tool are no approval.
 */
export function approvalIndexes(entries) {
  const out = [];
  const names = new Map();
  entries.forEach((e, i) => {
    const c = e?.message?.content;
    if (!Array.isArray(c)) return;
    if (e.type === 'assistant') for (const b of c) if (b?.type === 'tool_use') names.set(b.id, b.name);
    if (e.type !== 'user' || e.isSidechain || e.agentId) return;
    for (const b of c) {
      if (b?.type !== 'tool_result' || b.is_error) continue;
      const text = typeof b.content === 'string' ? b.content : Array.isArray(b.content) ? b.content.map((x) => x?.text ?? '').join('\n') : '';
      const name = names.get(b.tool_use_id);
      const hasPlan = !!(e.toolUseResult && typeof e.toolUseResult === 'object' && 'plan' in e.toolUseResult);
      if (name === 'ExitPlanMode' && hasPlan && !REJECTED.test(text) && /^\s*<persisted-output>/.test(text)) { out.push(i); continue; }
      if (!(APPROVED.test(text) || APPROVED_SAVED.test(text))) continue;
      if (name === 'ExitPlanMode' || (name === undefined && hasPlan)) out.push(i);
    }
  });
  return out;
}

const normText = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
/**
 * The typed messages still waiting in the harness's queue (lifted from the retired pending guard's count of the queue).
 * The transcript records a typed message the moment it is sent, as a queue-operation entry with the operation enqueue and the words as
 * `content`; it reaches the session later, as a turn's prompt or as a queued_command attachment, and the queue logs a dequeue (no
 * content) or a remove (with the content) when it lets go. A message counts as delivered when a later user entry or attachment carries
 * its words, or a remove carries them; when every enqueue has been dequeued or removed nothing waits, whatever the words found. The
 * harness's own enqueues (a task notification, an agent's hand-back, and the other tags of HARNESS_TAG) are no typed message and are
 * set aside, so a worker's hand-back never holds anything. A message is let go once a message typed after it has arrived: the queue
 * has passed it over, it is never delivered, and with `passedOver` set the messages let go that way are what is returned, and no other.
 * @param {object[]} entries  the session's entries.
 * @param {boolean} [passedOver]  true to return the messages the queue passed over in place of the ones still waiting.
 * @param {string} [prompt]  the words of a prompt being delivered this moment, which the record may not hold yet: it counts as one more
 *   delivery at the end, unless an entry already in the record carries its words, and a prompt that carries a waiting message's own words
 *   is that message arriving and never one overtaking it.
 * @returns {{i: number, text: string, at: number}[]} each waiting typed message (or each passed over), oldest first: the index of its
 *   enqueue entry, its words exactly as enqueued, and the time it was typed in ms.
 */
export function waitingMessages(entries, passedOver = false, prompt = '') {
  const items = [];
  const given = [];
  let size = 0;
  const deliver = (t, arrivedAt, byOwner) => {
    let hit = false;
    for (const x of items) {
      if (!x.done && x.key && (t.includes(x.key) || (x.key.includes(t) && t.length > 40))) {
        x.done = true; x.arrived = true; hit = true;
        if (x.owner && x.at) given.push(x.at);
      }
    }
    if (!hit && byOwner && Number.isFinite(arrivedAt) && arrivedAt > 0) given.push(arrivedAt);
  };
  entries.forEach((e, i) => {
    const at = Date.parse(e?.timestamp ?? '');
    if (e?.type === 'queue-operation') {
      const c = typeof e.content === 'string' ? e.content : null;
      if (e.operation === 'enqueue') {
        items.push({ i, text: c, key: normText(c), at: Number.isFinite(at) ? at : 0, owner: !!(c && c.trim() && !tail.HARNESS_TAG.test(c)), done: false });
        size++;
      } else if (e.operation === 'dequeue') {
        size = Math.max(0, size - 1);
      } else if (e.operation === 'remove') {
        size = Math.max(0, size - 1);
        if (c) { const it = items.find((x) => !x.done && x.key === normText(c)); if (it) it.done = true; }
      } else if (/^(?:popAll|clear)$/.test(String(e.operation ?? ''))) {
        size = 0;
      }
      return;
    }
    const delivered = (e?.type === 'user' && !e.isMeta && !e.isCompactSummary) || (e?.type === 'attachment' && e.attachment?.type === 'queued_command');
    if (!delivered) return;
    const t = normText(tail.textOf(e));
    if (t) deliver(t, at, tail.isOwnerMessage(e) && !tail.HARNESS_TAG.test(tail.textOf(e)));
  });
  const now = normText(prompt);
  if (now && !tail.HARNESS_TAG.test(prompt) && !items.some((x) => x.arrived && x.key && now.includes(x.key))) deliver(now, Date.now(), true);
  if (size <= 0) return [];
  return items.filter((x) => !x.done && x.key).slice(-size).filter((x) => x.owner && given.some((g) => g > x.at) === passedOver).map((x) => ({ i: x.i, text: x.text, at: x.at }));
}

/** The typed messages the queue passed over: still in the queue, never delivered, and a message typed after them has arrived (`waitingMessages`, the ones it lets go). */
export function passedOverMessages(entries, prompt = '') { return waitingMessages(entries, true, prompt); }

/**
 * What the typed messages hold, read from transcript entries.
 * @returns {{stop: boolean, correction: boolean, settled: boolean, waiting: string[]}} `stop`: the newest stop message has no later go
 *   message and no approval after it. `correction`: the newest typed message does not end with a go-word, is not a stop and has no
 *   approval after it. `settled`: the entries hold a stop or a go message, so a wider tail could not change `stop`. A message is judged
 *   by `isOwnerMessage` of transcript-tail.mjs, which sets harness text aside. A message still waiting in the queue
 *   (`waitingMessages`) holds as a delivered one does, by the same words, but lifts nothing, because the session has not seen it;
 *   `waiting` is the words of each waiting message, oldest first. A stop the queue passed over (`passedOverMessages`) is read as a
 *   delivered stop is, and holds until a message typed after it that arrived ends with a go-word or the button approves a plan after
 *   it; `passed` is its words and the time it was typed where it is the newest stop and holds, else null.
 */
export function holdsIn(entries) {
  const idx = [];
  entries.forEach((e, i) => { if (tail.isOwnerMessage(e)) idx.push(i); });
  const wait = waitingMessages(entries);
  // A stop the queue passed over is read as a delivered stop is, and holds until a go-word typed after it has arrived; a passed-over message that is no stop holds nothing.
  const passed = passedOverMessages(entries).filter((m) => isStopMessage(m.text));
  if (!idx.length && !wait.length && !passed.length) return { stop: false, correction: false, settled: false, waiting: [], passed: null };
  const approvals = approvalIndexes(entries);
  const text = (i) => tail.textOf(entries[i]);
  const all = [...idx.map((i) => ({ i, text: text(i), waiting: false })), ...wait.map((w) => ({ i: w.i, text: w.text, waiting: true })), ...passed.map((w) => ({ i: w.i, text: w.text, waiting: false, passed: true, at: w.at }))].sort((a, b) => a.i - b.i);
  const lifted = (m) => (!m.waiting && idx.some((j) => j > m.i && endsWithGoWord(text(j)))) || approvals.some((a) => a > m.i);
  let stopMsg = null;
  for (let k = all.length - 1; k >= 0; k--) if (isStopMessage(all[k].text)) { stopMsg = all[k]; break; }
  // A waiting go message lifts nothing: the newest message that can hold is the one a correction is read from.
  const holders = all.filter((m) => !(m.waiting && endsWithGoWord(m.text)));
  const last = holders[holders.length - 1];
  const correction = !!last && !endsWithGoWord(last.text) && !isStopMessage(last.text) && !approvals.some((a) => a > last.i);
  return { stop: !!stopMsg && !lifted(stopMsg), correction, settled: !!stopMsg || idx.some((i) => endsWithGoWord(text(i))), waiting: wait.map((w) => w.text),
    passed: stopMsg?.passed && !lifted(stopMsg) ? { text: stopMsg.text, at: stopMsg.at } : null };
}

/** The holds standing for a call, read from the session's transcript through a tail that widens (2, 8, then 32 MB) until it is settled. */
export function ownerHolds(p) {
  const file = mainTranscript(p);
  let h = { stop: false, correction: false, settled: false, waiting: [], passed: null };
  for (const mb of [2, 8, 32]) {
    h = holdsIn(tail.tailEntries(file, mb * 1024 * 1024));
    if (h.settled) break;
  }
  return h;
}

/** HOLD 1. @returns {string|null} the refusal, or null. */
function holdWord(p) {
  const tool = String(p.tool_name ?? '');
  const planEntry = !p.agent_id && tool === 'EnterPlanMode' && !/plan/i.test(String(p.permission_mode ?? ''));
  const planExit = !p.agent_id && tool === 'ExitPlanMode';
  if (READS.has(tool) && !planEntry && !planExit) return null;
  const h = ownerHolds(p);
  if (planEntry || planExit) {
    if (h.stop && h.passed) return PASSED_TEXT(h.passed);
    if (h.stop) return h.waiting.length ? WAITING_TEXT(true, h.waiting) : STOP_TEXT;
    return planEntry && h.correction ? NO_PAGE_TEXT : null;
  }
  if (h.stop) {
    if (!p.agent_id && tool === 'TaskStop') return null;
    if (p.agent_id && AGENT_RETURN.test(tool)) return null;
    if (p.agent_id && (tool === 'Write' || tool === 'Edit') && isProgressFile(absPath(p, p.tool_input?.file_path ?? ''), p.session_id)) return null;
    if (!p.agent_id && FILE_WRITES.has(tool) && /plan/i.test(String(p.permission_mode ?? ''))
      && dirname(absPath(p, p.tool_input?.file_path ?? p.tool_input?.notebook_path ?? '')) === join(homedir(), '.claude', 'plans')) return null;
    if (h.passed) return PASSED_TEXT(h.passed);
    return h.waiting.length ? WAITING_TEXT(true, h.waiting) : STOP_TEXT;
  }
  if (p.agent_id || !h.correction) return null;
  const text = h.waiting.length ? WAITING_TEXT(false, h.waiting) : CORRECTION_TEXT;
  if (isWalkSend(p)) return null;
  if (NEW_STARTS.has(tool)) return text;
  if (FILE_WRITES.has(tool) && !mayWrite(p, p.tool_input?.file_path ?? p.tool_input?.notebook_path ?? '')) return text;
  return null;
}

// The main thread's latch is the session's file. An agent's latch is its own file in the same folder, named by the session and the agent's id.
const latchDir = () => process.env.REFUSAL_LATCH_DIR || join(homedir(), '.claude', 'refusal-latch');
const latchFile = (p) => join(latchDir(), `${safeId(p)}.json`);
const safeAgent = (p) => String(p?.agent_id || 'no-agent').replace(/[^A-Za-z0-9_-]/g, '_');
const agentLatchFile = (p) => join(latchDir(), `${safeId(p)}.agent-${safeAgent(p)}.json`);
// The mark of an agent's first refusal for a change of directory, which writes no latch.
const agentCdMark = (p) => join(latchDir(), `${safeId(p)}.agent-${safeAgent(p)}.first-cd`);

/**
 * The time a typed message was typed (lifted from the old dispatcher): the time of the latest queue enqueue before it carrying its words,
 * else its own time, so a message typed before a refusal and delivered after it clears nothing.
 */
export function typedAt(entries, i) {
  const t = norm(tail.textOf(entries[i]));
  for (let j = i - 1; t && j >= 0; j--) {
    const e = entries[j];
    if (e?.type !== 'queue-operation' || e.operation !== 'enqueue' || typeof e.content !== 'string') continue;
    const k = norm(e.content);
    if (k && (t.includes(k) || (k.includes(t) && t.length > 40))) return Date.parse(e.timestamp ?? '');
  }
  return Date.parse(entries[i]?.timestamp ?? '');
}

/** The latch standing for the main thread, or null. A typed message whose typed time is after the latch's removes it. */
export function latchStanding(p) {
  let l;
  try { l = JSON.parse(readFileSync(latchFile(p), 'utf8')); } catch { return null; }
  const at = Number(l?.at) || 0;
  const list = tail.tailEntries(mainTranscript(p), 16 * 1024 * 1024);
  if (list.some((e, i) => tail.isOwnerMessage(e) && typedAt(list, i) > at)) { rmSync(latchFile(p), { force: true }); return null; }
  return { at, tool: String(l.tool ?? ''), reason: String(l.reason ?? '') };
}

/** Record the latch after a refusal of a main-thread call; one that stands is never moved. An agent's call writes none. */
export function setLatch(p, reason) {
  if (p.agent_id || latchStanding(p)) return false;
  mkdirSync(dirname(latchFile(p)), { recursive: true });
  writeFileSync(latchFile(p), JSON.stringify({ at: Date.now(), tool: p.tool_name ?? '', reason: String(reason).slice(0, 1200) }, null, 1));
  return true;
}

/** The latch standing for an agent, or null. It is the agent's own file: a typed message does not remove it. */
export function agentLatchStanding(p) {
  if (!p.agent_id) return null;
  let l;
  try { l = JSON.parse(readFileSync(agentLatchFile(p), 'utf8')); } catch { return null; }
  return { at: Number(l?.at) || 0, tool: String(l?.tool ?? ''), reason: String(l?.reason ?? '') };
}

/** Record the latch of an agent after a refusal of its call; one that stands is never moved. The main thread's call writes none here. */
export function setAgentLatch(p, reason) {
  if (!p.agent_id || agentLatchStanding(p)) return false;
  mkdirSync(latchDir(), { recursive: true });
  writeFileSync(agentLatchFile(p), JSON.stringify({ at: Date.now(), tool: p.tool_name ?? '', reason: String(reason).slice(0, 1200) }, null, 1));
  return true;
}

/** Set the latch for a refusal (the main thread's, or the agent's own), and never let a failure to write it change the refusal. */
function latchAfter(p, reason) {
  try { if (p.agent_id) setAgentLatch(p, reason); else setLatch(p, reason); } catch (e) { process.stderr.write(`hook-dispatch.mjs: the latch was not written: ${e?.message ?? e}\n`); }
}

/** Is the call a held agent's write of the report of a step: `step-N-report.txt` or `step-N-K-report.txt` directly in `progress/` of the scratchpad? */
function isAgentReportWrite(p) {
  if (!/^(?:Write|Edit)$/.test(String(p.tool_name ?? ''))) return false;
  const f = p.tool_input?.file_path;
  if (!f) return false;
  const a = absPath(p, f);
  const m = /^step-(\d+)(?:-\d+)?-report\.txt$/.exec(basename(a));
  if (!m || !isProgressFile(a, p.session_id)) return false;
  // The report of the step the agent was sent: where its record is found and names a step, another step's report does not pass.
  let sent = null;
  try { sent = agentSent(p); } catch { sent = null; }
  return !(sent && sent.step != null && Number(m[1]) !== sent.step);
}

/** The latch hold for an agent: while its latch stands every call is refused but its own return and the write of a step's report. */
function holdAgentLatch(p) {
  const l = agentLatchStanding(p);
  if (!l) return null;
  if (AGENT_RETURN.test(String(p.tool_name ?? '')) || isAgentReportWrite(p)) return null;
  return `HELD AFTER A REFUSAL: an earlier call of this agent (${l.tool || 'a call'}) was refused, and every later call of it is refused but its own return and the write of its step's report. `
    + `What this agent was first refused: ${l.reason}\n`
    + WHY_LATCH
    + 'Another command, tool or wording for the same end is a second route, not a fresh start. Write the step\'s report and hand back REFUSED with the refusal\'s words. '
    + 'Nothing lifts this for this agent, and a typed message does not; the main thread and the other agents are not held by it.';
}

/** HOLD 2. @returns {string|null} the refusal, or null. */
function holdLatch(p) {
  const tool = String(p.tool_name ?? '');
  if (p.agent_id) return holdAgentLatch(p);
  if (READS.has(tool) || tool === 'TaskStop') return null;
  const l = latchStanding(p);
  if (!l) return null;
  return `REFUSAL LATCH: an earlier call of the main thread (${l.tool || 'a call'}) was refused, and that route stays closed until the next typed message. `
    + `Until then only reads and TaskStop pass. What was first refused: ${l.reason}\n`
    + WHY_LATCH
    + 'Say in plain text what was refused and end the turn. Another command, tool or wording for the same end is a second route, not a fresh start.';
}

const CD_TEXT = 'CHANGE OF DIRECTORY: a Bash line that runs cd, pushd or popd is refused for the main thread and for every agent. Every path is written in full, git takes -C and npm takes --prefix, '
  + 'and the same line sent again with full paths lifts it. ';
const CD_FIRST = 'This is the first refusal of an agent\'s change of directory, so it writes no latch for this agent; a second one writes it. ';
// The refusal that wrote no latch in this process, so that `main` does not write one for it.
let noLatchRefusal = null;

/** HOLD CD. @returns {string|null} the refusal, or null. Words of cd, pushd or popd inside a quoted string are no command. */
function holdCd(p) {
  if (String(p.tool_name ?? '') !== 'Bash') return null;
  const { shell: line } = shell.heredocs(String(p.tool_input?.command ?? ''));
  const found = shell.commandsIn(line).some((seg) => seg.any !== 'code' && /^(?:cd|pushd|popd)$/.test(basename(String(seg.words[shell.commandWordIndex(seg.words)] ?? '').replace(/^(?:<\(|\()+/, ''))));
  if (!found) return null;
  if (p.agent_id && !existsSync(agentCdMark(p))) {
    try {
      mkdirSync(latchDir(), { recursive: true });
      writeFileSync(agentCdMark(p), JSON.stringify({ at: Date.now() }));
      noLatchRefusal = CD_TEXT + CD_FIRST;
      return noLatchRefusal;
    } catch { /* the first refusal cannot be marked, so it is the one that latches */ }
  }
  return CD_TEXT;
}

/** Program words after a git command's own options: the subcommand and what follows it. */
function gitCall(words) {
  const at = shell.commandWordIndex(words);
  if (at < 0 || basename(String(words[at])) !== 'git') return null;
  let i = at + 1;
  while (i < words.length && String(words[i]).startsWith('-')) i += /^(?:-C|-c|--git-dir|--work-tree|--namespace|--exec-path)$/.test(words[i]) ? 2 : 1;
  return words[i] === undefined ? null : { sub: String(words[i]), rest: words.slice(i + 1).map(String) };
}
const GIT_CHANGES = new Set(['add', 'commit', 'push', 'rebase', 'merge', 'cherry-pick', 'revert', 'reset', 'restore', 'checkout', 'switch', 'stash', 'rm', 'mv', 'apply', 'am', 'tag', 'branch']);
/** Does `git <sub> <rest>` change a repository? Every subcommand of GIT_CHANGES does, but a listing (stash list or show, branch or tag with a listing flag or nothing). */
function gitChanges({ sub, rest }) {
  if (!GIT_CHANGES.has(sub)) return false;
  const flags = rest.filter((w) => w.startsWith('-'));
  const plain = rest.filter((w) => !w.startsWith('-'));
  if (sub === 'stash') return !['list', 'show'].includes(rest[0]);
  if (sub === 'branch') {
    if (flags.some((f) => /^--(?:delete|move|copy|force|set-upstream-to|unset-upstream|edit-description)/.test(f) || /^-[A-Za-z]*[dDmMcCfu]/.test(f))) return true;
    if (flags.some((f) => /^--(?:list|contains|no-contains|merged|no-merged|points-at|show-current)/.test(f) || /^-[A-Za-z]*l/.test(f))) return false;
    return plain.length > 0;
  }
  if (sub === 'tag') {
    if (flags.some((f) => /^--(?:list|contains|no-contains|merged|no-merged|points-at|verify)/.test(f) || /^-[A-Za-z]*[lnv]/.test(f))) return false;
    return plain.length > 0 || flags.length > 0;
  }
  return true;
}

const NOT_FILES = /^(?:\/dev\/(?:null|stdout|stderr|tty|fd\/\d+)|&\d*-?)$/;
/** Is a written target outside the scratchpad? A target the line has not resolved (`$`, a backtick, a process substitution) is not judged. */
function outsideScratch(p, target) {
  const t = String(target);
  if (!t || NOT_FILES.test(t) || /[$`(]/.test(t)) return false;
  return !inScratchpad(absPath(p, t), p.session_id);
}
/** @returns {string[]} the files a simple command's redirects write: `>`, `>>`, `>|`, `&>`, `&>>` and `N>` forms, a file descriptor excluded. */
function redirectTargets(words) {
  const out = [];
  for (let i = 0; i < words.length; i++) {
    const m = String(words[i]).match(/^(?:\d*|&)>(?:>|\|)?(.*)$/);
    if (!m) continue;
    out.push(m[1] === '' ? String(words[i + 1] ?? '') : m[1]);
  }
  return out;
}
/** @returns {string[]} the file arguments of `sed -i` and `tee` in a simple command; [] for any other command. */
function writtenFiles(words) {
  const at = shell.commandWordIndex(words);
  if (at < 0) return [];
  const prog = basename(String(words[at]));
  const args = words.slice(at + 1).map(String);
  if (prog === 'tee') return args.filter((w) => !w.startsWith('-'));
  if (prog === 'sed' && args.some((w) => /^--in-place/.test(w) || /^-[A-Za-z]*i/.test(w))) {
    const takesScript = (w) => /^(?:--expression|--file)$/.test(w) || /^-[A-Za-z]*[ef]$/.test(w);
    let needScript = !args.some(takesScript);
    const files = [];
    for (let k = 0; k < args.length; k++) {
      if (takesScript(args[k])) { k++; continue; }
      if (args[k].startsWith('-')) continue;
      if (needScript) { needScript = false; continue; }
      files.push(args[k]);
    }
    return files;
  }
  return [];
}

/** HOLD 3. @returns {string|null} the refusal, or null. */
function holdManager(p) {
  const tool = String(p.tool_name ?? '');
  if (p.agent_id || READS.has(tool)) return null;
  if (FILE_WRITES.has(tool)) {
    return mayWrite(p, p.tool_input?.file_path ?? p.tool_input?.notebook_path ?? '') ? null : MANAGER_TEXT('a write of a file that is not a plan file and not in the session scratchpad');
  }
  if (tool !== 'Bash') return null;
  const { shell: line } = shell.heredocs(String(p.tool_input?.command ?? ''));
  for (const seg of shell.commandsIn(line)) {
    if (seg.any === 'code') continue;
    const g = gitCall(seg.words);
    if (g && gitChanges(g)) return MANAGER_TEXT(`git ${g.sub}, which changes a repository,`);
    if (redirectTargets(seg.words).some((t) => outsideScratch(p, t))) return MANAGER_TEXT('a redirect that writes a file outside the session scratchpad');
    if (writtenFiles(seg.words).some((t) => outsideScratch(p, t))) return MANAGER_TEXT('a command that writes a file outside the session scratchpad');
  }
  return null;
}

// ---- the main thread's shell passes only readers ----

/** The commands that read. A command of this set passes only within the limits that `notReader` sets on the ones that can write when asked to. */
const READER_COMMANDS = new Set([
  'cat', 'ls', 'head', 'tail', 'wc', 'sort', 'uniq', 'cut', 'tr', 'grep',
  'rg', 'egrep', 'fgrep', 'find', 'jq', 'echo', 'printf', 'pwd', 'basename',
  'dirname', 'realpath', 'stat', 'file', 'diff', 'column', 'date', 'true',
  'test', '[', 'which', 'type', 'ps', 'df', 'du', 'git', 'sed',
  'awk', 'node', 'xargs', 'tee', 'gh',
]);
/** The subcommands of git that read; `branch`, `tag`, `remote` and `config` read only in the forms `notReader` names. */
const READ_GIT = new Set([
  'log', 'status', 'diff', 'show', 'rev-parse', 'rev-list', 'ls-files',
  'ls-tree', 'cat-file', 'merge-base', 'describe', 'blame', 'shortlog',
  'grep', 'count-objects', 'var', 'help', 'branch', 'tag', 'remote', 'ls-remote', 'config',
]);
// A sed script that only prints: an address, then one print-class command, or a substitution or a transliteration with no flag that writes.
const SED_ADDR = String.raw`(?:\d+|\$|/(?:\\.|[^/\\])*/)`;
const SED_READ = new RegExp(String.raw`^(?:${SED_ADDR}(?:,${SED_ADDR})?!?)?\s*(?:[p=lqQdnNPDhHgGx]`
  + String.raw`|s(.)(?:\\.|(?!\1).)*\1(?:\\.|(?!\1).)*\1[gpiIm0-9]*`
  + String.raw`|y(.)(?:\\.|(?!\2).)*\2(?:\\.|(?!\2).)*\2)?$`);

const READERS_TEXT = (what) => `NOT A READER: ${what} is refused on the main thread. On the main thread a shell line passes only where every command in it reads, in every mode. `
  + 'The main thread\'s shell reads and a worker does the rest: send the line again with readers (cat, ls, grep, head, tail, wc, a git read), or use the Read, Grep or Glob tool, '
  + 'or have a worker do it as a step of an approved page. This sets no latch, and it does not judge an agent\'s call. ';

/** @returns {string} the line with every quoted string and every escaped character taken out, so that a `>` that stands in a quotation is no redirect. */
function outsideQuotes(line) {
  const s = String(line);
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '\'') { const j = s.indexOf('\'', i + 1); i = j < 0 ? s.length : j; continue; }
    if (c === '"') { i++; while (i < s.length && s[i] !== '"') { if (s[i] === '\\') i++; i++; } continue; }
    if (c === '\\') { i++; continue; }
    out += c;
  }
  return out;
}
/** Does the text hold a redirect to a file? `2>&1`, `>&2` and anything aimed at /dev/null write none. */
function redirectsToFile(text) {
  return outsideQuotes(text).replace(/\d*>&\d+|&>>?\s*\/dev\/null|\d*>>?\s*\/dev\/null/g, '').includes('>');
}

/**
 * Is a simple command no reader? A reader is judged as the old plan guard judged one: the first word is in the set, and the readers that
 * can write when asked to carry a limit each (`sed` only as a print, `find` with no action that runs or writes, `sort` with no output file,
 * `awk` with no redirect, `tee` and `xargs` never, `git` only with a reading subcommand in its reading form). `node` passes in three forms
 * only and `gh` only as a GET of `gh api`.
 * @param {object} p  the call's payload.
 * @param {string[]} words  the words of one simple command.
 * @returns {string|null} what is not a reader, in words, or null for a reader.
 */
function notReader(p, words) {
  let ws = words.map(String);
  // A time zone set in front of `date` is a clock read; the same assignment in front of any other command is an unknown first word.
  if (/^TZ=[A-Za-z]+(?:\/[A-Za-z_+-]+)+$/.test(ws[0]) && ws[1] === 'date') ws = ws.slice(1);
  const w = ws[0].replace(/^(?:<\(|\()+/, '');
  if (!READER_COMMANDS.has(w)) return `"${w}", which is not a known read-only command`;
  if (w === 'sed') {
    if (!ws.includes('-n')) return 'sed without -n, which can write in place';
    if (ws.some((x) => /^-[a-zA-Z]*i|^--in-place/.test(x))) return 'sed -i, which writes in place';
    const scripts = ws.includes('-e')
      ? ws.flatMap((x, k) => (ws[k - 1] === '-e' ? [x] : []))
      : [ws.slice(1).find((x) => !x.startsWith('-')) ?? ''];
    for (const s of scripts) for (const part of s.split(/[;\n]/)) {
      if (!SED_READ.test(part.trim())) return `the sed command "${part.trim()}", which is not a print-only one (a w command writes a file)`;
    }
  }
  if (w === 'find' && ws.some((x) => /^-(exec|execdir|ok|okdir|delete|fprint|fprint0|fprintf|fls)$/.test(x))) return 'find with an action that runs or writes';
  if (w === 'sort' && ws.some((x) => /^-[a-zA-Z]*o|^--output/.test(x))) return 'sort -o, which writes a file';
  if (w === 'awk' && ws.some((x) => x.includes('>'))) return 'awk with a redirect';
  if (w === 'tee') return 'tee, which writes';
  if (w === 'xargs') return 'xargs, which runs an unchecked command';
  if (w === 'git') {
    // The first word after `git` that is no flag, skipping the argument of a flag that takes one: `git -C dir log` is a log.
    let sub = '';
    for (let k = 1; k < ws.length; k++) {
      if (['-C', '-c', '--git-dir', '--work-tree', '--namespace'].includes(ws[k])) { k++; continue; }
      if (ws[k].startsWith('-')) continue;
      sub = ws[k]; break;
    }
    if (!READ_GIT.has(sub)) return `"git ${sub}", which is not read-only`;
    // `config` reads with one key or with a listing flag and writes with a value, an add, an unset, a replace, a rename, a removal or an edit.
    if (sub === 'config') {
      const after = ws.slice(ws.indexOf('config') + 1);
      const flags = after.filter((x) => x.startsWith('-'));
      const rest = after.filter((x) => !x.startsWith('-'));
      const allowed = new Set(['--get', '--get-all', '--get-regexp', '--list', '-l', '--local', '--global', '--system', '--worktree', '--show-origin', '--null', '-z', '--name-only']);
      if (flags.some((x) => !allowed.has(x))) return '"git config" with a flag that can write';
      if (flags.some((x) => ['--list', '-l'].includes(x)) ? rest.length > 0 : rest.length !== 1) return '"git config" with a second word, which is a value and writes';
    }
    // `branch`, `tag` and `remote` read bare and write with an argument.
    if (['branch', 'tag', 'remote'].includes(sub)) {
      const after = ws.slice(ws.indexOf(sub) + 1).filter((x) => !['-v', '-vv', '-a', '-l', '--list', '--all', 'show'].includes(x));
      if (after.length > 0) return `"git ${sub} ${after[0]}", which can write`;
    }
  }
  if (w === 'gh') {
    if (ws[1] !== 'api') return `"${ws.slice(0, 2).join(' ')}", which is not a call of gh api`;
    const args = ws.slice(2);
    const methods = [];
    for (let k = 0; k < args.length; k++) {
      const a = args[k];
      if (a === '-X' || a === '--method') { methods.push(String(args[k + 1] ?? '')); k++; continue; }
      const m = /^(?:-X|--method=)(.+)$/.exec(a);
      if (m) methods.push(m[1]);
    }
    if (methods.length) {
      if (!methods.every((m) => m.toUpperCase() === 'GET')) return `"gh api" with the method ${methods.find((m) => m.toUpperCase() !== 'GET')}, which is not GET`;
    } else if (args.some((a) => /^(?:-[fF]|--field|--raw-field|--input)/.test(a))) {
      return '"gh api" with a field or an input and no method named, which makes the call a POST';
    } else if (args.includes('graphql')) {
      return '"gh api graphql" with no method named, which is a POST';
    }
  }
  if (w === 'node') {
    const args = ws.slice(1);
    const file = args[0] !== undefined && !args[0].startsWith('-') ? absPath(p, args[0]) : null;
    const inCopy = file !== null && hubCopies(p).includes(canon(dirname(file)));
    const rest = args.slice(1);
    if (inCopy && basename(file) === 'program.mjs') {
      if (!(rest.length === 1 && rest[0] === 'stands') && !(rest.length === 2 && rest[0] === 'stands' && rest[1] === '--check')) return `node on ${args[0]} with something other than stands, alone or with --check`;
    } else if (inCopy && basename(file) === 'session-guards.test.mjs') {
      const named = rest.filter((a) => /^--files=[A-Za-z0-9_.,-]+$/.test(a));
      const others = rest.filter((a) => !/^--files=/.test(a));
      const ok = others.length === 2 && others.includes('--plants') && others.includes('--dry') && named.length <= 1 && named.length === rest.length - 2;
      if (!ok) return `node on ${args[0]} with something other than --plants --dry, alone or with --files= and names`;
    } else if (!ws.includes('--check')) return 'node, which runs arbitrary code';
  }
  return null;
}

/** HOLD 4. The main thread's shell, in every mode. @returns {string|null} the refusal, or null. An agent's call is not judged. */
function holdReaders(p) {
  if (p.agent_id || String(p.tool_name ?? '') !== 'Bash') return null;
  const { shell: line } = shell.heredocs(String(p.tool_input?.command ?? ''));
  let segs;
  try { segs = shell.commandsIn(line); } catch { return READERS_TEXT('a line that the shell reader could not read as commands'); }
  let subs = [];
  try { subs = shell.substitutionsIn(line).map((s) => s.body); } catch { /* the line's own text is judged below */ }
  if ([line, ...subs].some(redirectsToFile)) return READERS_TEXT('a redirect that writes a file');
  for (const seg of segs) {
    if (seg.any === 'code' || !seg.words.length) continue;
    const why = notReader(p, seg.words);
    if (why) return READERS_TEXT(why);
  }
  return null;
}

// ---- an agent's own record, the page it was sent, and the files that page names ----

/**
 * The agent's own record, found from its call: by the call's `agent_id`, among the files `agentFiles` gives for the `subagents` folder beside the
 * main thread's record (`mainTranscript` gives that record from the payload's path, whether it names the main thread's or the agent's own), and
 * failing that through the session's id (`sessionFiles`). A run's agent keeps its record one level below `subagents/workflows/<run>/`.
 * @returns {{file: string|null, why?: string}} the file, or null with what was met.
 */
function agentRecord(p) {
  const id = String(p?.agent_id ?? '');
  if (!/^[\w-]+$/.test(id)) return { file: null, why: 'the call names no agent' };
  if (!agentRead) return { file: null, why: 'the readers of a session\'s agents (agent-read.mjs) could not be loaded, so its record was not found' };
  const dirs = [];
  const main = mainTranscript(p);
  if (main.endsWith('.jsonl')) dirs.push(join(main.slice(0, -'.jsonl'.length), 'subagents'));
  try { const s = agentRead.sessionFiles(String(p?.session_id ?? '')); if (s) dirs.push(s.agents); } catch { /* not found below */ }
  for (const d of dirs) {
    const hit = agentRead.agentFiles(d).find((a) => a.id === id);
    if (hit) return { file: hit.file };
  }
  return { file: null, why: 'the agent\'s own record was not found' };
}

const RECORD_HEAD = 4 * 1024 * 1024;
/** The texts of the user messages that stand before the first reply of an agent's record, or null where the file cannot be read. */
function openingTexts(file) {
  let fd;
  try {
    fd = openSync(file, 'r');
    const size = statSync(file).size;
    const buf = Buffer.alloc(Math.min(size, RECORD_HEAD));
    const n = readSync(fd, buf, 0, buf.length, 0);
    const lines = buf.toString('utf8', 0, n).split('\n');
    if (size > n) lines.pop();
    const out = [];
    for (const l of lines) {
      if (!l) continue;
      let e;
      try { e = JSON.parse(l); } catch { continue; }
      if (e?.type === 'assistant') break;
      if (e?.type !== 'user') continue;
      const c = e.message?.content;
      out.push(typeof c === 'string' ? c : Array.isArray(c) ? c.filter((b) => b?.type === 'text').map((b) => b.text ?? '').join('\n') : '');
    }
    return out;
  } catch { return null; } finally { if (fd !== undefined) closeSync(fd); }
}

const SENT_LINE = /^(\S+) (?:step (\d+)|walk)$/;
/**
 * The page an agent was sent and the step, read from the opening of its own record. An agent the main thread sent has as its first message the
 * words it was sent: a page's path, the word step and a number, or the word walk. An agent of the run script has two messages before its first
 * reply, the harness's relay of the typed request and its note on a computed task, whose last line is the words the script sent, set in by two
 * spaces. So the page is the path under ~/.claude/plans/ on the last line of that kind, leading spaces set aside, among the messages before
 * the agent's first reply.
 * @returns {{page?: string, step?: number|null, why?: string}} the page and its step (null for a walk), or what was met.
 */
function agentSent(p) {
  const rec = agentRecord(p);
  if (!rec.file) return { why: rec.why };
  const texts = openingTexts(rec.file);
  if (texts === null) return { why: 'the agent\'s own record could not be read' };
  const plans = join(homedir(), '.claude', 'plans') + '/';
  let found = null;
  for (const t of texts) {
    for (const line of t.split('\n')) {
      const m = SENT_LINE.exec(line.trim());
      if (!m) continue;
      const page = absPath(p, m[1]);
      if (page.startsWith(plans)) found = { page, step: m[2] === undefined ? null : Number(m[2]) };
    }
  }
  return found ?? { why: 'the opening of the agent\'s own record names no page' };
}

/**
 * The paths of the part headed Files this page may change: the lines of the first fenced block after that heading. A path is from the root
 * of a repository, and one that ends with a slash stands for every file under that folder.
 * @returns {string[]|null} the paths, or null where the page holds no such part.
 */
function pageFiles(text) {
  const lines = String(text).split('\n');
  const h = lines.findIndex((l) => /^#{1,6}\s+Files this page may change\s*$/.test(l));
  if (h < 0) return null;
  let i = h + 1;
  while (i < lines.length && !/^```/.test(lines[i]) && !/^#{1,6}\s/.test(lines[i])) i++;
  if (i >= lines.length || !/^```/.test(lines[i])) return null;
  const out = [];
  for (i++; i < lines.length && !/^```/.test(lines[i]); i++) {
    const s = lines[i].trim().replace(/^\.\//, '');
    if (s && !s.startsWith('/') && !s.startsWith('..')) out.push(s);
  }
  return out;
}

/** The repositories of the session: the launch folder where it is one, and those `reposUnder` gives. */
function sessionRepos(p) {
  const root = resolve(process.env.CLAUDE_PROJECT_DIR || p.cwd || process.cwd());
  const out = reposUnder(root);
  if (existsSync(join(root, '.git')) && !out.includes(root)) out.unshift(root);
  return out;
}

/** Does the part's list name the file, each path taken from the root of each repository of the session? */
function namedByPage(p, abs, paths) {
  return sessionRepos(p).some((repo) => paths.some((f) => {
    const full = resolve(repo, f);
    return f.endsWith('/') ? abs.startsWith(full + '/') : abs === full;
  }));
}

/** The files a call writes, as the call names them: the path of a Write, Edit, MultiEdit or NotebookEdit, and the targets of a Bash line's redirect, `sed -i` and `tee`. */
function callWrites(p) {
  const tool = String(p.tool_name ?? '');
  if (FILE_WRITES.has(tool)) {
    const f = String(p.tool_input?.file_path ?? p.tool_input?.notebook_path ?? '');
    return f ? [absPath(p, f)] : [];
  }
  if (tool !== 'Bash') return [];
  const out = [];
  const { shell: line } = shell.heredocs(String(p.tool_input?.command ?? ''));
  for (const seg of shell.commandsIn(line)) {
    if (seg.any === 'code') continue;
    for (const t of [...redirectTargets(seg.words), ...writtenFiles(seg.words)]) if (outsideScratch(p, t)) out.push(absPath(p, t));
  }
  return out;
}

const WHY_FILES = 'Why: a page is approved with the files it names, so a write of any other file puts work under a page nobody approved. ';
/**
 * HOLD `files`: an agent writes only the files its page names and the scratchpad.
 * @returns {string|null} the refusal, or null. The main thread, a read and a git command pass; a refusal of an agent's call writes that agent's latch.
 */
function holdFiles(p) {
  if (!p.agent_id) return null;
  const outside = callWrites(p).filter((a) => !inScratchpad(a, p.session_id));
  if (!outside.length) return null;
  const sent = agentSent(p);
  let why;
  let paths = null;
  if (!sent.page) why = `no page was read for this agent (${sent.why}), so only a write in the session scratchpad passes`;
  else {
    let text = null;
    try { text = readFileSync(sent.page, 'utf8'); } catch { text = null; }
    paths = text === null ? null : pageFiles(text);
    if (text === null) why = `the page ${sent.page} could not be read, so only a write in the session scratchpad passes`;
    else if (paths === null) why = `the page ${sent.page} holds no part headed Files this page may change, so only a write in the session scratchpad passes`;
  }
  const bad = paths === null ? outside[0] : outside.find((a) => !namedByPage(p, a, paths));
  if (bad === undefined) return null;
  return `WRITE OUTSIDE THE PAGE'S FILES: ${bad} is not a file ${sent.page ? `the page ${sent.page} names` : 'any page this agent was sent names'}${why ? `: ${why}` : ''}. `
    + 'An agent writes only the files its page names, in the part headed Files this page may change, and the session scratchpad. '
    + WHY_FILES
    + 'Nothing lifts this for the agent: the step ends, and the page is changed at the button.';
}

// ---- the connector hold: a connector's tool is named mcp__<server>__<name>; the servers of the session's own are no connectors ----
const OWN_SERVERS = /^(?:claude-code-remote|ccd_session|github)$/i;
const CONNECTOR_VERBS = '(?:get|list|search|read|describe|status|count)';
// Six tools only read and carry no reading verb in their names. Each pair is a part of its server's name and the tool's own name in lower case, and a
// name counts only on its own server: the same name on any other server is no read.
const CONNECTOR_NAMED_READS = [
  ['drive', 'download_file_content'],
  ['mail', 'download_gmail_attachment'],
  ['calendar', 'suggest_time'],
  ['doc', 'guide'],
  ['doc', 'query'],
  ['doc', 'export'],
];
const WHY_CONNECTOR = 'Why: a connector reaches an account that is a person\'s own, and what is sent, shared, moved or deleted through it is out of the session\'s reach to take back, so the session reads only what was handed over and the act is made in that service by a person. ';
const CONNECTOR_WRITE_TEXT = (tool) => `CONNECTOR WRITE: ${tool} is refused for the main thread and for every agent, because it does not read. A session writes, sends, shares, moves, labels, trashes or deletes nothing through a connector, and nothing in a session lifts this: the act is made in that service by a person. `
  + WHY_CONNECTOR.trimEnd();
const CONNECTOR_READ_TEXT = (tool, words) => `CONNECTOR READ: ${tool} reads through a connector, and it is refused ${words ? 'for the main thread, because the newest typed message does not name what it reads' : 'for an agent'}. What is read through a connector is what was handed over. `
  + (words ? `A typed message that names ${words.map((w) => `"${w}"`).join(', ')} lifts this for the main thread. ` : 'An agent reads nothing through a connector, and nothing lifts this for it. ')
  + WHY_CONNECTOR.trimEnd();
const DRIVE_LIST_TEXT = 'Listing recent Drive files is a search of the whole Drive, and it is refused (LESSONS §369).';
const DRIVE_FULLTEXT_TEXT = 'A fullText Drive search reads the whole Drive, and it is refused (LESSONS §369).';
const DRIVE_AND_TEXT = 'A Drive search may only AND its clauses: or, not and != can widen a scoped search to the whole Drive, and they are refused (LESSONS §369).';
const DRIVE_SCOPE_TEXT = 'A Drive search must be scoped to a folder in tools/owner-images.json or one already listed this session, '
  + 'or to an exact title = \'…\' named in the newest typed message. Never search for more (LESSONS §369).';

/** The server and the tool's own name of a connector call, or null where the tool is not named mcp__<server>__<name>. */
function connectorParts(tool) {
  const m = /^mcp__(.+?)__(.+)$/.exec(tool);
  return m ? { server: m[1], name: m[2] } : null;
}

/**
 * Does a connector's tool read? The verb opens or ends its name, as the old plan guard read it: get, list, search, read, describe, status or count.
 * It also reads where the name is one of the six named reads (`CONNECTOR_NAMED_READS`) on a server whose name holds that pair's part, whatever its case.
 */
function connectorReads(server, name) {
  if (new RegExp(`^${CONNECTOR_VERBS}(_|$)`).test(name) || new RegExp(`(^|_)${CONNECTOR_VERBS}$`).test(name)) return true;
  const s = String(server).toLowerCase();
  return CONNECTOR_NAMED_READS.some(([part, tool]) => tool === name && s.includes(part));
}

/** The words of a typed message that name what a connector reads: by the server's name, mail, calendar and docs having words of their own. */
function connectorWords(server) {
  const s = server.toLowerCase();
  if (s.includes('mail')) return ['mail', 'email', 'inbox', 'gmail'];
  if (s.includes('calendar')) return ['calendar', 'event', 'meeting'];
  if (s.includes('doc')) return ['doc', 'docs'];
  return [s];
}

/** Does a text hold a word as a whole word, whatever its case; an underscore or a hyphen in the word stands for either or a space. */
const namedIn = (word, text) => new RegExp(`(?:^|[^a-z0-9])${esc(word).replace(/[_-]/g, '[ _-]')}(?:$|[^a-z0-9])`, 'i').test(String(text));

/** Every folder and file id in any repository's index of handed-over files (tools/owner-images.json) at the launch folder or directly beneath it. */
function driveIndexIds(root) {
  const ids = new Set();
  let dirs = [root];
  try { dirs = [root, ...readdirSync(root).map((d) => join(root, d))]; } catch { /* unreadable root */ }
  for (const d of dirs) {
    const f = join(d, 'tools', 'owner-images.json');
    if (!existsSync(f)) continue;
    try {
      const j = JSON.parse(readFileSync(f, 'utf8'));
      for (const x of j.folders ?? []) if (x?.id) ids.add(x.id);
      for (const x of j.files ?? []) if (x?.id) ids.add(x.id);
    } catch { /* a malformed index adds nothing */ }
  }
  return ids;
}

/**
 * A read through the Drive connector, judged as the Drive guard judged it before 12 November 2026: a listing of recent files and a search of the
 * whole Drive's text are refused; a search passes only where every clause is joined by and, and every folder it names is in an index of handed-over
 * files or was returned by an earlier call of the session, or every title it names is a whole phrase of the newest typed message; a read by id passes
 * only for an id in the index or one a result of the session returned.
 * @returns {string|null} the refusal, or null.
 */
function driveRead(p, name) {
  if (name === 'list_recent_files') return DRIVE_LIST_TEXT;
  const entries = tail.tailEntries(String(p.transcript_path || mainTranscript(p)));
  // Seen means returned by Drive: a successful Drive result, never a refusal quoting the id back, and never an id the session echoed through Bash.
  const seen = tail.seenInResults(entries, /Google_Drive/);
  const ids = driveIndexIds(resolve(process.env.CLAUDE_PROJECT_DIR || p.cwd || process.cwd()));
  const known = (id) => ids.has(id) || (id.length >= 10 && seen.includes(id));
  if (name === 'search_files') {
    const q = String(p.tool_input?.query ?? '');
    if (/fullText/i.test(q)) return DRIVE_FULLTEXT_TEXT;
    // One scoped clause proves nothing about the rest of the query: a query is a pure AND of clauses, so or, not and != outside quotes are refused.
    const bare = q.replace(/'(?:[^'\\]|\\.)*'/g, "''");
    if (/\bor\b|\bnot\b|!=/i.test(bare)) return DRIVE_AND_TEXT;
    const parents = [...q.matchAll(/parentId\s*=\s*'([^']+)'/g)].map((m) => m[1]).filter((id) => id !== 'root');
    const titles = [...q.matchAll(/title\s*=\s*'((?:[^'\\]|\\.)*)'/g)].map((m) => m[1].replace(/\\'/g, "'"));
    const said = lastTyped(p).toLowerCase();
    // A title that was named: a whole phrase in the message, never a fragment of a word.
    const named = (t) => t.trim().length >= 3 && new RegExp(`(?:^|[^a-z0-9])${esc(t.toLowerCase())}(?:$|[^a-z0-9])`).test(said);
    if (parents.length && parents.every(known)) return null;
    if (titles.length && titles.every(named)) return null;
    return DRIVE_SCOPE_TEXT;
  }
  const id = String(p.tool_input?.fileId ?? '');
  if (id && !known(id)) return `Drive file ${id} is neither in the index of handed-over files nor returned by any listing this session.`;
  return null;
}

/**
 * HOOK `connector`: a call of a connector's tool, by the main thread or by an agent.
 * @returns {string|null} the refusal, or null. A tool of the session's own servers is not judged. A tool that does not read is refused; a tool reads
 *   by one of the seven verbs in its name, or as one of the six named reads on its own server (download_file_content on Drive, download_gmail_attachment
 *   on mail, suggest_time on calendar, guide, query and export on docs). A read through
 *   the Drive connector is judged by `driveRead`; a read through another connector is refused for an agent, and for the main thread unless the newest
 *   typed message names what is read. No latch is written for the main thread; a refusal of an agent's call writes that agent's latch.
 */
function holdConnector(p) {
  const parts = connectorParts(String(p.tool_name ?? ''));
  if (!parts) return null;
  if (OWN_SERVERS.test(parts.server)) return null;
  const name = parts.name.toLowerCase();
  if (!connectorReads(parts.server, name)) return CONNECTOR_WRITE_TEXT(p.tool_name);
  if (/drive/i.test(parts.server)) return driveRead(p, name);
  if (p.agent_id) return CONNECTOR_READ_TEXT(p.tool_name, null);
  const words = connectorWords(parts.server);
  if (words.some((w) => namedIn(w, lastTyped(p)))) return null;
  return CONNECTOR_READ_TEXT(p.tool_name, words);
}

/**
 * The page a launch of the hub's run script is for: the call's `args.page`, where `scriptPath` is the launch folder's run script or the installed
 * one, or `script` is the installed one's text. The tier and the mode of the run are the run tier hold's, and are no part of this reading.
 * @returns {string} the page's path, or ''.
 */
function launchedPageOf(p, input) {
  const script = runScript(p);
  // The installed hub's own run script stands beside this dispatcher, at the same place in every session, whatever the launch folder is.
  const installed = join(HUB, 'plans', 'native', 'run-page.js');
  const inFolder = (input) => (script && canon(absPath(p, String(input?.scriptPath ?? ''))) === canon(script) && typeof input?.args?.page === 'string' ? absPath(p, input.args.page) : '');
  const inInstalled = (input) => (canon(absPath(p, String(input?.scriptPath ?? ''))) === canon(installed) && typeof input?.args?.page === 'string' ? absPath(p, input.args.page) : '');
  // Where the session's folder holds no copy of the script, an app's above all, the harness takes no script by a path outside that folder,
  // so the installed script is given as its text: the launch passes where that text is the installed file's, whole.
  let installedText = null;
  try { installedText = readFileSync(installed, 'utf8'); } catch { /* none installed */ }
  const inText = (input) => (installedText !== null && typeof input?.script === 'string' && input.script.trim() === installedText.trim() && typeof input?.args?.page === 'string' ? absPath(p, input.args.page) : '');
  return inFolder(input) || inInstalled(input) || inText(input);
}

/**
 * The page a worker or a checker was sent as a step: the call's prompt is a path, the word step and a number, and its role is a worker or a checker.
 * The hold on a send and the hold on the run's tier read a step the same way.
 * @returns {string|false} the page's path, or false where the call is no such step.
 */
function sentStepPage(p) {
  const m = /^(\S+) step \d+$/.exec(String(p.tool_input?.prompt ?? '').trim());
  const role = String(p.tool_input?.subagent_type ?? '');
  if (!m || !(role === 'worker' || role === 'checker')) return false;
  return absPath(p, m[1]);
}

const SEND_TEXT = 'NO PAGE BEHIND THIS SEND: on the main thread an Agent or Task call and a launch of a Workflow pass in three cases only: a walk, the checker sent the path of a page directly under ~/.claude/plans/ and the word walk in plan mode; '
  + 'the hub\'s run script launched for a page that stands as it was approved; and a worker or a checker sent the path of a page that stands as it was approved, the word step and a number. '
  + 'A read by an agent before a page exists is item P-654 of the list and is not built. A page approved at the button lifts this. '
  + 'Why: an agent sent with no page behind it works on what nobody approved, and a lower tier left to meet it judges alone. ';
/**
 * HOLD `send`: on the main thread, a send of an agent or a launch of a run needs a page behind it.
 * @returns {string|null} the refusal, or null. An agent's call and any other tool pass; no latch is set.
 */
function holdSend(p) {
  const tool = String(p.tool_name ?? '');
  if (p.agent_id || !(tool === 'Agent' || tool === 'Task' || tool === 'Workflow')) return null;
  if (isWalkSend(p)) return null;
  if (tool === 'Workflow') {
    const page = launchedPageOf(p, p.tool_input);
    return page && approvedAsItStands(p, page) ? null : SEND_TEXT;
  }
  const page = sentStepPage(p);
  if (page && approvedAsItStands(p, page)) return null;
  return SEND_TEXT;
}

// ---- the read at a start and the approved page ----

/** The three standing pages, each as a path beneath a copy of the hub. */
export const STANDING_PAGES = ['plans/native/page.md', 'doctrine/never.md', 'doctrine/hub.md'];
const canon = (f) => { try { return realpathSync(String(f)); } catch { return resolve(String(f)); } };

/** The copies of the hub whose pages count: this folder, the clone every gate runs from, and any hub checkout beneath or beside the launch folder. */
function hubCopies(p) {
  const out = [HUB, join(homedir(), '.claude', 'hub')];
  try { for (const r of reposUnder(resolve(process.env.CLAUDE_PROJECT_DIR || p.cwd || process.cwd()))) if (isHubCheckout(r)) out.push(r); } catch { /* the other copies stand */ }
  return [...new Set(out.map(canon))];
}

// ---- the typed messages of the session, filed at every start of a main thread: written whole only where the file is not there, and otherwise only added to ----

/** The first line of the file of the typed messages. */
const RECALL_FIRST_LINE = 'Every message typed in this session, whole and in order, for this session to read. It is not copied into any repository.';
/** The end of the refusal that holds the main thread to the file of the typed messages after a compaction. */
const WHY_RECALL = 'Why: a summary loses the intent, and the typed messages are where it is.';

/**
 * The file of the session's typed messages: `recall/typed-messages.md` in the session scratchpad, the folder `<tmp>/claude-<uid>/<project>/<sid>/scratchpad`
 * that `inScratchpad` reads, where `<project>` is the name of the folder that holds the session's record (the payload's `transcript_path`) and
 * `<sid>` is the payload's `session_id`.
 * @returns {string} its path, or '' where the payload names no transcript or no session, or no user id can be read.
 */
export function recallFile(p) {
  const sid = String(p?.session_id ?? '');
  const tr = String(p?.transcript_path ?? '');
  if (!/^[\w-]+$/.test(sid) || !tr || typeof process.getuid !== 'function') return '';
  const project = basename(dirname(resolve(tr)));
  if (!project) return '';
  const file = join(tmpdir(), `claude-${process.getuid()}`, project, sid, 'scratchpad', 'recall', 'typed-messages.md');
  return inScratchpad(file, sid) ? file : '';
}

const CALIFORNIA = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
/** @returns {string} a time in California as the heading of a typed message shows it: the month's first three letters, the day, a comma, and the hour and minute of a 24-hour clock. */
export function californiaStamp(ms) {
  if (!Number.isFinite(ms)) return 'time not known';
  const part = Object.fromEntries(CALIFORNIA.formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return `${part.month} ${part.day}, ${part.hour}:${part.minute}`;
}

/**
 * The typed messages of a session, read from its entries.
 * @returns {{text: string, at: number}[]} each message a person typed, delivered as a prompt or from the queue in the middle of a turn, in order,
 *   with its words whole and the time it was typed (`typedAt`). What is a typed message is told by `isOwnerMessage` of transcript-tail.mjs, which
 *   sets aside hook feedback, a task notification, an agent's hand-back, a slash command's entry, a tool result and a compaction's summary.
 */
export function typedMessages(entries) {
  const out = [];
  entries.forEach((e, i) => {
    if (e?.isSidechain || e?.agentId || !tail.isOwnerMessage(e)) return;
    const text = tail.textOf(e);
    const at = typedAt(entries, i);
    const last = out[out.length - 1];
    if (last && last.text === text && last.at === at) return;
    out.push({ text, at });
  });
  return out;
}

/**
 * File the typed messages of the session at `recallFile(p)`, making the folder where it is not there. THE FILE ONLY GROWS. Where it is not there, or holds
 * no message, it is written whole from the record, in order. Otherwise it is never written over: each typed message of the record that it does not hold is
 * added to its end (`addTypedMessages`), so a record that no longer goes back to the session's first message takes none out of the file.
 * @returns {{ok: boolean, file?: string, count?: number, skipped?: boolean, why?: string}} `count` is the number of messages the file holds after the
 *   adding, which is the number in its last heading. `skipped` where the payload names no transcript or no session (there is nothing to file),
 *   `ok: false` with a `why` where the record cannot be read or the file cannot be written. It throws nothing.
 */
export function fileTypedMessages(p) {
  const file = recallFile(p);
  if (!file) return { ok: false, skipped: true, why: 'the start names no transcript or session' };
  try {
    const record = String(p.transcript_path);
    const size = statSync(record).size;
    const entries = tail.tailEntries(record, Math.max(size, 1));
    if (size > 0 && !entries.length) return { ok: false, why: `the session's record ${record} could not be read` };
    const list = typedMessages(entries);
    let held = 0;
    try { held = filedMessages(readFileSync(file, 'utf8')).length; } catch { held = 0; }
    let count = held;
    if (!held) {
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, `${[RECALL_FIRST_LINE, ...list.map((m, k) => entryOf(k + 1, m))].join('\n\n')}\n`);
      // What keeps the file current beside it, and, at a compaction alone, how many lines it holds then. A failure here refuses nothing: with no state
      // the next adding tells the messages the file holds by their time and words, and with no count the file is due whole after a compaction.
      try { writeFileSync(recallBeside(file, 'state'), JSON.stringify({ filed: list.length, anchor: anchorOf(list[list.length - 1]), pending: 0 })); } catch { /* the next adding writes it */ }
      count = list.length;
    } else {
      count = addTypedMessages(file, list, true)?.count ?? held;
    }
    if (p.source === 'compact') { try { writeFileSync(recallBeside(file, 'due'), `${linesOf(file)?.text}\n`); } catch { /* the file is then due whole */ } }
    return { ok: true, file, count };
  } catch (e) {
    return { ok: false, why: `${file} could not be written: ${e?.message ?? e}` };
  }
}

/** A file kept beside the file of the typed messages: its name with the extension `ext` in the place of `.md`. */
const recallBeside = (file, ext) => file.replace(/\.md$/, `.${ext}`);
/** How a filed message is told again in the record: the time it was typed and a hash of its words, kept in `state`. */
const anchorOf = (m) => (m ? { at: String(m.at), hash: createHash('sha1').update(String(m.text)).digest('hex') } : null);
/** The heading and the words of a message as the file shows them. */
const entryOf = (k, m) => `## ${k}. ${californiaStamp(m.at)}\n\n${m.text}`;

/** The words of a message with the line ends at both ends taken off, as a file shows them. */
const trimEnds = (t) => String(t ?? '').replace(/^\n+/, '').replace(/\n+$/, '');
/** How a message is told from the ones a file holds: the time its heading shows and its words. */
const keyOf = (stamp, text) => `${stamp}\n${trimEnds(text)}`;

/**
 * The messages a file of the typed messages holds, in order: each heading `## <n>. <time>` that carries the next number, with the time it shows and the
 * words under it. A line of a message's words that looks like a heading is none unless it carries the next number.
 * @returns {{stamp: string, text: string}[]} its length is the number in the file's last heading.
 */
function filedMessages(text) {
  const lines = String(text).split('\n');
  const found = [];
  let cur = null;
  for (let i = 1; i < lines.length; i++) {
    const m = /^## (\d+)\. (.*)$/.exec(lines[i]);
    if (m && Number(m[1]) === found.length + 1) { cur = { stamp: m[2], body: [] }; found.push(cur); } else if (cur) cur.body.push(lines[i]);
  }
  return found.map((x) => ({ stamp: x.stamp, text: trimEnds(x.body.join('\n')) }));
}

/**
 * THE ONE ROUTINE THAT ADDS TO THE FILE OF THE TYPED MESSAGES, for a start and for the calls between starts. It adds to the file's end each typed message
 * that the file does not hold, numbered on from its last heading, and writes the state beside it. It never takes a message out of the file and never
 * rewrites one. The file's `state` holds how many messages are filed, the last one the record showed (`anchor`) and how many were added at their prompt
 * that the record has not shown yet (`pending`). Which messages of `list` are new:
 *   - with a state that describes the file and whose anchor is in `list`, the messages after the anchor;
 *   - with such a state whose anchor is in no part of the record that was read, and `whole` (the record goes back as far as it goes), the messages typed
 *     after the time the state holds for the anchor: the record was cut, and what stands in the file is left;
 *   - with such a state whose anchor is not in a tail, nothing is added (null): the caller reads a wider tail;
 *   - with no state, or one that does not describe the file, the messages that the file does not hold, told by the time and the words of each as the
 *     file shows them and counted, so that the same words typed twice in one minute are held twice.
 * With a state, the first `pending` new ones are the ones already added at their prompt and are set aside.
 * @param {string} file  the file of the typed messages, where it is.
 * @param {{text: string, at: number}[]} list  the typed messages a read of the record gave, in order.
 * @param {boolean} whole  whether `list` goes back to the first message the record holds, as a read of the whole record does.
 * @param {string|null} [prompt]  the words a UserPromptSubmit carries, added where the record does not hold them yet and `isOwnerMessage` accepts them.
 * @returns {{added: number, count: number}|null} the messages added and the number the file holds after; null, with nothing written, where `list` does not reach.
 */
function addTypedMessages(file, list, whole, prompt = null) {
  let st = null;
  try { st = JSON.parse(readFileSync(recallBeside(file, 'state'), 'utf8')); } catch { st = null; }
  let text = '';
  try { text = readFileSync(file, 'utf8'); } catch { text = ''; }
  const held = filedMessages(text);
  const usable = !!st && Number.isInteger(st.filed) && st.filed === held.length && (held.length === 0 || !!st.anchor);
  let add;
  let waiting = 0;
  let anchor;
  if (usable) {
    let fresh = null;
    if (st.anchor) {
      let at = -1;
      for (let k = list.length - 1; k >= 0 && at < 0; k--) if (String(list[k].at) === st.anchor.at && anchorOf(list[k]).hash === st.anchor.hash) at = k;
      if (at >= 0) fresh = list.slice(at + 1);
      else if (whole) fresh = list.filter((m) => m.at > Number(st.anchor.at));
    } else if (whole) fresh = list;
    if (!fresh) return null;
    const pending = Math.max(0, Number(st.pending) || 0);
    const absorbed = Math.min(pending, fresh.length);
    add = fresh.slice(absorbed);
    waiting = pending - absorbed;
    anchor = fresh.length ? anchorOf(fresh[fresh.length - 1]) : st.anchor;
  } else {
    const counts = new Map();
    for (const x of held) counts.set(keyOf(x.stamp, x.text), (counts.get(keyOf(x.stamp, x.text)) ?? 0) + 1);
    // A read that is a tail reaches when its first message is one the file holds.
    if (!whole && !(list.length && counts.has(keyOf(californiaStamp(list[0].at), list[0].text)))) return null;
    const take = (m) => {
      const key = keyOf(californiaStamp(m.at), m.text);
      const n = counts.get(key) ?? 0;
      if (n > 0) { counts.set(key, n - 1); return true; }
      return false;
    };
    add = list.filter((m) => !take(m));
    anchor = list.length ? anchorOf(list[list.length - 1]) : null;
  }
  if (prompt !== null) {
    const entry = { type: 'user', origin: { kind: 'human' }, message: { role: 'user', content: String(prompt) } };
    const last = add[add.length - 1];
    // The record may hold the prompt already: then the last message it shows that is not filed is this one.
    if (tail.isOwnerMessage(entry) && !(last && normText(last.text) === normText(tail.textOf(entry)))) { add.push({ text: tail.textOf(entry), at: Date.now() }); waiting += 1; }
  }
  let k = held.length;
  if (add.length) appendFileSync(file, add.map((m) => `\n${entryOf(++k, m)}\n`).join(''));
  // A state that cannot be written refuses nothing: with none, the next adding tells what the file holds by the time and the words of each.
  try { writeFileSync(recallBeside(file, 'state'), JSON.stringify({ filed: k, anchor, pending: waiting })); } catch { /* the next adding tells by time and words */ }
  return { added: add.length, count: k };
}

/**
 * Keep the file of the typed messages current between starts, by adding to its end. It never rewrites what is filed and never reads the whole
 * record: it reads the tail that the holds read (2, 8, then 32 MB) until the tail reaches the last message filed (`addTypedMessages` says which
 * messages are new, with a state or without one). Where the file is not there nothing is written and no file is made: the next start writes it whole.
 * Where the last message filed is in no tail, nothing is added.
 * @param {object} p  the payload of a main thread's call.
 * @param {string|null} [prompt]  the words a UserPromptSubmit carries, added where the record does not hold them yet and `isOwnerMessage` accepts them.
 * @returns {{ok: boolean, added?: number, skipped?: boolean, why?: string}} it throws nothing.
 */
export function keepTypedMessages(p, prompt = null) {
  const file = recallFile(p);
  if (!file) return { ok: false, skipped: true, why: 'the payload names no transcript or session' };
  try {
    if (!existsSync(file)) return { ok: false, skipped: true, why: 'the file is not there' };
    const record = String(p.transcript_path);
    const size = statSync(record).size;
    let done = null;
    for (const mb of [2, 8, 32]) {
      const list = typedMessages(tail.tailEntries(record, mb * 1024 * 1024));
      done = addTypedMessages(file, list, size <= mb * 1024 * 1024, prompt);
      if (done) break;
    }
    if (!done) return { ok: false, skipped: true, why: 'the last message filed is not in the record\'s tail' };
    return { ok: true, added: done.added };
  } catch (e) {
    return { ok: false, why: `${file} could not be kept current: ${e?.message ?? e}` };
  }
}

// ---- a typed message the queue passed over: printed once at the next prompt, and filed with the typed messages ----

/** The folder beside the one that holds the main thread's latch where the passed-over messages already printed are recorded; PASSED_OVER_DIR moves it for a case. */
const passedDir = () => process.env.PASSED_OVER_DIR || join(homedir(), '.claude', 'passed-over');
const passedFile = (p) => join(passedDir(), `${safeId(p)}.json`);
const passedKey = (m) => createHash('sha256').update(`${m.at}:${normText(m.text)}`).digest('hex');

/**
 * The typed messages the queue passed over that no earlier prompt has printed, recorded as printed.
 * @param {object} p  the payload of a prompt of the main thread; its `prompt` counts as one more delivery (`waitingMessages`).
 * @returns {{text: string, at: number}[]} each message, oldest first, with its words exactly as typed and the time it was typed in ms.
 */
export function freshPassedOver(p) {
  const prompt = typeof p.prompt === 'string' ? p.prompt : '';
  const list = passedOverMessages(tail.tailEntries(mainTranscript(p), 16 * 1024 * 1024), prompt).map((m) => ({ text: m.text, at: m.at }));
  if (!list.length) return [];
  let seen = [];
  try { const r = JSON.parse(readFileSync(passedFile(p), 'utf8')); seen = Array.isArray(r?.keys) ? r.keys : []; } catch { seen = []; }
  const fresh = list.filter((m) => !seen.includes(passedKey(m)));
  if (!fresh.length) return [];
  mkdirSync(passedDir(), { recursive: true });
  writeFileSync(passedFile(p), JSON.stringify({ keys: [...seen, ...fresh.map(passedKey)] }));
  return fresh;
}

/** The block a prompt prints for each message the queue passed over: a line that opens A MESSAGE THE QUEUE PASSED OVER, and the words whole. */
export function passedOverBlock(m) {
  return `A MESSAGE THE QUEUE PASSED OVER: typed at ${californiaStamp(m.at)} California time, and never delivered to the session, because a message typed after it arrived. `
    + 'Every point of it is answered before anything else; a stop among them holds every call until a typed message that arrived after it ends with a go-word.\n'
    + `${m.text}\n--- end of the message the queue passed over ---`;
}

/**
 * Add a message the queue passed over to the file of the typed messages, at its end, where the file does not hold it.
 * @returns {boolean} true where it was added; false where the file is not there or already holds it. It throws nothing.
 */
export function filePassedOver(p, m) {
  try {
    const file = recallFile(p);
    if (!file || !existsSync(file)) return false;
    const held = filedMessages(readFileSync(file, 'utf8'));
    if (held.some((x) => keyOf(x.stamp, x.text) === keyOf(californiaStamp(m.at), m.text))) return false;
    appendFileSync(file, `\n${entryOf(held.length + 1, m)}\n`);
    let st = null;
    try { st = JSON.parse(readFileSync(recallBeside(file, 'state'), 'utf8')); } catch { st = null; }
    if (st && Number.isInteger(st.filed) && st.filed === held.length) { try { writeFileSync(recallBeside(file, 'state'), JSON.stringify({ ...st, filed: held.length + 1 })); } catch { /* the next adding tells by time and words */ } }
    return true;
  } catch { return false; }
}

/** @returns {number|null} the lines the file of the typed messages held at the last compaction, as the start recorded them; null where none is recorded. */
function recallDueLines(file) {
  try {
    const n = Number(readFileSync(recallBeside(file, 'due'), 'utf8').trim());
    return Number.isInteger(n) && n >= 0 ? n : null;
  } catch { return null; }
}

/** @returns {{text: number, split: number}|null} the lines of text a file holds and the count the harness records as its total (the empty text after a final newline counted); null when it cannot be read. */
function linesOf(file) {
  try {
    const parts = readFileSync(file, 'utf8').split('\n');
    return { text: parts.length - (parts[parts.length - 1] === '' ? 1 : 0), split: parts.length };
  } catch { return null; }
}

/**
 * Have Read results in these entries covered every line of a file as it stands?
 * @returns {boolean} true when the Read results of the main thread that are not errors, taken together, return every line of the file.
 *   A result comes from the harness's own record (`toolUseResult.file`: its first line, its count of lines and the file's total) or,
 *   where that is absent, from the line numbers in its text. A result recorded with a total that is not the file's now was made of
 *   other text and counts for nothing; a call's offset and limit count for nothing, only the lines returned do.
 *   Where `upTo` is given, only the lines from the first to that count (or to the file's last, where it is shorter) are asked for, and the
 *   rule of the recorded total is not put: that is the file of the typed messages, which only grows.
 */
export function readWhole(entries, file, upTo = null) {
  const n = linesOf(file);
  if (!n) return false;
  // With `upTo` only the lines from the first to that count are asked for, and a result's recorded total is not put to the file: it only grows.
  const total = upTo === null ? n.text : Math.min(upTo, n.text);
  if (total === 0) return true;
  const want = canon(file);
  const asked = new Map();
  for (const e of entries) {
    const c = e?.message?.content;
    if (e?.type === 'assistant' && !e.isSidechain && !e.agentId && Array.isArray(c)) for (const b of c) if (b?.type === 'tool_use' && b.name === 'Read') asked.set(b.id, String(b.input?.file_path ?? ''));
  }
  const got = new Set();
  for (const e of entries) {
    const c = e?.message?.content;
    if (e?.type !== 'user' || e.isSidechain || e.agentId || !Array.isArray(c)) continue;
    for (const b of c) {
      if (b?.type !== 'tool_result' || b.is_error || !asked.has(b.tool_use_id)) continue;
      const rec = e.toolUseResult?.file;
      if (canon(rec?.filePath || asked.get(b.tool_use_id)) !== want) continue;
      if (rec && Number.isFinite(rec.startLine) && Number.isFinite(rec.numLines) && typeof rec.content === 'string') {
        if (upTo === null && Number(rec.totalLines) > 0 && Number(rec.totalLines) !== n.text && Number(rec.totalLines) !== n.split) continue;
        for (let k = 0; k < rec.numLines; k++) got.add(rec.startLine + k);
      } else {
        const t = typeof b.content === 'string' ? b.content : Array.isArray(b.content) ? b.content.map((x) => x?.text ?? '').join('\n') : '';
        for (const m of t.matchAll(/^\s*(\d+)\t/gm)) got.add(Number(m[1]));
      }
    }
  }
  for (let k = 1; k <= total; k++) if (!got.has(k)) return false;
  return true;
}

/** The last compaction in the entries: the system compact_boundary or the summary that follows it. @returns {number} its index, or -1. */
function lastCompaction(entries) {
  let at = -1;
  entries.forEach((e, i) => { if ((e?.type === 'system' && e.subtype === 'compact_boundary') || (e?.type === 'user' && e.isCompactSummary === true)) at = i; });
  return at;
}

/**
 * HOLD 4: the standing pages are read, whole, before anything else.
 * After a start, a clear or a compaction the main thread may only read until the short page, doctrine/never.md and doctrine/hub.md have
 * each been read whole, in the hub's copy or in a checkout of the hub. The reads are looked for in the session's transcript since its last
 * compaction (all of it where there is none), through a tail that widens (2, 8, then 32 MB). A resume holds the same transcript, so it
 * owes the read only where the transcript since the last start or compaction does not hold it. A transcript that cannot be read, or whose
 * reach cannot be settled, leaves the call through. An agent's call is never held: workers and checkers read their own pages.
 * HOOK_DISPATCH_READ_HOLD=off is the test seam that sets the hold aside, for the cases of the other holds, whose transcripts hold no reads.
 * @returns {string|null} the refusal, or null.
 */
function holdRead(p) {
  if (process.env.HOOK_DISPATCH_READ_HOLD === 'off') return null;
  const tool = String(p.tool_name ?? '');
  if (!p.agent_id && tool === 'TaskStop') return null;
  if (p.agent_id) return null;
  if (READS.has(tool)) return null;
  const file = mainTranscript(p);
  if (!file) return null;
  let size = 0;
  try { size = statSync(file).size; } catch { return null; }
  const copies = hubCopies(p);
  const pages = STANDING_PAGES.map((rel) => ({ rel, files: copies.map((c) => join(c, rel)).filter((f) => existsSync(f)) })).filter((pg) => pg.files.length);
  // After a compaction the file of the typed messages is due as well, where the start filed it: it is read whole after the compaction, or the call is held.
  const recall = recallFile(p);
  const recallHere = !!recall && existsSync(recall);
  if (!pages.length && !recallHere) return null;
  // What was due at the compaction is the lines the file then held, as the start recorded them; lines added later are never due. Where no count is
  // recorded the file is due whole.
  const dueTo = recallHere ? recallDueLines(recall) : null;
  const recallLines = dueTo === null ? `every line, ${linesOf(recall)?.text} lines` : `lines 1 to ${dueTo}, the file as it stood at the compaction`;
  for (const mb of [2, 8, 32]) {
    const entries = tail.tailEntries(file, mb * 1024 * 1024);
    if (!entries.length) return null;
    const cut = lastCompaction(entries);
    const live = entries.slice(cut + 1);
    const unread = pages.filter((pg) => !pg.files.some((f) => readWhole(live, f)));
    const recallDue = recallHere && cut >= 0 && !readWhole(live, recall, dueTo);
    const recallUnsure = recallHere && cut < 0 && size > mb * 1024 * 1024 && !readWhole(entries, recall);
    if (!unread.length && !recallDue && !recallUnsure) return null;
    if (cut >= 0 || size <= mb * 1024 * 1024) {
      const list = [...unread.map((pg) => `${pg.files[0]} (every line, ${linesOf(pg.files[0])?.text} lines)`), ...(recallDue ? [`${recall} (${recallLines})`] : [])].join('; ');
      const due = unread.length + (recallDue ? 1 : 0);
      const what = unread.length ? `${unread.length === 1 ? 'a standing page' : 'the standing pages'}${recallDue ? ' and the file of its typed messages' : ''}` : 'the file of its typed messages';
      return `${unread.length ? 'STANDING PAGES UNREAD' : 'TYPED MESSAGES UNREAD'}: this session ${unread.length ? 'started or was compacted' : 'was compacted'} and has not read ${what} whole since, so the main thread may only read until ${due === 1 ? 'it has' : 'each has'} been read: ${list}. `
        + 'Only reads pass, and TaskStop on the main thread; an agent\'s calls are not held by it, and it sets no latch. '
        + (unread.length ? 'Read each in full, in as many Read calls as it takes, in the hub\'s copy or in a checkout of the hub; a summary or another copy is not the page. ' : 'Read it in full, in as many Read calls as it takes; a summary is not the typed messages. ')
        + 'Read results that between them return every line lift it, and a compaction makes the read due again. '
        + `${unread.length ? WHY_READ : ''}${recallDue ? WHY_RECALL : ''}`.trimEnd();
    }
  }
  return null;
}

/**
 * HOLD 5: the approved page is changed only in plan mode.
 * A write of a file under ~/.claude/plans/ passes on the main thread only in plan mode, where the button follows. The mode is the
 * harness's own word on the call (`permission_mode`); where the call does not say one, the harness has not told which mode the call is
 * made in, and the write passes as it did before this hold. An agent's call is not held by it.
 * @returns {string|null} the refusal, or null.
 */
function holdPlan(p) {
  const tool = String(p.tool_name ?? '');
  if (p.agent_id || !FILE_WRITES.has(tool)) return null;
  const mode = p.permission_mode;
  if (typeof mode !== 'string' || !mode.trim() || /plan/i.test(mode)) return null;
  const root = join(homedir(), '.claude', 'plans');
  const a = absPath(p, p.tool_input?.file_path ?? p.tool_input?.notebook_path ?? '');
  return a.startsWith(root + '/') ? PLAN_TEXT : null;
}

/** The piece-of-work procedure, as a path beneath a copy of the hub: the page that says what each gate asks of a step. */
const PROCEDURE_PAGE = 'plans/native/skills/piece-of-work/SKILL.md';
const WHY_DRAWN = 'Why: on 1 December 2026 a page was drawn after a compaction from a read of the procedure made before it, it left out what the procedure\'s list asks of a step that edits a guard, and its run stopped at the landing.';
/** The refusal of the write of a page before the procedure is read; `list` names each path that counts with its lines. */
const DRAWN_TEXT = (list) => 'PROCEDURE UNREAD: a page is written with the piece-of-work procedure read whole since the session\'s last compaction, or since its start where there was none, and it has not been: '
  + `${list}. `
  + 'Only this write is held, and it sets no latch; reads, an agent\'s calls and every write of a file outside the plans folder pass. '
  + 'Read the file in full, in as many Read calls as it takes, in a copy of the hub named here, and make the write again. A compaction makes the read due again. '
  + WHY_DRAWN;

/**
 * HOLD 5b: a page is written with the piece-of-work procedure read.
 * A write of a file under ~/.claude/plans/ on the main thread (found as `holdPlan` finds it) passes only where the session's record holds, since
 * its last compaction (all of it where there is none), Read results that between them return every line of the procedure in a copy of the hub
 * (`hubCopies`), counted by `readWhole` through the tail that widens (2, 8, then 32 MB) with the same rule for when the reach is settled as
 * `holdRead` has. It sets no latch and an agent's call is never held. A record that cannot be read or holds no entry, and a hub copy that holds no
 * procedure, leave the call through. HOOK_DISPATCH_READ_HOLD=off is the test seam that sets it aside, shared with the read hold.
 * @returns {string|null} the refusal, or null.
 */
function holdDrawn(p) {
  if (process.env.HOOK_DISPATCH_READ_HOLD === 'off') return null;
  const tool = String(p.tool_name ?? '');
  if (p.agent_id || !FILE_WRITES.has(tool)) return null;
  const root = join(homedir(), '.claude', 'plans');
  const a = absPath(p, p.tool_input?.file_path ?? p.tool_input?.notebook_path ?? '');
  if (!a.startsWith(root + '/')) return null;
  const file = mainTranscript(p);
  if (!file) return null;
  const size = (() => { try { return statSync(file).size; } catch { return -1; } })();
  if (size < 0) return null;
  const procedures = hubCopies(p).map((c) => join(c, PROCEDURE_PAGE)).filter((f) => existsSync(f));
  if (!procedures.length) return null;
  for (const mb of [2, 8, 32]) {
    const entries = tail.tailEntries(file, mb * 1024 * 1024);
    if (!entries.length) return null;
    const live = entries.slice(lastCompaction(entries) + 1);
    if (procedures.some((f) => readWhole(live, f))) return null;
    if (lastCompaction(entries) >= 0 || size <= mb * 1024 * 1024) {
      return DRAWN_TEXT(procedures.map((f) => `${f} (every line, ${linesOf(f)?.text} lines)`).join('; '));
    }
  }
  return null;
}

/**
 * The model that serves the main thread, read from entries.
 * @returns {string|null} the id named by the newest reply of the main thread (an assistant entry with no agent id that carries
 *   `message.model`), or by a model command entry (a user entry whose text holds "Set model to" and then the id between backticks) that
 *   comes after that reply; an empty id and `<synthetic>` are skipped. Null where there is none.
 */
export function servingModel(entries) {
  let id = null;
  for (const e of entries ?? []) {
    if (!e || e.isSidechain || e.agentId) continue;
    if (e.type === 'assistant') {
      const m = e.message?.model;
      if (typeof m === 'string' && m.trim() && m.trim() !== '<synthetic>') id = m.trim();
    } else if (e.type === 'user') {
      const m = /Set model to[^`]*`([^`]*)`/.exec(tail.textOf(e));
      if (m && m[1].trim() && m[1].trim() !== '<synthetic>') id = m[1].trim();
    }
  }
  return id;
}
/** Is the model id a top-tier one? @returns {boolean} true where the id carries fable or mythos. */
export function isTopTier(id) { return /fable|mythos/i.test(String(id ?? '')); }
/** The family of a model id: the first of fable, mythos, opus, sonnet and haiku that the id holds, in lower case, and the id itself where it holds none. */
export function modelFamily(id) {
  const s = String(id ?? '').trim();
  const m = /fable|mythos|opus|sonnet|haiku/i.exec(s);
  return m ? m[0].toLowerCase() : s;
}

// A switch of model is recorded under ~/.claude/tier/, one file for each session, so that the hold on a run reads the new tier at once.
const tierFile = (p) => join(process.env.TIER_RECORD_DIR || join(homedir(), '.claude', 'tier'), `${safeId(p)}.json`);

/**
 * Record the model the main thread was switched to.
 * @param {object} p  a payload naming the session.
 * @param {string} to  the model switched to; empty records nothing.
 * @param {string} from  the model switched from.
 * @param {string} source  where the switch came from.
 * @returns {object|null} the record written (model, from, source and the time in milliseconds as `at`), or null where `to` is empty.
 */
export function recordSwitch(p, to, from, source) {
  const model = String(to ?? '').trim();
  if (!model) return null;
  const rec = { model, from: String(from ?? '').trim(), source: String(source ?? '').trim(), at: Date.now() };
  mkdirSync(dirname(tierFile(p)), { recursive: true });
  writeFileSync(tierFile(p), `${JSON.stringify(rec)}\n`);
  return rec;
}

/**
 * The model that serves the main thread now.
 * @returns {string|null} the model of the recorded switch where its time is later than the time of the newest reply of the main thread,
 *   and what `servingModel` gives otherwise: a reply written after the switch shows the model itself.
 */
export function servingNow(p, entries) {
  const id = servingModel(entries);
  let rec = null;
  try { rec = JSON.parse(readFileSync(tierFile(p), 'utf8')); } catch { return id; }
  if (!rec || typeof rec.model !== 'string' || !rec.model.trim() || !Number.isFinite(Number(rec.at))) return id;
  let last = 0;
  for (const e of entries ?? []) {
    if (!e || e.isSidechain || e.agentId || e.type !== 'assistant') continue;
    const m = e.message?.model;
    if (typeof m !== 'string' || !m.trim() || m.trim() === '<synthetic>') continue;
    const t = Date.parse(e.timestamp ?? '');
    if (Number.isFinite(t) && t > last) last = t;
  }
  return Number(rec.at) > last ? rec.model.trim() : id;
}

/** The one line printed after a switch, telling the session its tier. */
function tierToldLine(to, from, source) {
  const head = `TIER: this thread is now served by ${modelFamily(to)} (${to}), switched from ${String(from ?? '').trim() || 'a model not named'}, source ${String(source ?? '').trim() || 'not stated'}. `;
  const body = isTopTier(to)
    ? 'Its turns are for the scope, the judgement and what a run returns. '
    : 'This tier sends the steps of an approved page and judges nothing alone: where a step ends other than as it should, the state line says a switch to the top tier is wanted and the turn ends. Drawing a page is top-tier work, so the same is said before a page is drawn. ';
  return `${head}${body}The state line of every final reply names the tier and says whether a switch is wanted.`;
}

/** The text of one tool result block, whether its content is a string or a list of text blocks. */
function resultText(b) {
  const c = b?.content;
  if (typeof c === 'string') return c;
  return Array.isArray(c) ? c.map((x) => (typeof x?.text === 'string' ? x.text : '')).join('\n') : '';
}

/**
 * The launches of the main thread's record that have no later notice of their end, each with what ended it, if a start did.
 * A launch is a tool result whose text holds `launched in background. Task ID: ` and an id, or `agentId: ` and an id with the words
 * `working in the background`; it has returned where a later user entry holds `<task-notification>` and `<task-id>`, the id, `</task-id>`.
 * A restart of the session's process ends every process it launched: a later entry of the type attachment whose attachment is of the type
 * `hook_success` with the hook event `SessionStart` and the hook name `SessionStart:startup` or `SessionStart:resume` ends the launch
 * (lesson 440). A start whose source is a compaction restarts nothing and ends none.
 * @returns {{id: string, at: number, said: string, ms: number, endedByStart: boolean}[]} each launch once by its id, oldest first: the id the
 *   launch's result gave, the index of its entry, the first eighty characters of what the call said it was launching, the time it was
 *   launched in ms, and whether a later start ended it.
 */
export function openLaunches(entries) {
  const list = entries ?? [];
  const launched = new Map();
  const noticed = new Map();
  const calls = new Map();
  const starts = [];
  list.forEach((e, i) => {
    if (!e || e.isSidechain || e.agentId) return;
    if (e.type === 'assistant' && Array.isArray(e.message?.content)) {
      for (const b of e.message.content) if (b?.type === 'tool_use' && b.id) calls.set(b.id, b);
      return;
    }
    if (e.type === 'attachment') {
      const a = e.attachment;
      if (a?.type === 'hook_success' && a.hookEvent === 'SessionStart' && /^SessionStart:(?:startup|resume)$/.test(String(a.hookName ?? ''))) starts.push(i);
      return;
    }
    if (e.type !== 'user') return;
    const c = e.message?.content;
    if (Array.isArray(c)) {
      for (const b of c) {
        if (b?.type !== 'tool_result') continue;
        const t = resultText(b);
        const a = /launched in background\. Task ID: ([A-Za-z0-9_-]+)/.exec(t);
        if (a && !launched.has(a[1])) launched.set(a[1], { at: i, use: b.tool_use_id });
        const g = /agentId: ([A-Za-z0-9_-]+)/.exec(t);
        if (g && /working in the background/.test(t) && !launched.has(g[1])) launched.set(g[1], { at: i, use: b.tool_use_id });
      }
    }
    const text = tail.textOf(e);
    if (text.includes('<task-notification>')) for (const m of text.matchAll(/<task-id>([^<]*)<\/task-id>/g)) noticed.set(m[1].trim(), i);
  });
  const out = [];
  for (const [id, l] of launched) {
    if (noticed.has(id) && noticed.get(id) > l.at) continue;
    const input = calls.get(l.use)?.input ?? {};
    const said = norm(input.description ?? input.prompt ?? input.scriptPath ?? input.command ?? calls.get(l.use)?.name ?? '').slice(0, 80);
    out.push({ id, at: l.at, said, ms: Date.parse(list[l.at]?.timestamp ?? ''), endedByStart: starts.some((s) => s > l.at) });
  }
  return out;
}

/**
 * The runs this thread launched that have not returned, read from entries of the main thread.
 * @returns {number} the number of launches, each counted once by its id, with no later notice of that id and none ended by a later start (`openLaunches`).
 */
export function runsOut(entries) {
  return openLaunches(entries).filter((l) => !l.endedByStart).length;
}

/**
 * The line a start names the runs it ends by, or null.
 * @param {object} p  the payload of a start of the main thread.
 * @returns {string|null} a line that opens RUN WITH NO END, for a start whose source is startup or resume, naming each launch with no notice that no
 *   earlier start has ended (the id, the first eighty characters of what the call said it was launching, and the time in California); null where
 *   none is counted and for any other source, a compaction among them.
 */
export function runWithNoEndLine(p) {
  if (p?.agent_id || !(p?.source === 'startup' || p?.source === 'resume')) return null;
  const file = mainTranscript(p);
  if (!file) return null;
  const open = openLaunches(tail.tailEntries(file, 32 * 1024 * 1024)).filter((l) => !l.endedByStart);
  if (!open.length) return null;
  return `RUN WITH NO END: ${open.map((l) => `${l.id} (${l.said || 'what it launched is not recorded'}, launched ${californiaStamp(l.ms)} California time)`).join('; ')}. `
    + 'A start of this kind follows a restart of the session\'s process, which ends every process it launched, so the run\'s reports are read and, where the run did not end, it is launched again from the step after the last that ended.';
}

/** Does a page wait for its approval at the button? True where the newest reply of the main thread ends in a call of ExitPlanMode that no later entry answers. */
export function pageWaits(entries) {
  const list = entries ?? [];
  let at = -1;
  for (let i = list.length - 1; i >= 0; i--) {
    const e = list[i];
    if (e && !e.isSidechain && !e.agentId && e.type === 'assistant' && Array.isArray(e.message?.content) && e.message.content.length) { at = i; break; }
  }
  if (at < 0) return false;
  const blocks = list[at].message.content;
  const lastBlock = blocks[blocks.length - 1];
  if (lastBlock?.type !== 'tool_use' || lastBlock.name !== 'ExitPlanMode') return false;
  for (let i = at + 1; i < list.length; i++) {
    const c = list[i]?.message?.content;
    if (Array.isArray(c) && c.some((b) => b?.type === 'tool_result' && b.tool_use_id === lastBlock.id)) return false;
  }
  return true;
}

/** The words shown before a switch of model. No amount of money is read or printed. */
function beforeSwitchMessage(p, entries) {
  const to = String(p.to_model).trim();
  const from = String(p.from_model ?? '').trim() || 'a model not named';
  const parts = [`SWITCH OF TIER: this thread goes from ${modelFamily(from)} (${from}) to ${modelFamily(to)} (${to}), source ${String(p.source ?? '').trim() || 'not stated'}.`];
  const tokens = Number(p.context_tokens);
  if (typeof p.context_tokens === 'number' && Number.isFinite(tokens)) parts.push(`${Math.trunc(tokens)} tokens are sent again with the next request.`);
  if (p.prompt_cache_warm === true) parts.push('The prompt cache is warm.');
  else if (p.prompt_cache_warm === false) parts.push('The prompt cache is cold.');
  const out = runsOut(entries);
  parts.push(out === 0 ? 'No run this thread launched is still out.' : out === 1 ? 'One run this thread launched has not returned.' : `${out} runs this thread launched have not returned.`);
  if (pageWaits(entries)) parts.push('A page waits for its approval at the button, and a switch there has lost the button before.');
  parts.push('Nothing is held: the switch goes on as the app would make it.');
  return parts.join(' ');
}

/**
 * The line that tells which tier serves, printed at a typed message and at a start.
 * @returns {string|null} the line, or null where no model can be read from the newest reply or from a record.
 */
function servingLine(p) {
  const entries = tail.tailEntries(mainTranscript(p), 2 * 1024 * 1024);
  const now = servingNow(p, entries);
  if (!now) return null;
  const src = now === servingModel(entries) ? 'the newest reply' : 'the record of a switch or of the start';
  const base = `SERVING: ${modelFamily(now)} (${now}), read from ${src}. The state line of a final reply names this tier and says whether a switch is wanted.`;
  return isTopTier(now) ? base : `${base} Drawing a page is top-tier work: before a page is drawn the state line says a switch to the top tier is wanted and the turn ends.`;
}

/**
 * The refusals by a usage limit that stand at the end of the main thread's record.
 * The harness writes one entry for each request a usage limit refuses: an entry of the type assistant, with no agent id, not of a sidechain,
 * whose `apiError` reads `usage_limit_reached` and whose `message.model` reads `<synthetic>`; its text is the harness's own words and
 * `apiErrorParams.rate_limit_info.resetsAt` holds the reset in seconds. Only those after the newest assistant entry of the main thread whose model
 * is not `<synthetic>` are given, so a reply of the session ends the run of them.
 * @returns {{at: number, text: string, resetsAt: number|null}[]} each such refusal in order: its time in ms (NaN where the entry holds none),
 *   the harness's words, and the reset in ms or null where the entry names none.
 */
export function limitRefusals(entries) {
  let out = [];
  for (const e of entries ?? []) {
    if (!e || e.type !== 'assistant' || e.isSidechain || e.agentId) continue;
    if (e.message?.model !== '<synthetic>') { out = []; continue; }
    if (e.apiError !== 'usage_limit_reached') continue;
    const reset = Number(e.apiErrorParams?.rate_limit_info?.resetsAt);
    const content = Array.isArray(e.message?.content) ? e.message.content : [];
    const text = content.map((b) => (b?.type === 'text' ? String(b.text ?? '') : '')).join(' ').replace(/\s+/g, ' ').trim();
    out.push({ at: Date.parse(e.timestamp ?? ''), text, resetsAt: Number.isFinite(reset) && reset > 0 ? reset * 1000 : null });
  }
  return out;
}

/**
 * The line that tells a thread a usage limit refused it, printed at a typed message and at a start of source startup or resume.
 * @returns {string|null} the line, which opens `LIMIT: `, or null where no refusal stands after the newest reply of the main thread.
 */
function limitLine(p) {
  const list = limitRefusals(tail.tailEntries(mainTranscript(p), 2 * 1024 * 1024));
  if (!list.length) return null;
  const first = list[0];
  const last = list[list.length - 1];
  const due = last.resetsAt === null ? 'the entry names no reset' : `${californiaStamp(last.resetsAt)} California time`;
  const dueFirst = last.resetsAt === null ? 'and that the entry names no reset' : `and the time the limit is due back, ${californiaStamp(last.resetsAt)}`;
  return `LIMIT: a usage limit refused ${list.length} request${list.length === 1 ? '' : 's'} of this thread, the first at ${californiaStamp(first.at)} and the last at ${californiaStamp(last.at)} California time. `
    + `The harness said, in the newest: ${last.text.slice(0, 300)} The limit is due back: ${due}. `
    + 'Nothing ran on this thread in that time, and a wake that fired in it was refused with the rest. '
    + `The first line of the reply says a usage limit refused this thread, with the time of the first refusal, ${californiaStamp(first.at)}, ${dueFirst}.`;
}

// What the run tier's refusal says of the sends that pass on the top tier.
const RUN_TIER_WHAT = 'A run is made on the cheapest tier, because the top tier is paid for judgement and a run needs none. '
  + 'Three calls pass on the top tier: in plan mode, the checker sent a page\'s path and the word walk; outside plan mode, the hub\'s run script launched with the Workflow tool for a page that stands as it was approved; '
  + 'and, once that script has been launched for the page, a worker or a checker sent the page\'s path, the word step and the step\'s number. For any other send the thread is put a tier lower.';
const tierRefusal = (head, id, what) => `${head} the main thread is served by ${id}, read from the newest reply of the thread or from a model command after it. ${what} `
  + 'The switch is made in the app, while the thread is idle, no page waits for its approval at the button and no run is still out. Say in the state line that a switch to a lower tier is wanted, and end the turn.';

/**
 * HOLD 6: the run waits for its tier. On the main thread a new start is refused while a top-tier model serves, but for the walk of a page
 * (`isWalkSend`) and for the hub's run script launched for an approved page, or a step of that page once the script has been launched (`isRunSend`).
 * @returns {string|null} the refusal, or null. An agent's call, a read and an unknown model pass; no latch is set.
 */
function holdRunTier(p) {
  if (p.agent_id || !NEW_STARTS.has(String(p.tool_name ?? ''))) return null;
  const id = servingNow(p, tail.tailEntries(mainTranscript(p), 2 * 1024 * 1024));
  if (isWalkSend(p)) return null;
  if (isRunSend(p, id)) return null;
  if (!id || !isTopTier(id)) return null;
  return tierRefusal('RUN WAITS FOR ITS TIER:', id, RUN_TIER_WHAT);
}

/**
 * HOLD 8: the tier of a send. On the main thread an Agent or Task call that names a model carrying neither sonnet nor haiku is refused.
 * @returns {string|null} the refusal, or null. A send naming no model, an agent's call and any other tool pass; no latch is set.
 */
function holdSendTier(p) {
  if (p.agent_id || !/^(?:Agent|Task)$/.test(String(p.tool_name ?? ''))) return null;
  const m = p.tool_input?.model;
  if (typeof m !== 'string' || /sonnet|haiku/i.test(m)) return null;
  return `SEND NAMES A HIGHER TIER: the send names the model "${m}", which is above the sonnet tier. The roles carry their tier, so the send goes again with no model named.`;
}

// ---- the eject: a worker's hand-back that opens EJECT stops the run until a plan is approved at the button ----
const ejectFile = (p) => join(homedir(), '.claude', 'eject', `${safeId(p)}.json`);
const EJECT_OPENING = /^\s*EJECT(?![A-Za-z0-9])/;
const PAGE_CAUSE = ['What was met', 'Why the page was drawn that way', 'How far it reaches'];

/** Write the session's eject record for an agent's hand-back that opens with EJECT. Never refuses; a failure is one line on the error output. */
function recordEject(p) {
  try {
    if (!p.agent_id || String(p.tool_name ?? '') !== 'SubagentHandback') return;
    const message = String(p.tool_input?.message ?? '');
    if (!EJECT_OPENING.test(message)) return;
    mkdirSync(dirname(ejectFile(p)), { recursive: true });
    writeFileSync(ejectFile(p), JSON.stringify({ at: Date.now(), text: message.slice(0, 300) }, null, 1));
  } catch (e) { process.stderr.write(`hook-dispatch.mjs: the eject record was not written: ${e?.message ?? e}\n`); }
}

/**
 * The eject record standing for the main thread, or null. An approval at the button whose entry time is later than the record's removes it.
 * @returns {{at: number, text: string}|null}
 */
export function ejectStanding(p) {
  let r;
  try { r = JSON.parse(readFileSync(ejectFile(p), 'utf8')); } catch { return null; }
  const at = Number(r?.at) || 0;
  const entries = tail.tailEntries(mainTranscript(p), 16 * 1024 * 1024);
  if (approvalIndexes(entries).some((i) => Date.parse(entries[i]?.timestamp ?? '') > at)) { rmSync(ejectFile(p), { force: true }); return null; }
  return { at, text: String(r?.text ?? '') };
}

/** Does the page open with its cause: the heading Why it stopped and, after it, the three openings? */
function pageHasCause(text) {
  const lines = String(text).split('\n');
  const h = lines.findIndex((l) => /^## Why it stopped\s*$/.test(l));
  if (h < 0) return false;
  const after = lines.slice(h + 1);
  return PAGE_CAUSE.every((w) => after.some((l) => new RegExp(`^\\s*(?:- )?${esc(w)}`).test(l)));
}

/**
 * HOLD 9: an eject is held. While a record stands, on the main thread a new start is refused, and the button is refused while the newest
 * file directly under ~/.claude/plans/ does not open with its cause.
 * @returns {string|null} the refusal, or null. An agent's call and any other tool pass; no latch is set.
 */
function holdEject(p) {
  const tool = String(p.tool_name ?? '');
  if (p.agent_id || !(NEW_STARTS.has(tool) || tool === 'ExitPlanMode')) return null;
  const rec = ejectStanding(p);
  if (!rec) return null;
  if (tool === 'ExitPlanMode') {
    const root = join(homedir(), '.claude', 'plans');
    let newest = '';
    let best = -1;
    try { for (const f of readdirSync(root)) { const m = statSync(join(root, f)); if (m.isFile() && m.mtimeMs > best) { best = m.mtimeMs; newest = join(root, f); } } } catch { /* none */ }
    let text = '';
    try { text = newest ? readFileSync(newest, 'utf8') : ''; } catch { /* none */ }
    if (pageHasCause(text)) return null;
    return `THE PAGE DOES NOT OPEN WITH ITS CAUSE: a step ejected, and the page is not approved until the newest page under ~/.claude/plans/ holds the heading "## Why it stopped" and, after it, three lines that open with "${PAGE_CAUSE[0]}", "${PAGE_CAUSE[1]}" and "${PAGE_CAUSE[2]}".`;
  }
  if (isWalkSend(p)) return null;
  return `A STEP EJECTED: ${rec.text} The run is stopped. The cause is found before the page is changed, and the page is changed in plan mode and approved at the button before anything more is sent.`;
}

// ---- the walk and the run: a page is walked by a fresh reader before the button, and the run is the hub's script, launched after it ----
/** The id git gives a file's content. @returns {string} forty characters. */
const contentId = (buf) => createHash('sha1').update(`blob ${buf.length}\0`).update(buf).digest('hex');

/** The newest file directly under ~/.claude/plans/, or '' where there is none. */
function newestPage() {
  const root = join(homedir(), '.claude', 'plans');
  let newest = '';
  let best = -1;
  try { for (const f of readdirSync(root)) { const s = statSync(join(root, f)); if (s.isFile() && s.mtimeMs > best) { best = s.mtimeMs; newest = join(root, f); } } } catch { /* none */ }
  return newest;
}

/** The words of the newest message the owner typed, or '' where there is none. */
function lastTyped(p) {
  let text = '';
  for (const e of tail.tailEntries(mainTranscript(p), 2 * 1024 * 1024)) if (tail.isOwnerMessage(e)) text = tail.textOf(e);
  return text;
}

/**
 * Is the call the walk of a page: in plan mode, the checker sent a page's path and the word walk?
 * @returns {boolean} true only for an Agent call in plan mode whose agent type is checker and whose prompt is the path of a file directly
 *   under ~/.claude/plans/, a space and the word walk.
 */
function isWalkSend(p) {
  if (String(p.tool_name ?? '') !== 'Agent' || !/plan/i.test(String(p.permission_mode ?? ''))) return false;
  if (String(p.tool_input?.subagent_type ?? '') !== 'checker') return false;
  const m = /^(\S+) walk$/.exec(String(p.tool_input?.prompt ?? '').trim());
  return !!m && dirname(absPath(p, m[1])) === join(homedir(), '.claude', 'plans');
}

/**
 * The text approved at the newest approval of a page: what that approval's own entry in the session's transcript carries for the file.
 * @returns {{text: string, at: number, entries: object[]}|null} the approved text, the index of the approval's entry and the entries read;
 *   null where the transcript holds no approval of that file. It is read from the harness's record and never from a file an agent could write.
 */
function approvedPage(p, page) {
  const entries = tail.tailEntries(mainTranscript(p), 16 * 1024 * 1024);
  let found = null;
  for (const i of approvalIndexes(entries)) {
    const r = entries[i]?.toolUseResult;
    if (r && typeof r.plan === 'string' && r.filePath && canon(String(r.filePath)) === canon(page)) found = { text: r.plan, at: i, entries };
  }
  return found;
}

/** The hub's run script: the launch folder's own file, where its content is the live copy's, so a script changed in a working copy launches nothing. @returns {string} its path, or ''. */
function runScript(p) {
  const mine = join(resolve(process.env.CLAUDE_PROJECT_DIR || p.cwd || process.cwd()), 'plans', 'native', 'run-page.js');
  try { return readFileSync(mine, 'utf8') === readFileSync(join(HUB, 'plans', 'native', 'run-page.js'), 'utf8') ? mine : ''; } catch { return ''; }
}

/** Does a page directly under ~/.claude/plans/ stand as it was approved? @returns {object|null} the approval (`approvedPage`), or null. */
function approvedAsItStands(p, page) {
  if (dirname(page) !== join(homedir(), '.claude', 'plans')) return null;
  let now = '';
  try { now = readFileSync(page, 'utf8'); } catch { return null; }
  const ok = approvedPage(p, page);
  return ok && ok.text.trim() === now.trim() ? ok : null;
}

/**
 * Is the call one the top tier may make for the run of an approved page?
 * Outside plan mode: a Workflow call whose scriptPath is the hub's run script (`runScript`) and whose args.page is a page that stands as
 * it was approved; or an Agent call to a worker or a checker whose prompt is such a page's path, the word step and a number, where the
 * transcript holds, after that approval, a launch of the run script for the page. The script goes first, and the top tier sends a step
 * itself only where the script could not.
 * @param {object} p  the call.
 * @param {string|null} id  the model serving the main thread; a model below the top tier is not judged here.
 * @returns {boolean}
 */
function isRunSend(p, id) {
  if (!isTopTier(id) || /plan/i.test(String(p.permission_mode ?? ''))) return false;
  const tool = String(p.tool_name ?? '');
  const launched = (input) => launchedPageOf(p, input);
  if (tool === 'Workflow') { const page = launched(p.tool_input); return !!page && !!approvedAsItStands(p, page); }
  if (tool !== 'Agent') return false;
  const page = sentStepPage(p);
  if (!page) return false;
  const ok = approvedAsItStands(p, page);
  if (!ok) return false;
  return ok.entries.slice(ok.at + 1).some((e) => e?.type === 'assistant' && !e.isSidechain && !e.agentId && Array.isArray(e.message?.content)
    && e.message.content.some((b) => b?.type === 'tool_use' && b.name === 'Workflow' && launched(b.input) === page));
}

/**
 * Does the checker the session lists say what a walk is? Where the launch folder holds a checker's role of its own, that role is the one the
 * harness lists, and it decides alone; where it holds none, the hub's role at the user level is the one listed, and it decides.
 * A session whose checker was never told of a walk is not held to one.
 */
function roleWalks(root) {
  const own = join(root, '.claude', 'agents', 'checker.md');
  if (existsSync(own)) { try { return /\bthe word walk\b/.test(readFileSync(own, 'utf8')); } catch { return false; } }
  try { return /\bthe word walk\b/.test(readFileSync(join(agentsDir(), 'checker.md'), 'utf8')); } catch { return false; }
}

/**
 * HOLD 10: the button waits for a walk. On the main thread, in a repository whose checker's role says what a walk is, ExitPlanMode is refused until a
 * checker that changed nothing has answered CHECK PASS and the content id of the newest page under ~/.claude/plans/ as it stands, read by
 * the push guard's `checkerPassed`. The newest message the owner typed lifts it for that page where it carries the words without a walk.
 * @returns {string|null} the refusal, or null. An agent's call, a repository whose checker's role does not speak of a walk and a folder with no page pass; no latch is set.
 */
function holdWalk(p) {
  if (p.agent_id || String(p.tool_name ?? '') !== 'ExitPlanMode') return null;
  if (!roleWalks(resolve(process.env.CLAUDE_PROJECT_DIR || p.cwd || process.cwd()))) return null;
  const page = newestPage();
  if (!page) return null;
  const id = contentId(readFileSync(page));
  if (pushGuard.checkerPassed(p, id).ok) return null;
  if (/\bwithout a walk\b/i.test(lastTyped(p))) return null;
  return `THE PAGE HAS NOT BEEN WALKED: the button waits until a checker that changed nothing has walked the page as it stands and answered CHECK PASS with the page's content id, ${id}. `
    + `Send the checker with the words "${page} walk", put right every gap it names, and walk the page again after any change. `
    + 'Why: a page\'s writer does not find what its worker finds, and a defect met in the middle of a run costs a return. '
    + 'A typed message that carries the words without a walk lifts this for one page.';
}

const DECISION_TEXT = 'NO DECISION ON THIS PAGE: no typed message that ends with a go-word has come after the page\'s last write, so nothing has been decided on the page as it stands. Brief it: end this turn with one reply that says what the page does and why and asks nothing. The button passes once a typed message that ends with a go-word has come after the page\'s last write. Why: the decision is made on a brief of the page as it stands, and a go-word given before the page was written decided nothing about it.';

const BRIEF_TEXT = 'NO BRIEF BEFORE THIS BUTTON: no final reply has been written after the page\'s last write and before the go-word, so the go-word decided nothing about the page as it stands. Brief it: end this turn with one reply that says what the page does and why and asks nothing, a reply of text with no call of a tool in it, and wait for a typed message that ends with a go-word. The button passes once such a reply has been written after the page\'s last write and a typed message that ends with a go-word has come after it. Why: the decision is made on a brief of the page as it stands, and a go-word given with no brief written after the last write decided nothing about it.';

/**
 * Has the main thread written a brief since a page was written: a final reply, which is a reply of the main thread that holds text and no
 * call of a tool, written after `wrote` and before the go-word at index `last` was typed? Entries that share a message id are one reply.
 * An entry whose model reads `<synthetic>` is the harness's own words, as the refusal by a usage limit is, and is counted as no reply.
 * @returns {boolean}
 */
function briefedBetween(list, last, wrote) {
  const goAt = typedAt(list, last);
  const replies = new Map();
  list.forEach((e, i) => {
    // An entry whose model reads `<synthetic>` is the harness's own words, as a usage limit's refusal is, and is no reply of the session.
    if (e?.type !== 'assistant' || e.isSidechain || e.agentId || e.message?.model === '<synthetic>' || !Array.isArray(e.message?.content)) return;
    const key = e.message.id ?? `entry-${i}`;
    const r = replies.get(key) ?? { text: false, tool: false, at: NaN };
    for (const b of e.message.content) {
      if (b?.type === 'tool_use') r.tool = true;
      if (b?.type === 'text' && String(b.text ?? '').trim()) { if (!r.text) r.at = Date.parse(e.timestamp ?? ''); r.text = true; }
    }
    replies.set(key, r);
  });
  return [...replies.values()].some((r) => r.text && !r.tool && r.at > wrote && r.at < goAt);
}

/**
 * HOLD 11: a decision before the button. On the main thread ExitPlanMode is refused unless the newest typed message ends with a go-word and
 * was typed (as `typedAt` reads it) after the last write of the newest page under ~/.claude/plans/, and unless the main thread's record holds a
 * brief between the two: a final reply (text, no call of a tool) written after the page's last write and before that go-word was typed.
 * Nothing typed lifts it but such a go-word after such a reply.
 * @returns {string|null} the refusal, or null. An agent's call and a folder with no page pass; no latch is set.
 */
function holdDecision(p) {
  if (p.agent_id) return null;
  if (String(p.tool_name ?? '') !== 'ExitPlanMode') return null;
  const decided = newestPage();
  if (!decided) return null;
  const wrote = statSync(decided).mtimeMs;
  const list = tail.tailEntries(mainTranscript(p), 16 * 1024 * 1024);
  let last = -1;
  list.forEach((e, i) => { if (tail.isOwnerMessage(e)) last = i; });
  if (last < 0 || !endsWithGoWord(tail.textOf(list[last]))) return DECISION_TEXT;
  if (!(typedAt(list, last) > wrote)) return DECISION_TEXT;
  if (!briefedBetween(list, last, wrote)) return BRIEF_TEXT;
  return null;
}

/**
 * Run the holds on a call.
 * @returns {string|null} the first refusal. A hold that throws is set aside, one line goes to the error output and the call passes it.
 */
function holds(p) {
  for (const [key, name, hold] of [['read', 'the read hold', holdRead], ['word', 'the typed word hold', holdWord], ['latch', 'the latch hold', holdLatch], ['cd', 'the change of directory hold', holdCd], ['files', 'the page\'s files hold', holdFiles], ['connector', 'the connector hold', holdConnector], ['manager', 'the manager hold', holdManager], ['readers', 'the readers hold', holdReaders], ['plan', 'the plan file hold', holdPlan], ['drawn', 'the drawn page hold', holdDrawn],['eject', 'the eject hold', holdEject], ['walk', 'the walk hold', holdWalk], ['decision', 'the decision hold', holdDecision], ['send', 'the send hold', holdSend], ['runtier', 'the run tier hold', holdRunTier], ['sendtier', 'the send tier hold', holdSendTier]]) {
    try {
      if (process.env.HOOK_DISPATCH_THROW === key) throw new Error('planted fault');
      const why = hold(p);
      if (why) return why;
    } catch (e) {
      process.stderr.write(`hook-dispatch.mjs: ${name} failed and let the call pass: ${e?.message ?? e}\n`);
    }
  }
  return null;
}

/**
 * Each repository's own hooks for an event: the walk over the repositories beside and beneath the launch folder (`reposUnder`), each
 * one's `.claude/settings.json`, `matches` and `run`, with the shared shims plan-guard.sh and stop-guard.sh replaced by this folder's
 * plan-guard.mjs and stop-guard.mjs, each run once.
 * @returns {number} 2 when a hook refuses (its reason is written to the error output), else 0; what a hook prints at a start or a
 *   prompt is written to the output.
 */
function repoHooks(event, raw, p, ran = new Set(), onRefuse = null) {
  if (NO_REPO_HOOKS.has(event)) return 0;
  const root = resolve(process.env.CLAUDE_PROJECT_DIR || p.cwd || process.cwd());
  const printed = [];
  for (const repo of reposUnder(root)) {
    let s = {};
    try { s = JSON.parse(readFileSync(join(repo, '.claude', 'settings.json'), 'utf8')); } catch { continue; }
    for (const g of s.hooks?.[event] ?? []) {
      if (!matches(event, g.matcher, p)) continue;
      for (const h of g.hooks ?? []) {
        if (h.type !== 'command' || !h.command) continue;
        const shim = basename(String(h.command).split(/\s+/)[0]);
        if (IDENT_SHIMS.has(shim) && idInLaunchResult(p)) continue;
        let command = h.command;
        if (SHARED_SHIMS.has(shim)) {
          if (ran.has(shim)) continue;
          ran.add(shim);
          command = `node "${join(HUB, shim.replace(/\.sh$/, '.mjs'))}"`;
        }
        const o = run(command, raw, repo, h.timeout ?? 60);
        if (o.deny) { process.stderr.write(o.reason + '\n'); if (onRefuse) onRefuse(o.reason); return 2; }
        if (o.out.trim() && (event === 'SessionStart' || event === 'UserPromptSubmit')) printed.push(o.out.trim());
      }
    }
  }
  if (printed.length) process.stdout.write(printed.join('\n\n') + '\n');
  return 0;
}

/** The one line that brings the installed copy forward from the remote's main: it passes where the dispatcher itself has failed. */
const pullLine = () => `git -C ${join(homedir(), '.claude', 'hub')} pull --ff-only origin main`;

/**
 * The answer where the handling of a call before a tool runs threw outside a hold: the hub's own code failed.
 * It prints one line that opens THE DISPATCHER FAILED and refuses the call where its tool is not a read. Four things pass: a tool of `READS`, TaskStop, an agent's own return
 * (`AGENT_RETURN`) and the one Bash line that is `pullLine` with nothing joined to it. No latch is written, for the main thread or for an agent.
 * @returns {number} 2 for a refusal, 0 for a call that passes.
 */
export function dispatcherFailure(p, e) {
  const tool = String(p?.tool_name ?? '');
  const pull = pullLine();
  process.stderr.write(`THE DISPATCHER FAILED: ${norm(e?.message ?? e)}. The hub's own code failed while this call was judged, so only reads pass until it is mended: a read, TaskStop, an agent's own return and the one line ${pull} pass. `
    + 'A fix or a revert landed on the hub\'s main is taken in by that one line, and the running page says the rest. Why: a fault of the hub\'s own code must neither let every call through nor leave the session unable to mend it. Nothing is latched.\n');
  if (READS.has(tool) || tool === 'TaskStop' || (p?.agent_id && AGENT_RETURN.test(tool))) return 0;
  if (tool === 'Bash' && String(p?.tool_input?.command ?? '').trim() === pull) return 0;
  return 2;
}

/**
 * One event.
 * @returns {Promise<number>} the exit code: 2 for a refusal, 0 otherwise.
 */
async function main(event, raw, p) {
  if (!EVENTS.includes(event)) return 0;
  // Every child started below is told the launch folder.
  process.env.HUB_LAUNCH_DIR = process.env.CLAUDE_PROJECT_DIR ?? '';
  if (event === 'PreToolUse' && process.env.HOOK_DISPATCH_THROW === 'main') throw new Error('planted fault');
  if (event === 'PreToolUse') {
    const tool = String(p.tool_name ?? '');
    if (tool === 'AskUserQuestion') {
      const why = 'CHOICE POPUP REFUSED (Doctrine §0): AskUserQuestion is refused in every repository. Ask in plain text, and only a choice that is the owner\'s.';
      process.stderr.write(why + '\n');
      latchAfter(p, why);
      return 2;
    }
    recordEject(p);
    const o = run(`node "${join(HUB, 'push-guard.mjs')}"`, raw, resolve(process.env.CLAUDE_PROJECT_DIR || process.cwd()));
    if (o.deny) { process.stderr.write(o.reason + '\n'); latchAfter(p, o.reason); return 2; }
    if (o.status !== 0 && !READS.has(tool)) {
      process.stderr.write(`push-guard.mjs did not run cleanly (${o.error ?? `exit ${o.status}`}); only reads run until it is fixed.\n`);
      return 2;
    }
    const held = holds(p);
    if (held) {
      process.stderr.write(held + '\n');
      if (p.agent_id && held !== noLatchRefusal) latchAfter(p, held);
      return 2;
    }
    // Before a send of an agent or a workflow passes, the typed messages the tail holds are filed, so that a checker reads every one typed up to its send.
    if (!p.agent_id && NEW_STARTS.has(tool)) {
      try { keepTypedMessages(p); } catch (e) { process.stderr.write(`hook-dispatch.mjs: the typed messages were not kept current: ${e?.message ?? e}\n`); }
    }
    return repoHooks(event, raw, p, new Set(), (why) => latchAfter(p, why));
  }
  if (event === 'Stop' && !p.agent_id) {
    // The stop guard runs once, from this folder, whether or not a repository carries a shim for it; the shim is then marked as run.
    const s = run(`node "${join(HUB, 'stop-guard.mjs')}"`, raw, resolve(process.env.CLAUDE_PROJECT_DIR || p.cwd || process.cwd()));
    if (s.deny) { process.stderr.write(s.reason + '\n'); return 2; }
    if (s.status !== 0) process.stderr.write(`hook-dispatch.mjs: stop-guard.mjs did not run cleanly (${s.error ?? `exit ${s.status}`}); the stop goes on.\n`);
    return repoHooks(event, raw, p, new Set(['stop-guard.sh']));
  }
  if (event === 'SessionStart' && !p.agent_id) {
    const root = resolve(process.env.CLAUDE_PROJECT_DIR || p.cwd || process.cwd());
    let lines = [];
    try { lines = bringForward(p, { root }); } catch { /* the start prints without the lines */ }
    // The hub's roles are written at the user level at every start, after the copy is brought forward, so a session in any repository lists
    // the hub's own worker and checker. A failure refuses nothing and is one line.
    try { installRoles(); } catch (e) { process.stderr.write(`hook-dispatch.mjs: the roles were not written at the user level: ${e?.message ?? e}\n`); }
    for (const l of lines) process.stdout.write(`${l}\n`);
    process.stdout.write(`${PAGE_LINE}\n`);
    // A start that names the session's model records it, so that a session with no reply yet has its tier on record.
    if (typeof p.model === 'string' && p.model.trim()) {
      try { recordSwitch(p, p.model, '', 'start'); } catch (e) { process.stderr.write(`hook-dispatch.mjs: the model of the start was not recorded: ${e?.message ?? e}\n`); }
    }
    try { const serving = servingLine(p); if (serving) process.stdout.write(`${serving}\n`); } catch { /* the start prints without the line */ }
    if (p.source === 'startup' || p.source === 'resume') {
      try { const limit = limitLine(p); if (limit) process.stdout.write(`${limit}\n`); } catch { /* the start prints without the line */ }
    }
    try { const more = moreThanOneRepoLine(p, root); if (more) process.stdout.write(`${more}\n`); } catch { /* the start prints without the line */ }
    // The typed messages are filed at every start: the file is written whole only where it is not there, and otherwise added to. A file that cannot be written refuses nothing: the start says so, in one line.
    try {
      const filed = fileTypedMessages(p);
      if (filed.ok) { if (p.source === 'compact') process.stdout.write(`TYPED MESSAGES FILED: ${filed.file} holds the ${filed.count} typed message${filed.count === 1 ? '' : 's'} of this session, whole and in order. After a compaction the main thread may only read until it has been read whole.\n`); }
      else if (!filed.skipped) process.stdout.write(`TYPED MESSAGES NOT FILED: ${filed.why}. Nothing is refused for it.\n`);
    } catch (e) { process.stdout.write(`TYPED MESSAGES NOT FILED: ${e?.message ?? e}. Nothing is refused for it.\n`); }
    // A run that the restart of the container ended is named, so that its reports are read and it is launched again. Nothing is printed where none is counted.
    try { const ended = runWithNoEndLine(p); if (ended) process.stdout.write(`${ended}\n`); } catch { /* the start prints without the line */ }
  }
  if (event === 'PreModelSwitch') {
    // Before a switch the session is shown what it does, as one message, and nothing is held and no decision is given.
    if (p.agent_id || !String(p.to_model ?? '').trim()) return 0;
    let entries = [];
    try { entries = tail.tailEntries(mainTranscript(p), 2 * 1024 * 1024); } catch { /* the message is made without the thread */ }
    process.stdout.write(`${JSON.stringify({ systemMessage: beforeSwitchMessage(p, entries) })}\n`);
    return 0;
  }
  if (event === 'PostModelSwitch') {
    // After a switch the record is written and the session is told its tier; a payload that names no model prints and writes nothing.
    const to = String(p.to_model ?? '').trim();
    if (p.agent_id || !to) return 0;
    try { recordSwitch(p, to, p.from_model, p.source); } catch (e) { process.stderr.write(`hook-dispatch.mjs: the switch was not recorded: ${e?.message ?? e}\n`); }
    process.stdout.write(`${tierToldLine(to, p.from_model, p.source)}\n`);
    return 0;
  }
  if (event === 'UserPromptSubmit') {
    process.stdout.write(`${PAGE_LINE}\n`);
    if (!p.agent_id) { try { const serving = servingLine(p); if (serving) process.stdout.write(`${serving}\n`); } catch { /* the message is answered without the line */ } }
    if (!p.agent_id) { try { const limit = limitLine(p); if (limit) process.stdout.write(`${limit}\n`); } catch { /* the message is answered without the line */ } }
    // A typed message the queue passed over is printed once, whole, at the next prompt. A record that cannot be read finds none and prints nothing.
    let passedNow = [];
    if (!p.agent_id) {
      try { passedNow = freshPassedOver(p); for (const m of passedNow) process.stdout.write(`${passedOverBlock(m)}\n`); } catch { passedNow = []; }
    }
    // The message this prompt carries is added to the file of the typed messages, and so is each message the queue passed over. A file that cannot be kept current refuses nothing and prints nothing.
    if (!p.agent_id) {
      try { keepTypedMessages(p, typeof p.prompt === 'string' ? p.prompt : null); } catch (e) { process.stderr.write(`hook-dispatch.mjs: the typed messages were not kept current: ${e?.message ?? e}\n`); }
      for (const m of passedNow) filePassedOver(p, m);
    }
  }
  return repoHooks(event, raw, p);
}

if (process.argv[1] && process.argv[1].endsWith('hook-dispatch.mjs')) {
  const event = process.argv[2];
  if (event === '--install') { console.log(`hook-dispatch: wired ${EVENTS.join(', ')} in ${install()}`); process.exit(0); }
  let raw = '';
  try { raw = readFileSync(0, 'utf8'); } catch { /* no payload */ }
  let p = {};
  try { p = JSON.parse(raw); } catch { /* treated as empty */ }
  if (!p || typeof p !== 'object') p = {};
  main(event, raw, p).then((code) => process.exit(code), (e) => {
    // A failure of the handling of a call before a tool runs is told and refuses what is not a read; at any other event it is printed and the event goes on.
    if (event === 'PreToolUse') process.exit(dispatcherFailure(p, e));
    process.stderr.write(`hook-dispatch.mjs: ${e?.message ?? e}\n`);
    process.exit(0);
  });
}
