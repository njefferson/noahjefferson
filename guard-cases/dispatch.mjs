// Cases and plants of the small dispatcher (hook-dispatch.mjs) and of the four shells other repositories call by their paths: plan-guard.mjs,
// stop-guard.mjs, session-brief.mjs and plan-scope-check.mjs. The shape is shape.mjs. Every case runs the real files from `dir`; every
// repository, home, launch folder and transcript is written under a temporary folder from `h`, and nothing is written into the checkout.
import { spawnSync } from 'node:child_process';
import { appendFileSync, copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const pageLine = (hub) => `HOW WORK GOES HERE: the short page, ${hub}/plans/native/page.md. The procedures and the roles are files under ${hub}/plans/native/skills and ${hub}/plans/native/roles. The push guard and the check before a push hold every push of staging and main, and the choice popup is refused.`;
const said = (r) => `exit ${r.status}: ${r.stdout}${r.stderr}`.slice(0, 600);

/**
 * Run `node <hub>/hook-dispatch.mjs <event>` with a payload on its input, in a launch folder, under a home of its own.
 * The read at a start is set aside (HOOK_DISPATCH_READ_HOLD=off) unless a case turns it on: the transcripts of the other holds' cases hold no reads.
 */
function disp(h, hub, event, payload = {}, o = {}) {
  const launch = o.launch ?? h.tmp('dp-launch-');
  const env = { ...process.env, HOME: h.tmp('dp-home-'), CLAUDE_PROJECT_DIR: launch, HOOK_DISPATCH_READ_HOLD: 'off', ...(o.env ?? {}) };
  delete env.HUB_LAUNCH_DIR;
  return spawnSync('node', [join(hub, 'hook-dispatch.mjs'), ...(Array.isArray(event) ? event : [event])], {
    input: o.raw ?? JSON.stringify({ hook_event_name: event, cwd: launch, session_id: 'dp-session', ...payload }), encoding: 'utf8', timeout: 60000, env });
}

/** A launch folder holding one repository whose settings name the hooks given (by event). */
function planted(h, hooks, name = 'repo', launch = h.tmp('dp-launch-')) {
  const repo = join(launch, name);
  mkdirSync(join(repo, '.claude', 'hooks'), { recursive: true });
  spawnSync('git', ['init', '-q', repo], { timeout: 60000 });
  writeFileSync(join(repo, '.claude', 'settings.json'), JSON.stringify({ hooks }));
  return { launch, repo };
}
const script = (repo, file, body) => writeFileSync(join(repo, '.claude', 'hooks', file), `#!/bin/sh\n${body}\n`, { mode: 0o755 });
const shim = (file) => ({ type: 'command', command: `$CLAUDE_PROJECT_DIR/.claude/hooks/${file}` });

/** A folder holding the dispatcher and the push guard's files from `dir`, less the files named in `without`, and `extra` written beside them. */
function hubCopy(h, dir, without = [], extra = {}) {
  const out = h.tmp('dp-hub-');
  for (const f of ['hook-dispatch.mjs', 'push-guard.mjs', 'shell-words.mjs', 'agent-read.mjs', 'transcript-tail.mjs']) {
    if (!without.includes(f)) copyFileSync(join(dir, f), join(out, f));
  }
  for (const [f, text] of Object.entries(extra)) writeFileSync(join(out, f), text);
  return out;
}

/** A repository on main with two commits; `first` is the id of the older, `head` of the newer. */
function twoCommits(h) {
  const r = h.repo({ 'a.txt': 'one\n' });
  r.g('checkout', '-q', '-B', 'main');
  const first = r.g('rev-parse', 'HEAD').stdout.trim();
  r.write('a.txt', 'two\n');
  r.g('add', '-A');
  r.g('commit', '-q', '-m', 'second');
  return { dir: r.dir, first, head: r.g('rev-parse', 'HEAD').stdout.trim() };
}

/** A session transcript with one checker beside it whose hand-back opens with `first`. */
function sessionWith(h, first) {
  const tr = h.transcript([h.turn(0, 'Please push the finished work.')]);
  if (first === undefined) return tr;
  const subs = join(tr.slice(0, -'.jsonl'.length), 'subagents');
  mkdirSync(subs, { recursive: true });
  const body = [h.turn(1, 'Check the exact commit and change nothing.'), h.tool(2, 'c-b', 'Bash', { command: 'git status' }), h.result(3, 'c-b', 'clean'),
    h.tool(20, 'c-h', 'SubagentHandback', { message: `${first}\nThe second line says what was read.` }), h.result(21, 'c-h', 'Report delivered to your caller.')];
  writeFileSync(join(subs, 'agent-c1.jsonl'), body.map((e) => JSON.stringify(e)).join('\n') + '\n');
  writeFileSync(join(subs, 'agent-c1.meta.json'), JSON.stringify({ agentType: 'checker', description: 'Check the commit' }));
  return tr;
}

const bash = (command, cwd, tr) => ({ tool_name: 'Bash', tool_input: { command }, cwd, ...(tr ? { transcript_path: tr } : {}) });

// ---- the holds: a home, a latch folder and a launch folder of their own, and planted transcripts ----
const SCRATCH = '/tmp/claude-0/dp-proj/dp-session/scratchpad';
function world(h) {
  const home = h.tmp('dp-home-');
  const latch = h.tmp('dp-latch-');
  const launch = h.tmp('dp-launch-');
  const run = (hub, payload, env = {}, event = 'PreToolUse') => disp(h, hub, event, { session_id: 'dp-session', ...payload }, { launch, env: { HOME: home, REFUSAL_LATCH_DIR: latch, ...env } });
  return { home, latch, launch, run, plan: join(home, '.claude', 'plans', 'p.md'), scratch: `${SCRATCH}/n.txt`, repoFile: join(launch, 'repo', 'a.txt') };
}
/** An approval at the button as the transcript records it: the ExitPlanMode call and its result. */
const approval = (h, s, id) => [h.tool(s, id, 'ExitPlanMode', { plan: 'a plan' }), h.result(s + 1, id, 'User has approved your plan. You can now start coding. Start with updating your todo list if applicable')];
const typed = (h, s, text) => h.turn(s, text);
/** A reply of the main thread, as the transcript records it: an assistant entry with no agent id that carries the model's id. */
const modelReply = (h, s, model) => ({ type: 'assistant', timestamp: h.ts(s), message: { role: 'assistant', model, content: [{ type: 'text', text: 'Done.' }] } });
/** What a model command leaves: a user entry whose text holds "Set model to" and the id between backticks. */
const modelCommand = (h, s, id) => ({ type: 'user', timestamp: h.ts(s), message: { role: 'user', content: `<local-command-stdout>Set model to \`${id}\`</local-command-stdout>` } });
/** An agent's hand-back as the harness enqueues it: the words of an agent-message tag, "[Subagent hand-back]" inside it, on an entry that carries a human origin. */
const handBack = (h, s, text) => ({ type: 'user', timestamp: h.ts(s), origin: { kind: 'human' }, message: { role: 'user', content: `<agent-message from="worker-one">\n[Subagent hand-back] ${text}\n</agent-message>` } });
const call = (tool_name, tool_input, tr, extra = {}) => ({ tool_name, tool_input, ...(tr ? { transcript_path: tr } : {}), ...extra });
const held = (r, re) => r.status === 2 && re.test(r.stderr);
const passes = (r) => r.status === 0 && r.stdout === '' && r.stderr === '';
const gaveNoMessage = (r, words) => !new RegExp(words, 'i').test(r.stderr);

// ---- the brief before the button: a page under a planted home, a transcript, and the button pressed in plan mode ----
const BRIEF_BASE = Date.parse('2026-10-01T12:00:00Z');
const BRIEF = /^NO BRIEF BEFORE THIS BUTTON: no final reply has been written after the page's last write and before the go-word, so the go-word decided nothing about the page as it stands\. Brief it: end this turn with one reply that says what the page does and why and asks nothing, a reply of text with no call of a tool in it, and wait for a typed message that ends with a go-word\. The button passes once such a reply has been written after the page's last write and a typed message that ends with a go-word has come after it\. Why: the decision is made on a brief of the page as it stands, and a go-word given with no brief written after the last write decided nothing about it\.\n?$/;
/** A reply of the main thread: text only, unless `tool` is given, in which case it also holds a call of that tool; `id` gives it a message id. */
const briefReply = (h, s, o = {}) => ({ type: 'assistant', timestamp: h.ts(s), message: { role: 'assistant', ...(o.id ? { id: o.id } : {}), content: [...(o.text === false ? [] : [{ type: 'text', text: 'The page does one thing, for this reason.' }]), ...(o.tool ? [{ type: 'tool_use', id: `tu-${s}`, name: o.tool, input: {} }] : [])] } });
/**
 * The entry the harness writes where a usage limit refuses a request: an assistant entry of the model `<synthetic>` that holds the harness's words
 * and the reset in seconds, computed from a date written out; `agent` gives it an agent id, `reset: false` leaves the reset out.
 */
const LIMIT_RESET = Date.parse('2026-12-04T16:00:00Z') / 1000;
const limitRefusal = (h, s, o = {}) => ({ type: 'assistant', timestamp: h.ts(s), ...(o.agent ? { agentId: 'ag-limit' } : {}), message: { role: 'assistant', model: '<synthetic>', content: [{ type: 'text', text: 'planted limit words' }] }, apiError: 'usage_limit_reached', apiErrorParams: { rate_limit_info: { status: 'rejected', ...(o.reset === false ? {} : { resetsAt: LIMIT_RESET }), rateLimitType: 'five_hour' } } });
/** Press the button with a page under a planted home, written at `pageAt` seconds from the transcript's zero; `entries` is the main thread's record. */
function pressButton(h, dir, entries, o = {}) {
  const w = world(h);
  mkdirSync(join(w.home, '.claude', 'plans'), { recursive: true });
  writeFileSync(w.plan, '# A page\n\nOne step.\n');
  const at = new Date(BRIEF_BASE + (o.pageAt ?? -600) * 1000);
  utimesSync(w.plan, at, at);
  const tr = h.transcript(entries);
  const payload = call('ExitPlanMode', { plan: 'x' }, tr, { permission_mode: 'plan', ...(o.extra ?? {}) });
  if (o.app) {
    const app = planted(h, {}, 'app', h.tmp('dp-parent-'));
    const hub = hubCopy(h, dir);
    return { r: disp(h, hub, 'PreToolUse', { session_id: 'dp-alone', ...payload }, { launch: app.repo, env: { HOME: w.home, REFUSAL_LATCH_DIR: w.latch } }), w };
  }
  return { r: w.run(dir, payload), w };
}

// ---- the read at a start: a hub copy with three planted pages, and the Read results the harness records ----
const STANDING = ['plans/native/page.md', 'doctrine/never.md', 'doctrine/hub.md'];
const PROCEDURE = 'plans/native/skills/piece-of-work/SKILL.md';
const PAGE_LINES = { 'plans/native/page.md': 4, 'doctrine/never.md': 6, 'doctrine/hub.md': 9, [PROCEDURE]: 5 };
const pageRows = (rel) => Array.from({ length: PAGE_LINES[rel] }, (_, k) => `${rel} planted line ${k + 1}`);
/** A copy of the hub's dispatcher files with the three standing pages planted in it, each ending in a newline. */
function pagedHub(h, dir) {
  const hub = hubCopy(h, dir);
  for (const rel of STANDING) { mkdirSync(join(hub, rel, '..'), { recursive: true }); writeFileSync(join(hub, rel), pageRows(rel).join('\n') + '\n'); }
  return hub;
}
/** A copy of the hub's dispatcher files with the three standing pages and the piece-of-work procedure planted in it. */
function drawnHub(h, dir) {
  const hub = pagedHub(h, dir);
  mkdirSync(join(hub, PROCEDURE, '..'), { recursive: true });
  writeFileSync(join(hub, PROCEDURE), pageRows(PROCEDURE).join('\n') + '\n');
  return hub;
}
/** A planted world and a planted hub that holds the procedure, as `{ w, hub }`. */
const drawnWorld = (h, dir) => ({ w: world(h), hub: drawnHub(h, dir) });
/**
 * A Read call and its result as the harness records them: lines `from` to `to` of a page whose total the harness counts as one more than
 * its lines of text (the empty text after the final newline). `form` is 'file' for the harness's own record, 'text' for line numbers in the text only.
 */
function readOf(h, s, id, file, rel, from, to, { form = 'file', total, isError = false } = {}) {
  const rows = [...pageRows(rel), ''];
  const raw = rows.slice(from - 1, to).join('\n');
  const text = rows.slice(from - 1, to).map((l, k) => `${from + k}\t${l}`).join('\n');
  const rec = { ...h.result(s + 1, id, text, isError) };
  if (form === 'file') rec.toolUseResult = { type: 'text', file: { filePath: file, content: raw, numLines: to - from + 1, startLine: from, totalLines: total ?? rows.length } };
  return [h.tool(s, id, 'Read', { file_path: file }), rec];
}
/** The whole of one page read in one call. */
const readAll = (h, s, id, hub, rel, o) => readOf(h, s, id, join(hub, rel), rel, 1, PAGE_LINES[rel] + 1, o);
/** All three pages read whole, from the step number `s`. */
const readAllThree = (h, s, hub, o) => STANDING.flatMap((rel, k) => readAll(h, s + k * 2, `rd${s}-${k}`, hub, rel, o));
// ---- a typed message still waiting in the queue, as the harness records it ----
const enqueue = (h, s, text) => ({ type: 'queue-operation', operation: 'enqueue', timestamp: h.ts(s), content: text });
const dequeue = (h, s) => ({ type: 'queue-operation', operation: 'dequeue', timestamp: h.ts(s) });
const removed = (h, s, text) => ({ type: 'queue-operation', operation: 'remove', timestamp: h.ts(s), content: text, reason: 'absorbed_mid_turn' });
/** A queued message delivered between tool calls, as the attachment the harness writes. */
const absorbed = (h, s, text) => ({ type: 'attachment', timestamp: h.ts(s), attachment: { type: 'queued_command', prompt: text, commandMode: 'prompt', origin: { kind: 'human' }, timestamp: h.ts(s) } });
const reading = (w, hub, payload) => w.run(hub, payload, { HOOK_DISPATCH_READ_HOLD: 'on' });
const compaction = (h, s) => [{ type: 'system', subtype: 'compact_boundary', timestamp: h.ts(s) }, { type: 'user', timestamp: h.ts(s + 1), isCompactSummary: true, message: { role: 'user', content: 'This session is being continued from a previous conversation. Summary: planted.' } }];

// ---- the typed messages of the session, filed at every start: whole only where the file is not there, and otherwise only added to (fileTypedMessages in hook-dispatch.mjs) ----
const RECALL_FIRST = 'Every message typed in this session, whole and in order, for this session to read. It is not copied into any repository.';
const RECALL_WHY = 'Why: a summary loses the intent, and the typed messages are where it is.';
const RECALL_LINES = ['Planted typed messages file', '', '## 1. Oct 1, 05:00', '', 'planted words'];
/** Where the dispatcher files the typed messages of a session whose record is `record`, when the temp folder is `tmpRoot`. */
const recallPath = (tmpRoot, record, sid = 'dp-session') => join(tmpRoot, `claude-${process.getuid()}`, basename(dirname(record)), sid, 'scratchpad', 'recall', 'typed-messages.md');
/**
 * A session record in a project folder of its own, so that the file of the typed messages has a path known beforehand. `build(file)` returns
 * the entries, and `file` is that path. Where `filed` is true the file is written there with `lines`, as a start would have left it.
 */
function recallSession(h, tmpRoot, build, { filed = true, lines = RECALL_LINES, sid = 'dp-session' } = {}) {
  const record = join(h.tmp('dp-proj-'), 't.jsonl');
  const file = recallPath(tmpRoot, record, sid);
  writeFileSync(record, build(file).map((e) => JSON.stringify(e)).join('\n') + '\n');
  if (filed) { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, lines.join('\n') + '\n'); }
  return { record, file };
}
/** A Read call of a file whose text is `lines` and its result as the harness records them: lines `from` to `to` of a file whose total is one more than its lines. */
function readFileOf(h, s, id, file, lines, { from = 1, to = lines.length + 1 } = {}) {
  const rows = [...lines, ''];
  const raw = rows.slice(from - 1, to).join('\n');
  const text = rows.slice(from - 1, to).map((l, k) => `${from + k}\t${l}`).join('\n');
  return [h.tool(s, id, 'Read', { file_path: file }), { ...h.result(s + 1, id, text), toolUseResult: { type: 'text', file: { filePath: file, content: raw, numLines: to - from + 1, startLine: from, totalLines: rows.length } } }];
}
const readingIn = (w, hub, payload, tmpRoot) => w.run(hub, payload, { HOOK_DISPATCH_READ_HOLD: 'on', TMPDIR: tmpRoot });

// ---- an agent's own record and the page it was sent (kept to the page) ----
// A planted page whose part headed Files this page may change names one file and one folder, and a page that holds no such part.
const FILES_PAGE = '# A page\n\n## Files this page may change\n\n```\nsrc/one.txt\nlib/\n```\n\n## Steps\n\n1. One.\n';
const BARE_PAGE = '# A page\n\n## Steps\n\n1. One.\n';
/** The page file of a planted world, written under its home's plans folder. */
function plantPage(w, text = FILES_PAGE) {
  mkdirSync(dirname(w.plan), { recursive: true });
  writeFileSync(w.plan, text);
  return w.plan;
}
/** A git repository named `name` directly under a folder, and its path. */
function plantRepo(parent, name = 'repo') {
  const repo = join(parent, name);
  mkdirSync(repo, { recursive: true });
  spawnSync('git', ['init', '-q', repo], { timeout: 60000 });
  return repo;
}
/**
 * An agent's own record beside the main thread's record `tr`, in one of the two shapes the harness writes. 'sent': the agent the main thread sent,
 * in `subagents/`, whose first message is the words it was sent. 'run': an agent of the run script, in a folder of its run under
 * `subagents/workflows/`, with the harness's relay of the typed request and its note on a computed task, whose last line is the words, set in
 * by two spaces, and a journal beside it that is no agent's record. A null `words` writes no record.
 * @returns {string} the path of the agent's record, whether or not it was written.
 */
function plantAgent(h, tr, id, shape, words) {
  const base = tr.slice(0, -'.jsonl'.length);
  const dir = shape === 'run' ? join(base, 'subagents', 'workflows', 'wf_planted') : join(base, 'subagents');
  const file = join(dir, `agent-${id}.jsonl`);
  if (words === null) return file;
  mkdirSync(dir, { recursive: true });
  const opening = shape === 'run'
    ? [h.turn(0, 'Relay of the typed request.\n  Go'), h.turn(1, `Note on a computed task.\n  the script sent:\n  ${words}`)]
    : [h.turn(0, words)];
  const entries = [...opening, h.tool(5, `${id}-b`, 'Bash', { command: 'ls' }), h.result(6, `${id}-b`, 'listing')];
  writeFileSync(file, entries.map((e) => JSON.stringify(e)).join('\n') + '\n');
  if (shape === 'run') writeFileSync(join(dir, 'journal.jsonl'), '{"kind":"journal"}\n');
  return file;
}
/** An approval at the button as the transcript records it for a page: the call and its result, with the page's text and path. */
const approvedPageOf = (h, s, id, file, text) => [h.tool(s, id, 'ExitPlanMode', { plan: text }), { ...h.result(s + 1, id, 'User has approved your plan. You can now start coding. Start with updating your todo list if applicable'), toolUseResult: { plan: text, isAgent: false, filePath: file } }];
const GOOD_PAGE = '# A page\n\nOne step.\n';
/**
 * A page planted in a world's plans folder and the entries that approve it, which go at the head of a case's entries so that the approval comes
 * before every message the case types. A case about another hold that sends an agent makes its send a step of this page (`stepSend`), which the send hold passes.
 */
function pageApproved(h, w) {
  mkdirSync(dirname(w.plan), { recursive: true });
  writeFileSync(w.plan, GOOD_PAGE);
  return approvedPageOf(h, -10, 'pg-ap', w.plan, GOOD_PAGE);
}
/** A main-thread send of a worker to step 1 of the world's planted page. */
const stepSend = (w, tr, extra = {}) => call('Agent', { description: 'x', subagent_type: 'worker', prompt: `${w.plan} step 1` }, tr, extra);
/**
 * An agent that was sent a planted page whose part names the world's plan file, run from a launch folder that is the home's `.claude` folder made
 * a repository, so that the page's files hold passes its write of the plan file and the hold a case is about is the one that judges it.
 * @returns {function} `(tool, input, extra, env)` runs one call of the agent through the dispatcher in `hub`.
 */
function planWriter(h, hub, w, tr, id = 'ag1') {
  const claude = plantRepo(w.home, '.claude');
  plantPage(w, '# A page\n\n## Files this page may change\n\n```\nplans/p.md\n```\n');
  plantAgent(h, tr, id, 'sent', `${w.plan} step 1`);
  return (tool, input, extra = {}, env = {}) => disp(h, hub, 'PreToolUse', { session_id: 'dp-session', ...call(tool, input, tr, { agent_id: id, ...extra }) }, { launch: claude, env: { HOME: w.home, REFUSAL_LATCH_DIR: w.latch, ...env } });
}

export const cases = [
  {
    name: 'dispatch: a main-thread Bash read passes with nothing printed, and the choice popup is refused',
    guards: ['dp_pass_through', 'dp_popup'],
    run(m, dir, h) {
      const read = disp(h, dir, 'PreToolUse', bash('git status', dir));
      const popup = disp(h, dir, 'PreToolUse', { tool_name: 'AskUserQuestion', tool_input: { questions: [] } });
      return h.assertAll([
        ['a read exits 0 and prints nothing', read.status === 0 && read.stdout === '' && read.stderr === '', said(read)],
        ['the choice popup is refused with exit 2 and the words', popup.status === 2 && /CHOICE POPUP REFUSED/.test(popup.stderr), said(popup)],
      ]);
    },
  },
  {
    name: 'dispatch: it returns the push guard\'s refusal of a push to another branch and of a push of staging with no checker\'s pass, and lets a push of main through when an agent\'s transcript holds the pass of that exact commit',
    guards: ['dp_push_refusal'],
    run(m, dir, h) {
      const r = twoCommits(h);
      // The pushes come from a worker: the main thread's own push is refused by the manager hold, which the cases of hold 3 test.
      const push = (command, tr) => disp(h, dir, 'PreToolUse', { ...bash(command, r.dir, tr), agent_id: 'push-worker' });
      const other = push('git push origin claude/work', sessionWith(h));
      const staging = push('git push origin HEAD:staging', sessionWith(h));
      const older = push('git push origin main', sessionWith(h, `CHECK PASS ${r.first}`));
      const passed = push('git push origin main', sessionWith(h, `CHECK PASS ${r.head}`));
      return h.assertAll([
        ['a push to another branch is refused with the branch rule', other.status === 2 && /PUSH GATE: .*Only staging and main reach a remote/.test(other.stderr), said(other)],
        ['a push of staging with no pass is refused by the check', staging.status === 2 && /PUSH GATE: PUSH CHECK: /.test(staging.stderr), said(staging)],
        ['a pass for the older commit is no pass', older.status === 2 && /PUSH CHECK/.test(older.stderr), said(older)],
        ['a push of main with the pass of that exact commit goes through and prints nothing', passed.status === 0 && passed.stdout === '' && passed.stderr === '', said(passed)],
      ]);
    },
  },
  {
    name: 'dispatch: when the push guard cannot be loaded a tool that is not a read is refused with the words, and a read still passes',
    guards: ['dp_unclean'],
    run(m, dir, h) {
      const hub = hubCopy(h, dir, ['shell-words.mjs']);
      const bashCall = disp(h, hub, 'PreToolUse', bash('git status', dir));
      const edit = disp(h, hub, 'PreToolUse', { tool_name: 'Write', tool_input: { file_path: '/x', content: 'y' } });
      const read = disp(h, hub, 'PreToolUse', { tool_name: 'Read', tool_input: { file_path: '/x' } });
      return h.assertAll([
        ['a Bash call is refused and the words say push-guard.mjs did not run cleanly', bashCall.status === 2 && /push-guard\.mjs did not run cleanly .*only reads run until it is fixed/.test(bashCall.stderr), said(bashCall)],
        ['a Write is refused', edit.status === 2, said(edit)],
        ['a Read passes', read.status === 0 && read.stdout === '', said(read)],
      ]);
    },
  },
  {
    name: 'dispatch: it prints the one line at a prompt and at a main-thread start, and prints nothing at an agent\'s start',
    guards: ['dp_page_prompt', 'dp_page_start', 'dp_start_main_only'],
    run(m, dir, h) {
      const prompt = disp(h, dir, 'UserPromptSubmit', { prompt: 'Hello' });
      const start = disp(h, dir, 'SessionStart', { source: 'startup' });
      const compact = disp(h, dir, 'SessionStart', { source: 'compact' });
      const agent = disp(h, dir, 'SessionStart', { source: 'startup', agent_id: 'a1' });
      const line = `${pageLine(dir)}\n`;
      return h.assertAll([
        ['a prompt prints the one line and nothing else', prompt.status === 0 && prompt.stdout === line, said(prompt)],
        ['a start prints the one line and nothing else when no hub copy stands by', start.status === 0 && start.stdout === line, said(start)],
        ['a compaction start prints the one line', compact.status === 0 && compact.stdout === line, said(compact)],
        ['an agent\'s start prints nothing', agent.status === 0 && agent.stdout === '', said(agent)],
      ]);
    },
  },
  {
    name: 'dispatch: at a start it brings a planted hub checkout beneath the launch folder forward and prints its line before the one line, and at a compaction it leaves it',
    guards: ['dp_bring_merge', 'dp_bring_source'],
    run(m, dir, h) {
      const work = h.repo({ 'DOCTRINE.md': 'planted\n', 'hook-dispatch.mjs': 'planted\n' }, 'origin-hub');
      work.g('checkout', '-q', '-B', 'main');
      const launch = h.tmp('dp-launch-');
      const clone = join(launch, 'hubcopy');
      spawnSync('git', ['clone', '-q', work.dir, clone], { timeout: 60000 });
      work.write('a.txt', 'a later commit\n');
      work.stage();
      work.g('commit', '-q', '-m', 'a later commit on main');
      const head = work.g('rev-parse', 'HEAD').stdout.trim();
      const cloneHead = () => spawnSync('git', ['-C', clone, 'rev-parse', 'HEAD'], { encoding: 'utf8', timeout: 60000 }).stdout.trim();
      const before = cloneHead();
      const compact = disp(h, dir, 'SessionStart', { source: 'compact' }, { launch });
      const afterCompact = cloneHead();
      const start = disp(h, dir, 'SessionStart', { source: 'startup' }, { launch });
      const lines = start.stdout.split('\n');
      return h.assertAll([
        ['the clone was behind', before !== head, before],
        ['a compaction start brings nothing forward', afterCompact === before && !/HUB COPY/.test(compact.stdout), said(compact)],
        ['a startup brings the clone forward to the remote\'s main', cloneHead() === head, said(start)],
        ['its line says so, by one commit with its subject', /^HUB COPY \(the hub checkout .*hubcopy\): brought forward by 1 commit: a later commit on main\.$/.test(lines[0]), start.stdout],
        ['the one line follows it', lines[1] === pageLine(dir), start.stdout],
      ]);
    },
  },
  {
    name: 'dispatch: the seconds each git call of the start is given is a value bringForward takes, and one second ends a planted fetch that sleeps for six',
    guards: ['dp_bring_limit', 'dp_bring_default'],
    async run(m, dir, h) {
      const work = h.repo({ 'DOCTRINE.md': 'planted\n', 'hook-dispatch.mjs': 'planted\n' }, 'origin-hub');
      work.g('checkout', '-q', '-B', 'main');
      const clone = join(h.tmp('dp-launch-'), 'hubcopy');
      spawnSync('git', ['clone', '-q', work.dir, clone], { timeout: 60000 });
      const realGit = spawnSync('sh', ['-c', 'command -v git'], { encoding: 'utf8', timeout: 60000 }).stdout.trim();
      const bin = h.tmp('dp-bin-');
      writeFileSync(join(bin, 'git'), `#!/bin/sh\nfor a in "$@"; do\n  if [ "$a" = fetch ]; then exec sleep 6; fi\ndone\nexec ${realGit} "$@"\n`, { mode: 0o755 });
      const mod = await import(`${pathToFileURL(join(dir, 'hook-dispatch.mjs')).href}?v=${Math.random()}`);
      const savedPath = process.env.PATH;
      let lines = [];
      let took = Infinity;
      try {
        process.env.PATH = `${bin}:${savedPath}`;
        const t0 = Date.now();
        lines = mod.bringForward({ source: 'startup' }, { copy: clone, repos: [], seconds: 1 });
        took = Date.now() - t0;
      } finally { process.env.PATH = savedPath; }
      return h.assertAll([
        ['the planted fetch was ended at the one second given, long before its six', took < 4500, `took ${took} ms`],
        ['the start printed the line for a failed fetch and no other', lines.length === 1 && /^HUB COPY \(the gates' copy\): left as it stands, the fetch failed\.$/.test(lines[0]), JSON.stringify(lines)],
        ['the function states the default of twenty seconds a call and gives the limit to the call', /const seconds = opts\.seconds \?\? 20;/.test(readFileSync(join(dir, 'hook-dispatch.mjs'), 'utf8')) && /timeout: seconds \* 1000/.test(readFileSync(join(dir, 'hook-dispatch.mjs'), 'utf8')), 'source'],
      ]);
    },
  },
  {
    name: 'dispatch: it runs a planted repository\'s own start and prompt hooks and prints what they print, in a start after the one line',
    guards: ['dp_repo_print'],
    run(m, dir, h) {
      const { launch, repo } = planted(h, {
        SessionStart: [{ matcher: '', hooks: [shim('start.sh')] }],
        UserPromptSubmit: [{ matcher: '', hooks: [shim('prompt.sh')] }],
        PostToolUse: [{ matcher: '', hooks: [shim('post.sh')] }],
      });
      script(repo, 'start.sh', 'echo "the repository start line"');
      script(repo, 'prompt.sh', 'echo "the repository prompt line"');
      script(repo, 'post.sh', 'echo "printed after a tool"');
      const start = disp(h, dir, 'SessionStart', { source: 'startup' }, { launch });
      const prompt = disp(h, dir, 'UserPromptSubmit', { prompt: 'Hello' }, { launch });
      const post = disp(h, dir, 'PostToolUse', { tool_name: 'Bash', tool_input: { command: 'ls' } }, { launch });
      return h.assertAll([
        ['a start prints the one line, then the repository\'s line', start.stdout === `${pageLine(dir)}\nthe repository start line\n`, said(start)],
        ['a prompt prints the one line, then the repository\'s line', prompt.stdout === `${pageLine(dir)}\nthe repository prompt line\n`, said(prompt)],
        ['what a hook prints at another event is not printed', post.status === 0 && post.stdout === '', said(post)],
      ]);
    },
  },
  {
    name: 'dispatch: it returns a repository\'s own refusal, both when its hook exits 2 and when it prints a written deny',
    guards: ['dp_repo_refuse', 'dp_exit2', 'dp_json_deny'],
    run(m, dir, h) {
      const a = planted(h, { PreToolUse: [{ matcher: '.*', hooks: [shim('exit2.sh')] }] });
      script(a.repo, 'exit2.sh', 'echo "planted refusal by exit code" >&2\nexit 2');
      const b = planted(h, { PreToolUse: [{ matcher: '.*', hooks: [shim('deny.sh')] }] });
      script(b.repo, 'deny.sh', `echo '{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"planted written deny"}}'`);
      const c = planted(h, { PreToolUse: [{ matcher: '.*', hooks: [shim('quiet.sh')] }] });
      script(c.repo, 'quiet.sh', 'exit 0');
      const call = bash('git status', dir);
      const byCode = disp(h, dir, 'PreToolUse', call, { launch: a.launch });
      const byJson = disp(h, dir, 'PreToolUse', call, { launch: b.launch });
      const quiet = disp(h, dir, 'PreToolUse', call, { launch: c.launch });
      return h.assertAll([
        ['an exit 2 is returned as exit 2 with the hook\'s words', byCode.status === 2 && /planted refusal by exit code/.test(byCode.stderr), said(byCode)],
        ['a written deny is returned as exit 2 with its reason', byJson.status === 2 && /planted written deny/.test(byJson.stderr), said(byJson)],
        ['a hook that passes leaves the call through', quiet.status === 0 && quiet.stderr === '', said(quiet)],
      ]);
    },
  },
  {
    name: 'dispatch: where a repository\'s settings name the plan-guard.sh shim it runs this folder\'s plan-guard.mjs, once, however many times the settings name it',
    guards: ['dp_shim_swap', 'dp_shim_once'],
    run(m, dir, h) {
      const log = join(h.tmp('dp-log-'), 'runs.txt');
      const hub = hubCopy(h, dir, [], { 'plan-guard.mjs': `import { appendFileSync, readFileSync } from 'node:fs';\nreadFileSync(0);\nappendFileSync(${JSON.stringify(log)}, 'run\\n');\n` });
      const launch = h.tmp('dp-launch-');
      const hooks = { PreToolUse: [{ matcher: '.*', hooks: [shim('plan-guard.sh'), shim('plan-guard.sh')] }] };
      planted(h, hooks, 'one', launch);
      planted(h, hooks, 'two', launch);
      const r = disp(h, hub, 'PreToolUse', bash('git status', dir), { launch });
      const runs = existsSync(log) ? readFileSync(log, 'utf8').split('\n').filter(Boolean).length : 0;
      return h.assertAll([
        ['the call passes', r.status === 0, said(r)],
        ['this folder\'s plan-guard.mjs ran exactly once for four mentions of the shim', runs === 1, String(runs)],
      ]);
    },
  },
  {
    name: 'Q-HUB-349: the dispatcher hook loop skips the identifier shim of an app for the main thread TaskStop of an id a launch result printed and runs it for an id no result printed',
    guards: ['ident_skip_loop'],
    run(m, dir, h) {
      const launchResult = [h.tool(0, 'l1', 'Bash', { command: 'node long.mjs' }), h.result(1, 'l1', 'Command running in background with ID: bk7x3q9zd. Output is being written to a file.')];
      const stop = (id) => {
        const p = planted(h, { PreToolUse: [{ matcher: '.*', hooks: [shim('ident-guard.sh')] }] });
        script(p.repo, 'ident-guard.sh', 'echo "planted refusal from ident-guard.sh" >&2\nexit 2');
        return disp(h, dir, 'PreToolUse', { tool_name: 'TaskStop', tool_input: { task_id: id }, transcript_path: h.transcript([h.turn(0, 'Go.'), ...launchResult]) }, { launch: p.launch });
      };
      const printed = stop('bk7x3q9zd');
      const unprinted = stop('zz9zz9zz9');
      return h.assertAll([
        ['the shim is not run for an id the launch result printed', !/planted refusal from ident-guard\.sh/.test(printed.stderr) && printed.status === 0, said(printed)],
        ['the shim is run for an id no result printed, and refuses', unprinted.status === 2 && /planted refusal from ident-guard\.sh/.test(unprinted.stderr), said(unprinted)],
      ]);
    },
  },
  {
    name: 'dispatch: an event name it does not know exits 0 and runs nothing',
    guards: ['dp_unknown'],
    run(m, dir, h) {
      const p = planted(h, { NoSuchEvent: [{ matcher: '', hooks: [shim('refuse.sh')] }] });
      script(p.repo, 'refuse.sh', 'echo "ran for an unknown event" >&2\nexit 2');
      const r = disp(h, dir, 'NoSuchEvent', {}, { launch: p.launch });
      return h.assertAll([['it exits 0 with nothing printed', r.status === 0 && r.stdout === '' && r.stderr === '', said(r)]]);
    },
  },
  {
    name: 'dispatch: --install wires the nine events into a planted settings file, keeps a hook of another source, and does not double them on a second run',
    guards: ['dp_install_events', 'dp_install_dedupe'],
    run(m, dir, h) {
      const file = join(h.tmp('dp-settings-'), 'settings.json');
      writeFileSync(file, JSON.stringify({ hooks: { Stop: [{ matcher: '', hooks: [{ type: 'command', command: 'echo foreign' }] }] }, other: 1 }));
      const agents = h.tmp('dp-agents-');
      const go = () => spawnSync('node', [join(dir, 'hook-dispatch.mjs'), '--install'], { encoding: 'utf8', timeout: 60000, env: { ...process.env, HOOK_DISPATCH_SETTINGS_FILE: file, HOOK_DISPATCH_AGENTS_DIR: agents } });
      const first = go();
      const second = go();
      const s = JSON.parse(readFileSync(file, 'utf8'));
      const EVENTS = ['SessionStart', 'UserPromptSubmit', 'PreToolUse', 'PostToolUse', 'PostToolUseFailure', 'Stop', 'PreModelSwitch', 'PostModelSwitch', 'ConfigChange'];
      const ours = (ev) => (s.hooks[ev] ?? []).filter((g) => JSON.stringify(g).includes('hook-dispatch.mjs'));
      return h.assertAll([
        ['both runs exit 0', first.status === 0 && second.status === 0, said(first) + said(second)],
        ['each of the nine events holds the dispatcher exactly once after two runs', EVENTS.every((ev) => ours(ev).length === 1), JSON.stringify(EVENTS.map((ev) => [ev, ours(ev).length]))],
        ['the command names this folder\'s file and the event', ours('PreToolUse')[0]?.hooks?.[0]?.command === `node "${join(dir, 'hook-dispatch.mjs')}" PreToolUse`, JSON.stringify(ours('PreToolUse'))],
        ['a hook of another source and another key are kept', (s.hooks.Stop ?? []).some((g) => JSON.stringify(g).includes('echo foreign')) && s.other === 1, JSON.stringify(s.hooks.Stop)],
        ['the clear-context switch is written off', s.showClearContextOnPlanAccept === false, String(s.showClearContextOnPlanAccept)],
      ]);
    },
  },
  {
    name: 'shell plan-guard.mjs: it refuses the choice popup in the form the hook has always used, passes a Write in plan mode with nothing printed, and says in one line that the plan check is retired',
    guards: ['pgs_popup', 'pgs_plan_passes', 'pgs_check_line'],
    run(m, dir, h) {
      const run = (payload, args = []) => spawnSync('node', [join(dir, 'plan-guard.mjs'), ...args], { input: JSON.stringify(payload), encoding: 'utf8', timeout: 30000 });
      const popup = run({ tool_name: 'AskUserQuestion', tool_input: {}, permission_mode: 'default' });
      const popupPlan = run({ tool_name: 'AskUserQuestion', tool_input: {}, permission_mode: 'plan' });
      const write = run({ tool_name: 'Write', tool_input: { file_path: '/x', content: 'y' }, permission_mode: 'plan' });
      const exit = run({ tool_name: 'ExitPlanMode', tool_input: {}, permission_mode: 'plan' });
      const check = run({}, ['--check', '/some/plan.md']);
      let j = null;
      try { j = JSON.parse(popup.stdout); } catch { /* checked below */ }
      return h.assertAll([
        ['the popup is refused with exit 2 and a written deny that says to ask in plain text', popup.status === 2 && j?.hookSpecificOutput?.permissionDecision === 'deny' && /refused in every repository/.test(j.hookSpecificOutput.permissionDecisionReason) && /plain text/.test(j.hookSpecificOutput.permissionDecisionReason), said(popup)],
        ['it is refused in plan mode too', popupPlan.status === 2, said(popupPlan)],
        ['a Write in plan mode exits 0 and prints nothing', write.status === 0 && write.stdout === '' && write.stderr === '', said(write)],
        ['an ExitPlanMode call exits 0 and prints nothing', exit.status === 0 && exit.stdout === '', said(exit)],
        ['--check with a path prints one line saying the plan check is retired and exits 0', check.status === 0 && check.stdout.trim().split('\n').length === 1 && /plan check is retired/.test(check.stdout), said(check)],
      ]);
    },
  },
  {
    name: 'shell session-brief.mjs: it prints the heading, the branch lines and the one line, and nothing else',
    guards: ['sb_heading', 'sb_branch', 'sb_work', 'sb_page'],
    run(m, dir, h) {
      const r = h.repo({ '.branch-guard': 'work=staging\npromote=main\nescape=ALLOW_MAIN\n', 'a.txt': 'x\n' }, 'planted-app');
      r.g('checkout', '-q', '-B', 'staging');
      const out = spawnSync('node', [join(dir, 'session-brief.mjs'), '--repo', r.dir], { encoding: 'utf8', timeout: 30000 });
      const lines = out.stdout.split('\n').filter((l) => l !== '');
      return h.assertAll([
        ['it exits 0', out.status === 0, said(out)],
        ['the heading line names the repository', lines[0] === '=== session brief · planted-app ===', out.stdout],
        ['the branch line says which branch this is', lines[1] === "BRANCH: on 'staging'.", out.stdout],
        ['the next line says where work commits', lines[2] === "  Correct — work in this repo commits to 'staging'.", out.stdout],
        ['the one line closes it, with this folder as the hub', lines[3] === pageLine(dir), out.stdout],
        ['nothing else is printed', lines.length === 4, out.stdout],
      ]);
    },
  },
  {
    name: 'shell plan-scope-check.mjs: for any arguments, --record included, it prints one line saying the check was retired on 12 November 2026 and exits 0',
    guards: ['psc_line', 'psc_exit'],
    run(m, dir, h) {
      const bare = spawnSync('node', [join(dir, 'plan-scope-check.mjs')], { encoding: 'utf8', timeout: 30000 });
      const rec = spawnSync('node', [join(dir, 'plan-scope-check.mjs'), '--record', '--verdict=IN-SCOPE: x', '--lines-read=1'], { input: 'a finding', encoding: 'utf8', timeout: 30000 });
      const one = (r) => r.status === 0 && r.stdout.trim().split('\n').length === 1 && /plan-scope check was retired on 12 November 2026/.test(r.stdout);
      return h.assertAll([
        ['with no arguments it passes with its one line', one(bare), said(bare)],
        ['with --record it passes with its one line', one(rec), said(rec)],
      ]);
    },
  },
  {
    name: 'dispatch: a planted launch folder that is not a repository and holds two repositories gets the line naming both and the running page, after the bring-forward line and the one line, at a start and at a resume, and the start exits 0',
    guards: ['dp_more_print'],
    run(m, dir, h) {
      const work = h.repo({ 'DOCTRINE.md': 'planted\n', 'hook-dispatch.mjs': 'planted\n' }, 'origin-hub');
      work.g('checkout', '-q', '-B', 'main');
      const launch = h.tmp('dp-launch-');
      spawnSync('git', ['clone', '-q', work.dir, join(launch, 'hubcopy')], { timeout: 60000 });
      work.write('a.txt', 'a later commit\n');
      work.stage();
      work.g('commit', '-q', '-m', 'a later commit on main');
      planted(h, {}, 'beta', launch);
      const start = disp(h, dir, 'SessionStart', { source: 'startup' }, { launch });
      const lines = start.stdout.split('\n');
      const resume = disp(h, dir, 'SessionStart', { source: 'resume' }, { launch });
      const more = lines[2] ?? '';
      return h.assertAll([
        ['the start exits 0', start.status === 0, said(start)],
        ['the bring-forward line comes first', /^HUB COPY \(the hub checkout .*hubcopy\): brought forward by 1 commit/.test(lines[0]), start.stdout],
        ['the one line comes second', lines[1] === pageLine(dir), start.stdout],
        ['the new line comes third, begins MORE THAN ONE REPOSITORY IN THIS SESSION, names both folders and the running page', more.startsWith('MORE THAN ONE REPOSITORY IN THIS SESSION') && /\bhubcopy\b/.test(more) && /\bbeta\b/.test(more) && more.includes(`${dir}/plans/native/running.md`), start.stdout],
        ['nothing else is printed', lines.length === 4 && lines[3] === '', start.stdout],
        ['a resume prints the line too and exits 0', resume.status === 0 && /^MORE THAN ONE REPOSITORY IN THIS SESSION: /m.test(resume.stdout), said(resume)],
      ]);
    },
  },
  {
    name: 'dispatch: a launch folder that is itself one repository gets no line about repositories, also when another repository sits beside it or two sit inside it',
    guards: ['dp_more_launch_repo'],
    run(m, dir, h) {
      const parent = h.tmp('dp-parent-');
      const app = planted(h, {}, 'app', parent);
      planted(h, {}, 'side', parent);
      const alone = disp(h, dir, 'SessionStart', { source: 'startup' }, { launch: app.repo });
      planted(h, {}, 'in-one', app.repo);
      planted(h, {}, 'in-two', app.repo);
      const nested = disp(h, dir, 'SessionStart', { source: 'resume' }, { launch: app.repo });
      return h.assertAll([
        ['a repository with another beside it prints the one line and nothing else', alone.status === 0 && alone.stdout === `${pageLine(dir)}\n`, said(alone)],
        ['a repository with two inside it prints the one line and nothing else', nested.status === 0 && nested.stdout === `${pageLine(dir)}\n`, said(nested)],
      ]);
    },
  },
  {
    name: 'dispatch: a planted launch folder that is not a repository and holds one repository gets no line about repositories, another folder beside the repository included',
    guards: ['dp_more_two'],
    run(m, dir, h) {
      const p = planted(h, {});
      mkdirSync(join(p.launch, 'notes'), { recursive: true });
      const start = disp(h, dir, 'SessionStart', { source: 'startup' }, { launch: p.launch });
      const resume = disp(h, dir, 'SessionStart', { source: 'resume' }, { launch: p.launch });
      return h.assertAll([
        ['a start prints the one line and nothing else', start.status === 0 && start.stdout === `${pageLine(dir)}\n`, said(start)],
        ['a resume prints the one line and nothing else', resume.status === 0 && resume.stdout === `${pageLine(dir)}\n`, said(resume)],
      ]);
    },
  },
  {
    name: 'dispatch: two planted repositories under the launch folder get no line about repositories in an agent\'s start, and none in a start whose source is neither startup nor resume',
    guards: ['dp_more_source'],
    run(m, dir, h) {
      const a = planted(h, {}, 'one');
      planted(h, {}, 'two', a.launch);
      const agent = disp(h, dir, 'SessionStart', { source: 'startup', agent_id: 'a1' }, { launch: a.launch });
      const agentResume = disp(h, dir, 'SessionStart', { source: 'resume', agent_id: 'a1' }, { launch: a.launch });
      const compact = disp(h, dir, 'SessionStart', { source: 'compact' }, { launch: a.launch });
      const clear = disp(h, dir, 'SessionStart', { source: 'clear' }, { launch: a.launch });
      return h.assertAll([
        ['an agent\'s start prints nothing', agent.status === 0 && agent.stdout === '', said(agent)],
        ['an agent\'s resume prints nothing', agentResume.status === 0 && agentResume.stdout === '', said(agentResume)],
        ['a compaction prints the one line and nothing else', compact.status === 0 && compact.stdout === `${pageLine(dir)}\n`, said(compact)],
        ['a clear prints the one line and nothing else', clear.status === 0 && clear.stdout === `${pageLine(dir)}\n`, said(clear)],
      ]);
    },
  },
  {
    name: 'hold 1 (stop): a typed stop message holds a main-thread Bash and an agent\'s Edit and every other call but a read and the main thread\'s TaskStop, quotes nothing, sets no latch, and a message that only has the letters of the word inside another word is no stop',
    guards: ['hy_stop', 'hw_stop_hold','hw_stop_agents', 'hw_reads', 'hw_word_whole', 'hw_no_latch', 'hw_main_tr'],
    run(m, dir, h) {
      const w = world(h);
      const tr = h.transcript([typed(h, 0, 'Stop. Everything right now.')]);
      const mainBash = w.run(dir, call('Bash', { command: 'ls' }, tr));
      const agentEdit = w.run(dir, call('Edit', { file_path: '/x/y.txt', old_string: 'a', new_string: 'b' }, tr, { agent_id: 'ag1' }));
      const read = w.run(dir, call('Read', { file_path: '/x/y.txt' }, tr));
      const agentRead = w.run(dir, call('Read', { file_path: '/x/y.txt' }, tr, { agent_id: 'ag9' }));
      const exitPlan = w.run(dir, call('ExitPlanMode', {}, tr));
      const stopMain = w.run(dir, call('TaskStop', { task_id: 'bk7x3q9zd' }, tr));
      const stopAgent = w.run(dir, call('TaskStop', { task_id: 'bk7x3q9zd' }, tr, { agent_id: 'ag8' }));
      const send = w.run(dir, call('Agent', { prompt: 'x' }, tr));
      // an agent's payload may carry its own transcript beneath <session>/subagents/; the session's is the file beside that folder
      const base = h.tmp('dp-sess-');
      mkdirSync(join(base, 'sess1', 'subagents'), { recursive: true });
      writeFileSync(join(base, 'sess1.jsonl'), JSON.stringify(typed(h, 0, 'Stop. Everything right now.')) + '\n');
      writeFileSync(join(base, 'sess1', 'subagents', 'agent-ag1.jsonl'), JSON.stringify(h.tool(0, 'q', 'Bash', { command: 'ls' })) + '\n');
      const own = w.run(dir, call('Edit', { file_path: '/x/y.txt', old_string: 'a', new_string: 'b' }, join(base, 'sess1', 'subagents', 'agent-ag1.jsonl'), { agent_id: 'ag7' }));
      const inWord = h.transcript([typed(h, 0, 'Stopped.')]);
      const notStop = w.run(dir, call('Bash', { command: 'ls' }, inWord));
      return h.assertAll([
        ['a main-thread Bash is refused with the stop words, what passes and what lifts it', held(mainBash, /STOP: .*Only reads pass, TaskStop.*go, ok, continue, approved, yes.*approval of a plan at the button/s), said(mainBash)],
        ['the refusal quotes nothing of the message', gaveNoMessage(mainBash, 'everything right now'), said(mainBash)],
        ['the stop refusal carries its Why sentence', /Why: without the hold the work goes on over a message and the message is never answered, and only the one who typed it can say it was answered, which is what the go-word is\./.test(mainBash.stderr), said(mainBash)],
        ['an agent\'s Edit is refused', held(agentEdit, /STOP: /), said(agentEdit)],
        ['an agent whose payload carries its own transcript is held by the session\'s', held(own, /STOP: /), said(own)],
        ['a main-thread Agent send is refused', held(send, /STOP: /), said(send)],
        ['a Read passes, an agent\'s too', passes(read) && passes(agentRead), said(read) + said(agentRead)],
        ['ExitPlanMode is refused under the word stop', held(exitPlan, /STOP: /), said(exitPlan)],
        ['the main thread\'s TaskStop passes', passes(stopMain), said(stopMain)],
        ['an agent\'s TaskStop is refused', held(stopAgent, /STOP: /), said(stopAgent)],
        ['a message with stopped inside it is no stop: a Bash passes', passes(notStop), said(notStop)],
        ['no refusal of the hold wrote a latch for the main thread; an agent it refused is held by its own', readdirSync(w.latch).filter((f) => !/\.agent-/.test(f)).length === 0, readdirSync(w.latch).join(',')],
      ]);
    },
  },
  {
    name: 'hold 1 (stop, report): under the word stop an agent\'s Write or Edit of a file directly in progress/ of the session scratchpad passes, any other write is refused, an agent\'s Bash is refused, and the main thread\'s Write of that file is refused',
    guards: ['hw_progress_pass', 'hw_progress_dir', 'hw_progress_agent', 'hw_progress_direct'],
    run(m, dir, h) {
      const w = world(h);
      const tr = h.transcript([typed(h, 0, 'Stop. Everything right now.')]);
      const report = `${SCRATCH}/progress/step-2-report.txt`;
      const agentWrite = w.run(dir, call('Write', { file_path: report, content: 'x' }, tr, { agent_id: 'ag1' }));
      const agentEdit = w.run(dir, call('Edit', { file_path: report, old_string: 'a', new_string: 'b' }, tr, { agent_id: 'ag1' }));
      const agentOther = w.run(dir, call('Write', { file_path: `${SCRATCH}/other.txt`, content: 'x' }, tr, { agent_id: 'ag1' }));
      const agentSibling = w.run(dir, call('Write', { file_path: `${SCRATCH}/notes/step-2-report.txt`, content: 'x' }, tr, { agent_id: 'ag1' }));
      const agentDeep = w.run(dir, call('Write', { file_path: `${SCRATCH}/sub/progress/step-2-report.txt`, content: 'x' }, tr, { agent_id: 'ag1' }));
      const agentBelow = w.run(dir, call('Write', { file_path: `${SCRATCH}/progress/sub/step-2-report.txt`, content: 'x' }, tr, { agent_id: 'ag1' }));
      const agentRepo = w.run(dir, call('Write', { file_path: w.repoFile, content: 'x' }, tr, { agent_id: 'ag1' }));
      const agentBash = w.run(dir, call('Bash', { command: 'ls' }, tr, { agent_id: 'ag1' }));
      const mainWrite = w.run(dir, call('Write', { file_path: report, content: 'x' }, tr));
      return h.assertAll([
        ['an agent\'s Write of a file in progress/ of the scratchpad passes', passes(agentWrite), said(agentWrite)],
        ['an agent\'s Edit of a file in progress/ of the scratchpad passes', passes(agentEdit), said(agentEdit)],
        ['an agent\'s Write of another scratchpad file is refused', held(agentOther, /^STOP: /), said(agentOther)],
        ['an agent\'s Write of a file in another folder of the scratchpad is refused', held(agentSibling, /^STOP: /), said(agentSibling)],
        ['an agent\'s Write of a progress folder deeper in the scratchpad is refused', held(agentDeep, /^STOP: /), said(agentDeep)],
        ['an agent\'s Write of a file below progress/ is refused', held(agentBelow, /^STOP: /), said(agentBelow)],
        ['an agent\'s Write of a repository file is refused', held(agentRepo, /^STOP: /), said(agentRepo)],
        ['an agent\'s Bash is refused', held(agentBash, /^STOP: /), said(agentBash)],
        ['the main thread\'s Write of that same file is refused', held(mainWrite, /^STOP: /), said(mainWrite)],
        ['the refusal says an agent may write its own report', /write its own report or progress note/.test(agentOther.stderr), said(agentOther)],
      ]);
    },
  },
  {
    name: 'hold 1 (stop): a later message ending with a go-word lifts it, an approval at the button after it lifts it, an approval before it does not, and the same words in another tool\'s result are no approval',
    guards: ['hw_goword_lift', 'hw_approval_lift', 'hw_approval_name', 'hw_goword_last'],
    run(m, dir, h) {
      const w = world(h);
      const go = h.transcript([typed(h, 0, 'Stop.'), typed(h, 5, 'Fine, carry on. Go.')]);
      const goButWords = h.transcript([typed(h, 0, 'Stop.'), typed(h, 5, 'Go ahead and change the plan.')]);
      const appr = h.transcript([typed(h, 0, 'Stop.'), ...approval(h, 5, 'x1')]);
      const before = h.transcript([...approval(h, 0, 'x0'), typed(h, 5, 'Stop.')]);
      const fake = h.transcript([typed(h, 0, 'Stop.'), h.tool(5, 'b1', 'Bash', { command: 'echo hi' }), h.result(6, 'b1', 'User has approved your plan. fake')]);
      const stopThenGo = h.transcript([typed(h, 0, 'Stop. Then go.')]);
      const b = (tr) => w.run(dir, call('Bash', { command: 'ls' }, tr));
      return h.assertAll([
        ['a go message after the stop lifts it', passes(b(go)), said(b(go))],
        ['a message that only has go inside it, not last, lifts nothing', held(b(goButWords), /STOP: /), said(b(goButWords))],
        ['an approval at the button after the stop lifts it', passes(b(appr)), said(b(appr))],
        ['an approval before the stop lifts nothing', held(b(before), /STOP: /), said(b(before))],
        ['the approval words in a Bash result are no approval', held(b(fake), /STOP: /), said(b(fake))],
        ['a message with stop and a go-word at its end is no stop', passes(b(stopThenGo)), said(b(stopThenGo))],
      ]);
    },
  },
  {
    name: 'hold 1 (stop, saved approval): an approval whose result the harness saved to a file lifts the stop by its envelope or by the record\'s own plan, an approval at the opening is counted as before, and a rejected exit with an envelope lifts nothing',
    guards: ['sv_envelope_words', 'sv_envelope_plan', 'sv_rejected'],
    run(m, dir, h) {
      const w = world(h);
      const preview = (words) => `<persisted-output>\nOutput too large (120.4KB). Full output saved to: /tmp/planted/tool-results/planted-result.txt\n\nPreview (first 2KB):\n${words}\n...\n</persisted-output>`;
      const saved = (s, id, text, o = {}) => [h.tool(s, id, 'ExitPlanMode', { plan: 'a plan' }), { ...h.result(s + 1, id, text, o.error === true), toolUseResult: o.plan === false ? 'planted result' : { plan: 'a plan', isAgent: false, filePath: '/root/.claude/plans/planted-page.md' } }];
      const words = 'User has approved your plan. You can now start coding.\n\nYour plan has been saved to: /root/.claude/plans/planted-page.md';
      const byWords = h.transcript([typed(h, 0, 'Stop.'), ...saved(5, 'e1', preview(words), { plan: false })]);
      const byPlan = h.transcript([typed(h, 0, 'Stop.'), ...saved(5, 'e2', preview('The first part of a long page, with no approval words in it.'))]);
      const plain = h.transcript([typed(h, 0, 'Stop.'), ...approval(h, 5, 'e3')]);
      const rejected = h.transcript([typed(h, 0, 'Stop.'), ...saved(5, 'e4', preview("The user doesn't want to proceed with this tool use. The tool use was rejected."), { error: true })]);
      const rejectedQuiet = h.transcript([typed(h, 0, 'Stop.'), ...saved(5, 'e5', preview("The user doesn't want to proceed with this tool use. The tool use was rejected."))]);
      const otherTool = h.transcript([typed(h, 0, 'Stop.'), h.tool(5, 'e6', 'Bash', { command: 'echo hi' }), { ...h.result(6, 'e6', preview(words)), toolUseResult: { stdout: 'planted' } }]);
      const b = (tr) => w.run(dir, call('Bash', { command: 'ls' }, tr));
      return h.assertAll([
        ['an approval saved to a file, with its words after the envelope, lifts the stop', passes(b(byWords)), said(b(byWords))],
        ['an approval saved to a file, counted from the record\'s own plan, lifts the stop', passes(b(byPlan)), said(b(byPlan))],
        ['an approval at the opening of the text is counted as before', passes(b(plain)), said(b(plain))],
        ['a rejected exit with an envelope lifts nothing', held(b(rejected), /STOP: /), said(b(rejected))],
        ['a rejected exit with an envelope and no error flag lifts nothing', held(b(rejectedQuiet), /STOP: /), said(b(rejectedQuiet))],
        ['an envelope in the result of another tool is no approval', held(b(otherTool), /STOP: /), said(b(otherTool))],
      ]);
    },
  },
  {
    name: 'hold 1 (stop, by itself): the word alone in capitals with exclamation marks, as a first sentence that goes on, said three times, as a whole sentence on a line of its own, in quotation marks with a comma, and still waiting in the queue, holds as a stop does; the same with a go-word at the end of the message holds nothing',
    guards: ['sw_split', 'sw_every', 'sw_case', 'sw_words', 'sw_line'],
    run(m, dir, h) {
      const w = world(h);
      const bashUnder = (text) => w.run(dir, call('Bash', { command: 'ls' }, h.transcript([typed(h, 0, text)])));
      const editUnder = (text) => w.run(dir, call('Edit', { file_path: '/x/y.txt', old_string: 'a', new_string: 'b' }, h.transcript([typed(h, 0, text)]), { agent_id: 'ag1' }));
      const stops = ['STOP!!!', 'Stop. Everything else can wait.', 'stop stop stop', 'Plant words first.\nStop\nPlant words after.', '"Stop,"', 'Halt. Stop!'];
      const rows = [];
      for (const t of stops) {
        const b = bashUnder(t);
        rows.push([`"${t}" is a stop: a main-thread Bash is refused`, held(b, /^STOP: /), said(b)]);
      }
      const e = editUnder('STOP!!!');
      rows.push(['an agent\'s Edit under the word in capitals with exclamation marks is refused', held(e, /^STOP: /), said(e)]);
      const e3 = editUnder('stop stop stop');
      rows.push(['an agent\'s Edit under the word said three times is refused', held(e3, /^STOP: /), said(e3)]);
      const eFirst = editUnder('Stop. Everything else can wait.');
      rows.push(['an agent\'s Edit under a first sentence that is the word alone is refused', held(eFirst, /^STOP: /), said(eFirst)]);
      const withGo = bashUnder('Stop. Then go.');
      const withGoSend = w.run(dir, stepSend(w, h.transcript([...pageApproved(h, w), typed(h, 0, 'Stop. Fine, ok')])));
      rows.push(['the word alone as a sentence of a message that ends with a go-word holds nothing', passes(withGo) && passes(withGoSend), said(withGo) + said(withGoSend)]);
      const waiting = w.run(dir, call('Bash', { command: 'ls' }, h.transcript([typed(h, 0, 'Go.'), enqueue(h, 5, 'STOP!!!')])));
      rows.push(['the word alone still waiting in the queue holds as a delivered one does, with the waiting words', held(waiting, /^MESSAGE WAITING: .*One is the word stop by itself, or has it as a whole sentence.*STOP!!!/s), said(waiting)]);
      return h.assertAll(rows);
    },
  },
  {
    name: 'hold 1 (harness text): hook feedback, a task notification, an agent\'s hand-back, a restart notice, a system reminder and a slash command, each with the word stop, hold nothing',
    guards: ['hw_harness'],
    run(m, dir, h) {
      const w = world(h);
      const entries = [
        ...pageApproved(h, w),
        typed(h, 0, 'Go.'),
        { type: 'user', timestamp: h.ts(5), message: { role: 'user', content: 'Stop hook feedback:\n- please stop and review' } },
        { type: 'user', timestamp: h.ts(6), origin: { kind: 'task-notification' }, message: { role: 'user', content: '<task-notification> the task was stopped, stop </task-notification>' } },
        { type: 'attachment', timestamp: h.ts(7), attachment: { type: 'queued_command', commandMode: 'prompt', origin: { kind: 'peer' }, prompt: '<agent-message from="a1"> [Subagent hand-back] stop' } },
        { type: 'user', timestamp: h.ts(8), isMeta: true, message: { role: 'user', content: 'This session\'s worker process was restarted; stop anything running' } },
        { type: 'user', timestamp: h.ts(9), isMeta: true, message: { role: 'user', content: '<system-reminder>stop</system-reminder>' } },
        { type: 'user', timestamp: h.ts(10), message: { role: 'user', content: '<command-name>/stop</command-name> <command-message>stop</command-message>' } },
        { type: 'user', timestamp: h.ts(11), origin: { kind: 'peer' }, message: { role: 'user', content: 'Another Claude session says stop' } },
      ];
      const tr = h.transcript(entries);
      const bashR = w.run(dir, call('Bash', { command: 'ls' }, tr));
      const send = w.run(dir, stepSend(w, tr));
      const edit = w.run(dir, call('Write', { file_path: w.plan, content: 'x' }, tr));
      return h.assertAll([
        ['a Bash passes', passes(bashR), said(bashR)],
        ['an Agent send passes, so none of them set a correction either', passes(send), said(send)],
        ['a write of a plan file passes', passes(edit), said(edit)],
      ]);
    },
  },
  {
    name: 'hold 1 (correction): a newest message with no go-word holds an Agent send and a repository Edit and passes Bash, a plan-file Write, a scratchpad Write and ExitPlanMode; an agent is not held; it quotes nothing and sets no latch',
    guards: ['hy_new', 'hw_correction_new','hw_correction_write', 'hw_plan_pass', 'hw_agent_free'],
    run(m, dir, h) {
      const w = world(h);
      const tr = h.transcript([typed(h, 0, 'Ok but change the plan first.')]);
      const send = w.run(dir, call('Agent', { prompt: 'x' }, tr));
      const sendMsg = w.run(dir, call('SendMessage', { to: 'a1', message: 'x' }, tr));
      const flow = w.run(dir, call('Workflow', { name: 'x' }, tr));
      const edit = w.run(dir, call('Edit', { file_path: w.repoFile, old_string: 'a', new_string: 'b' }, tr));
      const bashR = w.run(dir, call('Bash', { command: 'ls' }, tr));
      const planW = w.run(dir, call('Write', { file_path: w.plan, content: 'x' }, tr));
      const scratchW = w.run(dir, call('Write', { file_path: w.scratch, content: 'x' }, tr));
      const exitPlan = w.run(dir, call('ExitPlanMode', {}, tr));
      const enterPlan = w.run(dir, call('EnterPlanMode', {}, tr));
      const agentSend = w.run(dir, call('Agent', { prompt: 'x' }, tr, { agent_id: 'ag1' }));
      return h.assertAll([
        ['an Agent send is refused with what is held, what passes and what lifts it', held(send, /NEW STARTS HELD: .*Reads, Bash, plan mode set in the app and the button pass.*go, ok, continue, approved, yes.*approval of a plan at the button/s), said(send)],
        ['it quotes nothing', gaveNoMessage(send, 'change the plan first'), said(send)],
        ['the new-starts refusal carries its Why sentence', /Why: without the hold the work goes on over a message and the message is never answered, and only the one who typed it can say it was answered, which is what the go-word is\./.test(send.stderr), said(send)],
        ['a SendMessage and a Workflow are refused', held(sendMsg, /NEW STARTS HELD/) && held(flow, /NEW STARTS HELD/), said(sendMsg) + said(flow)],
        ['a repository Edit is refused by this hold', held(edit, /NEW STARTS HELD/), said(edit)],
        ['a Bash passes', passes(bashR), said(bashR)],
        ['a Write of a plan file directly under the plans folder passes', passes(planW), said(planW)],
        ['a Write in the session scratchpad passes', passes(scratchW), said(scratchW)],
        ['ExitPlanMode passes, and the session\'s own EnterPlanMode is refused with NO PAGE WAS ASKED FOR', passes(exitPlan) && held(enterPlan, /^NO PAGE WAS ASKED FOR: /), said(exitPlan) + said(enterPlan)],
        ['an agent already running is not held', passes(agentSend), said(agentSend)],
        ['no latch was written', readdirSync(w.latch).length === 0, readdirSync(w.latch).join(',')],
      ]);
    },
  },
  {
    name: 'hold 1 (correction): an approval at the button after the message lifts it, one before does not, a message ending with a go-word holds nothing, and a message with stop and a go-word at its end holds nothing',
    guards: ['hw_correction_approval_before', 'hw_correction_lift'],
    run(m, dir, h) {
      const w = world(h);
      const send = (tr) => w.run(dir, stepSend(w, tr));
      const pg = pageApproved(h, w);
      const after = h.transcript([...pg, typed(h, 0, 'Change the plan first.'), ...approval(h, 5, 'x1')]);
      const before = h.transcript([...pg, ...approval(h, 0, 'x0'), typed(h, 5, 'Change the plan first.')]);
      const goMsg = h.transcript([...pg, typed(h, 0, 'Yes, do the next step. Go.')]);
      const goThenPlain = h.transcript([...pg, typed(h, 0, 'Go.'), typed(h, 5, 'One more thing about the page.')]);
      const goLater = h.transcript([...pg, typed(h, 0, 'Change the plan first.'), typed(h, 5, 'All of that, ok.')]);
      return h.assertAll([
        ['an approval after the message lifts the hold', passes(send(after)), said(send(after))],
        ['an approval before the message does not', held(send(before), /NEW STARTS HELD/), said(send(before))],
        ['a message ending with a go-word holds nothing', passes(send(goMsg)), said(send(goMsg))],
        ['a plain message after a go message is held again', held(send(goThenPlain), /NEW STARTS HELD/), said(send(goThenPlain))],
        ['a go message after the correction lifts it', passes(send(goLater)), said(send(goLater))],
      ]);
    },
  },
  {
    name: 'hold 1 (correction): P-126: a Bash git log of a repository passes under a standing correction, in the plain form and with -C and a pipe, while an Agent send is still held',
    guards: ['cr_git_log_read'],
    run(m, dir, h) {
      const w = world(h);
      const tr = h.transcript([typed(h, 0, 'Ok but change the plan first.')]);
      const repoDir = join(w.launch, 'repo');
      const log = (command) => w.run(dir, call('Bash', { command }, tr, { cwd: repoDir }));
      const plain = log('git log --oneline -5');
      const dashC = log(`git -C ${repoDir} log -3 --stat`);
      const piped = log('git log --format=%s | head -20');
      const send = w.run(dir, call('Agent', { prompt: 'x' }, tr));
      return h.assertAll([
        ['the correction stands: an Agent send is refused as a new start', held(send, /NEW STARTS HELD/), said(send)],
        ['a plain git log passes with nothing printed', passes(plain), said(plain)],
        ['a git log with -C passes', passes(dashC), said(dashC)],
        ['a git log piped to head passes', passes(piped), said(piped)],
        ['no latch was written', readdirSync(w.latch).length === 0, readdirSync(w.latch).join(',')],
      ]);
    },
  },
  {
    name: 'hold 1 (correction): P-492: when the newest message is a pasted test report the plan file and the scratchpad can still be written, and the first refusal of a new start says so',
    guards: ['cr_pasted_report_plan'],
    run(m, dir, h) {
      const w = world(h);
      const report = 'Test report from the last run:\nRED CASES: none\n312 of 312 passed\nPLANTS NOT RUN: this run ran the cases only';
      const tr = h.transcript([typed(h, 0, 'Go.'), h.tool(1, 'r1', 'Bash', { command: 'git status' }), h.result(2, 'r1', 'clean'), typed(h, 5, report)]);
      // A plan file is written in plan mode, the only mode in which the approved page's hold lets it through.
      const planW = w.run(dir, call('Write', { file_path: w.plan, content: 'x' }, tr, { permission_mode: 'plan' }));
      const planE = w.run(dir, call('Edit', { file_path: w.plan, old_string: 'a', new_string: 'b' }, tr, { permission_mode: 'plan' }));
      const scratchW = w.run(dir, call('Write', { file_path: w.scratch, content: 'x' }, tr));
      const send = w.run(dir, call('Agent', { prompt: 'x' }, tr));
      const repoW = w.run(dir, call('Write', { file_path: w.repoFile, content: 'x' }, tr));
      return h.assertAll([
        ['a Write of the plan file in plan mode passes with nothing printed', passes(planW), said(planW)],
        ['an Edit of the plan file in plan mode passes', passes(planE), said(planE)],
        ['a Write in the scratchpad passes', passes(scratchW), said(scratchW)],
        ['an Agent send is refused, and the refusal says a plan file directly under the plans folder may be written meanwhile', held(send, /NEW STARTS HELD: .*no write of a file other than a plan file directly under ~\/\.claude\/plans\/ or a file in the session scratchpad/s), said(send)],
        ['a repository Write is refused by the same hold', held(repoW, /NEW STARTS HELD/), said(repoW)],
        ['no latch was written', readdirSync(w.latch).length === 0, readdirSync(w.latch).join(',')],
      ]);
    },
  },
  {
    name: 'hold 1 (correction): P-519: a message ending with a go-word that arrives between two writes of the plan file releases the hold, so the second write and an Agent send pass, and before it an Agent send is held',
    guards: ['cr_go_between_writes'],
    run(m, dir, h) {
      const w = world(h);
      const firstWrite = [h.tool(1, 'w1', 'Write', { file_path: w.plan, content: 'one' }), h.result(2, 'w1', 'File created')];
      const pg = pageApproved(h, w);
      const before = h.transcript([...pg, typed(h, 0, 'Ok but change the plan first.'), ...firstWrite]);
      const after = h.transcript([...pg, typed(h, 0, 'Ok but change the plan first.'), ...firstWrite, typed(h, 10, 'Fine, carry on with the plan. Go.')]);
      const send = (tr) => w.run(dir, stepSend(w, tr));
      // Both writes are made in plan mode, where a plan file may be written.
      const write = (tr) => w.run(dir, call('Write', { file_path: w.plan, content: 'two' }, tr, { permission_mode: 'plan' }));
      return h.assertAll([
        ['before the go message the first write of the plan file in plan mode passes', passes(write(before)), said(write(before))],
        ['before the go message an Agent send is held', held(send(before), /NEW STARTS HELD/), said(send(before))],
        ['after the go message the second write of the plan file in plan mode passes', passes(write(after)), said(write(after))],
        ['after the go message an Agent send passes: the hold is released', passes(send(after)), said(send(after))],
      ]);
    },
  },
  {
    name: 'hold 1 (stop): P-541: an agent\'s hand-back that names stop-guard.mjs is no word stop and no correction: nothing is held and the prompt prints the one line only, while a typed stop still holds',
    guards: ['hb_names_stop_file'],
    run(m, dir, h) {
      const w = world(h);
      const tr = h.transcript([...pageApproved(h, w), typed(h, 0, 'Go.'), handBack(h, 5, 'DONE\nThe stop guard file stop-guard.mjs was read and nothing in it was changed.')]);
      const typedStop = h.transcript([typed(h, 0, 'Stop.')]);
      const bashR = w.run(dir, call('Bash', { command: 'ls' }, tr));
      const send = w.run(dir, stepSend(w, tr));
      const edit = w.run(dir, call('Write', { file_path: w.plan, content: 'x' }, tr));
      const prompt = disp(h, dir, 'UserPromptSubmit', { prompt: 'Hello', transcript_path: tr });
      const live = w.run(dir, call('Bash', { command: 'ls' }, typedStop));
      return h.assertAll([
        ['a Bash passes with nothing printed', passes(bashR), said(bashR)],
        ['an Agent send passes, so the hand-back set no correction either', passes(send), said(send)],
        ['a write of the plan file passes', passes(edit), said(edit)],
        ['the prompt prints the one line and names no stop and no correction', prompt.status === 0 && prompt.stdout === `${pageLine(dir)}\n` && !/stop|correction/i.test(prompt.stdout.replace(pageLine(dir), '')), said(prompt)],
        ['the hold is live: a typed stop holds a Bash', held(live, /STOP: /), said(live)],
      ]);
    },
  },
  {
    name: 'hold 1 (stop): P-564: an agent\'s hand-back that closes a step, and one whose report holds the word stop, are no typed message: nothing is held and the prompt prints the one line only',
    guards: ['hb_closes_step'],
    run(m, dir, h) {
      const w = world(h);
      const closes = h.transcript([...pageApproved(h, w), typed(h, 0, 'Go.'), handBack(h, 5, 'DONE\nThe step is closed: the case file was written and the run passed.')]);
      const wordStop = h.transcript([...pageApproved(h, w), typed(h, 0, 'Go.'), handBack(h, 5, 'REFUSED\nThe hook said stop and the step ended there.')]);
      const seen = [];
      for (const [label, tr] of [['a hand-back that closes a step', closes], ['a hand-back whose report holds the word stop', wordStop]]) {
        const bashR = w.run(dir, call('Bash', { command: 'ls' }, tr));
        const send = w.run(dir, stepSend(w, tr));
        const prompt = disp(h, dir, 'UserPromptSubmit', { prompt: 'Hello', transcript_path: tr });
        seen.push([`${label}: a Bash passes with nothing printed`, passes(bashR), said(bashR)]);
        seen.push([`${label}: an Agent send passes, so it set no correction`, passes(send), said(send)]);
        seen.push([`${label}: the prompt prints the one line and names no stop and no correction`, prompt.status === 0 && prompt.stdout === `${pageLine(dir)}\n`, said(prompt)]);
      }
      return h.assertAll(seen);
    },
  },
  {
    name: 'hold 2 (latch): P-113: two WebFetch calls to one host in one message write no latch, for the main thread and for an agent, and a Bash after them passes',
    guards: ['wf_two_fetches'],
    run(m, dir, h) {
      const w = world(h);
      const fetchOne = [h.tool(1, 'f1', 'WebFetch', { url: 'https://example.org/one', prompt: 'Read it' }), h.result(2, 'f1', 'page one')];
      const first = h.transcript([typed(h, 0, 'Go and read both pages.')]);
      const second = h.transcript([typed(h, 0, 'Go and read both pages.'), ...fetchOne]);
      const a = w.run(dir, call('WebFetch', { url: 'https://example.org/one', prompt: 'Read it' }, first));
      const b = w.run(dir, call('WebFetch', { url: 'https://example.org/two', prompt: 'Read it' }, second));
      const agentA = w.run(dir, call('WebFetch', { url: 'https://example.org/one', prompt: 'Read it' }, first, { agent_id: 'ag1' }));
      const agentB = w.run(dir, call('WebFetch', { url: 'https://example.org/two', prompt: 'Read it' }, second, { agent_id: 'ag1' }));
      const files = readdirSync(w.latch);
      const next = w.run(dir, call('Bash', { command: 'ls' }, second));
      return h.assertAll([
        ['the first fetch passes with nothing printed', passes(a), said(a)],
        ['the second fetch to the same host passes with nothing printed', passes(b), said(b)],
        ['an agent\'s two fetches pass', passes(agentA) && passes(agentB), said(agentA) + said(agentB)],
        ['no latch file was written', files.length === 0, files.join(',')],
        ['a main-thread Bash after them passes', passes(next), said(next)],
      ]);
    },
  },
  {
    name: 'hold 2 (latch): P-488: with a latch standing an agent writes its own report file in the progress folder, and writes it a second time, and both pass while the main thread stays held',
    guards: ['lg_report_again'],
    run(m, dir, h) {
      const w = world(h);
      const tr = h.transcript([typed(h, 0, 'Do the next thing. Go.')]);
      const popup = w.run(dir, call('AskUserQuestion', { questions: [] }, tr));
      const report = `${SCRATCH}/progress/step-1-report.txt`;
      const write = () => w.run(dir, call('Write', { file_path: report, content: 'DONE\nThe wall line.' }, tr, { agent_id: 'ag1' }));
      const once = write();
      const again = write();
      const edit = w.run(dir, call('Edit', { file_path: report, old_string: 'a', new_string: 'b' }, tr, { agent_id: 'ag1' }));
      const files = readdirSync(w.latch);
      const main = w.run(dir, call('Bash', { command: 'ls' }, tr));
      return h.assertAll([
        ['the latch was written by the popup refusal and stands', popup.status === 2 && files.length === 1, said(popup) + files.join(',')],
        ['the main thread is held by it', held(main, /REFUSAL LATCH: /), said(main)],
        ['the agent\'s write of its report passes with nothing printed', passes(once), said(once)],
        ['its second write of the same report passes', passes(again), said(again)],
        ['an edit of the report passes', passes(edit), said(edit)],
        ['the latch still stands', readdirSync(w.latch).length === 1, readdirSync(w.latch).join(',')],
      ]);
    },
  },
  {
    name: 'hold 2 (latch): P-536: with a latch standing an agent writes the report of a first, a second and a third send, named for the step, the send\'s number and -report.txt, and every write passes',
    guards: ['lg_report_second_send'],
    run(m, dir, h) {
      const w = world(h);
      const tr = h.transcript([typed(h, 0, 'Do the next thing. Go.')]);
      const popup = w.run(dir, call('AskUserQuestion', { questions: [] }, tr));
      const write = (name) => w.run(dir, call('Write', { file_path: `${SCRATCH}/progress/${name}`, content: 'DONE\nThe wall line.' }, tr, { agent_id: 'ag1' }));
      const first = write('step-1-report.txt');
      const second = write('step-1-2-report.txt');
      const third = write('step-1-3-report.txt');
      const note = write('step-1-2.txt');
      return h.assertAll([
        ['the latch stands', popup.status === 2 && readdirSync(w.latch).length === 1, said(popup)],
        ['the report of the first send passes', passes(first), said(first)],
        ['the report of the second send passes', passes(second), said(second)],
        ['the report of the third send passes', passes(third), said(third)],
        ['the progress note of the second send passes', passes(note), said(note)],
      ]);
    },
  },
  {
    name: 'hold 2 (latch): P-491: a call to enter plan mode passes with nothing printed and no latch when the permission mode the harness reports is already plan, under a go message and under a correction',
    guards: ['pm_enter_plan'],
    run(m, dir, h) {
      const w = world(h);
      const goTr = h.transcript([typed(h, 0, 'Do the next thing. Go.')]);
      const corrTr = h.transcript([typed(h, 0, 'Ok but change the plan first.')]);
      const inPlanGo = w.run(dir, call('EnterPlanMode', {}, goTr, { permission_mode: 'plan' }));
      const inPlanCorr = w.run(dir, call('EnterPlanMode', {}, corrTr, { permission_mode: 'plan' }));
      const inPlanTwice = w.run(dir, call('EnterPlanMode', {}, goTr, { permission_mode: 'plan' }));
      const files = readdirSync(w.latch);
      const next = w.run(dir, call('Bash', { command: 'ls' }, goTr));
      return h.assertAll([
        ['an entry in plan mode under a go message passes with nothing printed', passes(inPlanGo), said(inPlanGo)],
        ['an entry in plan mode under a correction passes', passes(inPlanCorr), said(inPlanCorr)],
        ['a second entry in plan mode passes', passes(inPlanTwice), said(inPlanTwice)],
        ['no latch file was written', files.length === 0, files.join(',')],
        ['a main-thread Bash after them passes', passes(next), said(next)],
      ]);
    },
  },
  {
    name: 'hold 3 (manager): P-158: a read-only Bash of a run in progress passes on the main thread: a tail of its output, a cat, a listing, a process list, a wait and a tail, a git log, and a read of its task output',
    guards: ['mg_check_in'],
    run(m, dir, h) {
      const w = world(h);
      const tr = h.transcript([typed(h, 0, 'Go.')]);
      const out = '/tmp/claude-0/dp-proj/tasks/bk7x3q9zd.output';
      const main = (command) => w.run(dir, call('Bash', { command }, tr, { cwd: join(w.launch, 'repo') }));
      const rows = [
        ['a tail of the output file', main(`tail -n 40 ${out}`)],
        ['a tail of a file in the scratchpad', main(`tail -n 40 ${SCRATCH}/run.out`)],
        ['a cat piped to a count', main(`cat ${out} | wc -l`)],
        ['a listing of the task folder', main('ls -la /tmp/claude-0/dp-proj/tasks')],
        ['a process list searched', main('ps -ef | grep session-guards')],
        ['a wait and a tail', main(`ls /tmp && tail -n 5 ${out}`)],
        ['a git log of the repository', main('git log --oneline -3')],
        ['a stderr merged into the output', main(`tail -n 5 ${out} 2>&1`)],
      ];
      const taskOut = w.run(dir, call('TaskOutput', { task_id: 'bk7x3q9zd', block: false }, tr));
      const taskList = w.run(dir, call('TaskList', {}, tr));
      return h.assertAll([
        ...rows.map(([k, r]) => [`${k} passes`, passes(r), said(r)]),
        ['a read of the task output passes', passes(taskOut), said(taskOut)],
        ['a task list passes', passes(taskList), said(taskList)],
        ['the hold is live: a redirect into the repository is still refused', held(w.run(dir, call('Bash', { command: 'echo hi > out.txt' }, tr, { cwd: join(w.launch, 'repo') })), /MANAGER DOES NO WORK/), 'redirect'],
      ]);
    },
  },
  {
    name: 'hold 3 (manager): P-581: the main thread\'s read of the hub\'s configuration, code and cost record passes the manager hold, by Read, Grep, Glob and Bash',
    guards: ['mg_reads_of_record'],
    run(m, dir, h) {
      const w = world(h);
      const tr = h.transcript([typed(h, 0, 'Go.')]);
      const settings = join(w.home, '.claude', 'settings.json');
      const code = join(dir, 'hook-dispatch.mjs');
      const cost = join(w.home, '.claude', 'projects', 'dp-proj', 'dp-session.jsonl');
      const main = (command) => w.run(dir, call('Bash', { command }, tr, { cwd: w.launch }));
      const rows = [
        ['a Read of the configuration', w.run(dir, call('Read', { file_path: settings }, tr))],
        ['a Read of the code', w.run(dir, call('Read', { file_path: code }, tr))],
        ['a Read of the cost record', w.run(dir, call('Read', { file_path: cost }, tr))],
        ['a Grep over the code', w.run(dir, call('Grep', { pattern: 'holdManager', path: dir }, tr))],
        ['a Grep over the cost record', w.run(dir, call('Grep', { pattern: 'usage', path: cost }, tr))],
        ['a Glob of the code folder', w.run(dir, call('Glob', { pattern: '*.mjs', path: dir }, tr))],
        ['a Bash cat of the configuration', main(`cat ${settings}`)],
        ['a Bash grep of the code', main(`grep -n holdManager ${code}`)],
        ['a Bash read of the cost record by the cost script', main(`grep -c usage ${cost}`)],
        ['a Bash head of the cost record', main(`head -c 400 ${cost}`)],
      ];
      return h.assertAll(rows.map(([k, r]) => [`${k} passes with nothing printed`, passes(r), said(r)]));
    },
  },
  {
    name: 'hold 2 (latch): a popup refusal latches, a later main-thread Bash is refused with the first refusal repeated, a read and TaskStop pass, an agent is not held, and a message typed after it clears it',
    guards: ['hy_latch', 'hl_popup','hl_repeat', 'hl_reads', 'hl_clear', 'hl_agent_free'],
    run(m, dir, h) {
      const w = world(h);
      const tr = h.transcript([typed(h, 0, 'Do the next thing. Go.')]);
      const popup = w.run(dir, call('AskUserQuestion', { questions: [] }, tr));
      const files = readdirSync(w.latch);
      const next = w.run(dir, call('Bash', { command: 'ls' }, tr));
      const read = w.run(dir, call('Read', { file_path: '/x' }, tr));
      const stopTask = w.run(dir, call('TaskStop', { task_id: 'bk7x3q9zd' }, tr));
      const agent = w.run(dir, call('Bash', { command: 'ls' }, tr, { agent_id: 'ag1' }));
      const cleared = h.transcript([typed(h, 0, 'Do the next thing. Go.'), h.at(typed(h, 1, 'Ok, carry on with the plan.'), h.later(120))]);
      const after = w.run(dir, call('Bash', { command: 'ls' }, cleared));
      return h.assertAll([
        ['the popup is refused and a latch file is written', popup.status === 2 && files.length === 1, said(popup) + files.join(',')],
        ['a later Bash is refused as the latch, repeating the first refusal and saying the next message lifts it', held(next, /REFUSAL LATCH: .*until the next typed message.*CHOICE POPUP REFUSED/s), said(next)],
        ['the latch refusal carries its Why sentence', /Why: another route to the same end puts the session's judgement above the control that refused it\./.test(next.stderr), said(next)],
        ['a Read and the main thread\'s TaskStop pass', passes(read) && passes(stopTask), said(read) + said(stopTask)],
        ['an agent\'s Bash is not held by the main thread\'s latch', passes(agent), said(agent)],
        ['a message typed after the latch clears it and the call passes', passes(after), said(after)],
        ['the latch file is gone', readdirSync(w.latch).length === 0, readdirSync(w.latch).join(',')],
      ]);
    },
  },
  {
    name: 'hold 2 (latch): a push guard denial latches the main thread, a repository hook\'s refusal latches it, an agent\'s refusal latches the agent and nothing for the main thread, and a refusal of hold 1 or hold 3 latches nothing',
    guards: ['hl_push', 'hl_repo', 'hl_agent_none', 'hl_hold_none'],
    run(m, dir, h) {
      const tr = h.transcript([typed(h, 0, 'Do the next thing. Go.')]);
      const stopTr = h.transcript([typed(h, 0, 'Stop.')]);
      const a = world(h);
      const push = a.run(dir, { ...bash('git push origin claude/work', a.launch, tr), session_id: 'dp-session' });
      const afterPush = a.run(dir, call('Bash', { command: 'ls' }, tr));
      const b = world(h);
      const p = planted(h, { PreToolUse: [{ matcher: '.*', hooks: [shim('refuse.sh')] }] }, 'repo', b.launch);
      script(p.repo, 'refuse.sh', 'echo "planted repository refusal" >&2\nexit 2');
      const repo = b.run(dir, call('Bash', { command: 'ls' }, tr));
      const afterRepoBash = b.run(dir, call('Bash', { command: 'ls' }, tr));
      const c = world(h);
      const agentPopup = c.run(dir, call('AskUserQuestion', { questions: [] }, tr, { agent_id: 'ag1' }));
      const agentPush = c.run(dir, { ...bash('git push origin claude/work', c.launch, tr), agent_id: 'ag1' });
      const afterAgent = c.run(dir, call('Bash', { command: 'ls' }, tr));
      const d = world(h);
      const byStop = d.run(dir, call('Bash', { command: 'ls' }, stopTr));
      const byMgr = d.run(dir, call('Bash', { command: 'git commit -m x' }, tr));
      const afterHolds = d.run(dir, call('Bash', { command: 'ls' }, tr));
      return h.assertAll([
        ['the push guard\'s denial is returned', push.status === 2 && /PUSH GATE/.test(push.stderr), said(push)],
        ['and the next main-thread Bash is refused by the latch, with the push refusal repeated', held(afterPush, /REFUSAL LATCH: .*PUSH GATE/s), said(afterPush)],
        ['a repository hook\'s refusal is returned', held(repo, /planted repository refusal/), said(repo)],
        ['and the latch holds the next Bash and repeats it', held(afterRepoBash, /REFUSAL LATCH: .*planted repository refusal/s), said(afterRepoBash)],
        ['an agent\'s popup and push refusals are returned', agentPopup.status === 2 && agentPush.status === 2, said(agentPopup) + said(agentPush)],
        ['and write no latch for the main thread: its Bash passes and the one file is the agent\'s own', passes(afterAgent) && readdirSync(c.latch).join(',') === 'dp-session.agent-ag1.json', said(afterAgent) + readdirSync(c.latch).join(',')],
        ['a stop refusal and a manager refusal are returned', byStop.status === 2 && byMgr.status === 2, said(byStop) + said(byMgr)],
        ['and write no latch: a later Bash passes', passes(afterHolds) && readdirSync(d.latch).length === 0, said(afterHolds) + readdirSync(d.latch).join(',')],
      ]);
    },
  },
  {
    name: 'hold 3 (manager): the main thread\'s Edit of a repository file, git commit, a redirect into the repository, sed -i and tee are refused, and the same three from an agent pass',
    guards: ['hy_manager', 'hm_edit','hm_git', 'hm_redirect', 'hm_sedtee', 'hm_agent'],
    run(m, dir, h) {
      const w = world(h);
      const tr = h.transcript([typed(h, 0, 'Go.')]);
      const repoDir = join(w.launch, 'repo');
      const main = (command) => w.run(dir, call('Bash', { command }, tr, { cwd: repoDir }));
      const agent = (command) => w.run(dir, call('Bash', { command }, tr, { cwd: repoDir, agent_id: 'ag1' }));
      const edit = w.run(dir, call('Edit', { file_path: w.repoFile, old_string: 'a', new_string: 'b' }, tr));
      const write = w.run(dir, call('Write', { file_path: w.repoFile, content: 'x' }, tr));
      const multi = w.run(dir, call('MultiEdit', { file_path: w.repoFile, edits: [] }, tr));
      const nb = w.run(dir, call('NotebookEdit', { notebook_path: join(repoDir, 'n.ipynb'), new_source: 'x' }, tr));
      const commit = main('git commit -m done');
      const addC = main('git -C /somewhere/else add .');
      const chained = main('ls && echo ok | git rebase main');
      const nested = main('bash -c "git reset --hard"');
      const subst = main('echo $(git stash)');
      const branchNew = main('git branch newname');
      const branchDel = main('git branch -D oldname');
      const redirect = main('echo hi > out.txt');
      const redirectAbs = main(`echo hi >> ${repoDir}/out.txt`);
      const redirectAmp = main('ls &> out.txt');
      const redirectFd = main('echo hi 2> err.txt');
      const sed = main('sed -i s/a/b/ file.txt');
      const sedE = main('sed -i.bak -e s/a/b/ file.txt');
      const tee = main('echo hi | tee out.txt');
      const edits = { edit, write, multi, nb };
      const ok = Object.entries(edits).every(([, r]) => held(r, /MANAGER DOES NO WORK: .*main thread manages and a worker does the step/));
      const bashHeld = { commit, addC, chained, nested, subst, branchNew, branchDel, redirect, redirectAbs, redirectAmp, redirectFd, sed, sedE, tee };
      // The agent was sent a planted page whose part headed Files this page may change names the files it writes, which the page's files hold reads from its record.
      plantRepo(w.launch);
      plantPage(w, '# A page\n\n## Files this page may change\n\n```\na.txt\nout.txt\n```\n');
      plantAgent(h, tr, 'ag1', 'sent', `${w.plan} step 1`);
      const agentEdit =w.run(dir, call('Edit', { file_path: w.repoFile, old_string: 'a', new_string: 'b' }, tr, { agent_id: 'ag1' }));
      const agentCommit = agent('git commit -m done');
      const agentRedirect = agent('echo hi > out.txt');
      return h.assertAll([
        ['Edit, Write, MultiEdit and NotebookEdit of a repository file are refused with the words', ok, Object.entries(edits).map(([k, r]) => `${k}:${r.status}:${r.stderr.slice(0, 60)}`).join(' | ')],
        ...Object.entries(bashHeld).map(([k, r]) => [`the main thread's ${k} is refused`, held(r, /MANAGER DOES NO WORK: /), said(r)]),
        ['the refusal names the git subcommand', /git commit/.test(commit.stderr), said(commit)],
        ['the manager refusal carries its Why sentence', /Why: the top tier is paid for judgement, and the cheapest tier that holds the rules does the rest\./.test(commit.stderr), said(commit)],
        ['an agent\'s Edit of a repository file passes', passes(agentEdit), said(agentEdit)],
        ['an agent\'s git commit passes', passes(agentCommit), said(agentCommit)],
        ['an agent\'s redirect into the repository passes', passes(agentRedirect), said(agentRedirect)],
      ]);
    },
  },
  {
    name: 'hold 3 (manager): what passes on the main thread: reads, git reads, listings, /dev/null, a file descriptor, the scratchpad, a plan file',
    guards: ['hm_devnull', 'hm_scratch', 'hm_listing', 'hm_plan'],
    run(m, dir, h) {
      const w = world(h);
      const tr = h.transcript([typed(h, 0, 'Go.')]);
      const main = (command) => w.run(dir, call('Bash', { command }, tr, { cwd: w.launch }));
      const rows = [
        ['git status', main('git status')], ['git log -3', main('git log -3 --oneline')], ['git diff', main('git diff --stat')],
        ['git branch', main('git branch')], ['git branch -a', main('git branch -a')], ['git tag -l', main('git tag -l')],
        ['dev null', main('echo x > /dev/null')], ['fd to stderr', main('echo x >&2')],
        ['a quoted arrow', main('echo "a > b"')], ['a commit message naming git commit', main('echo "git commit is held" | wc -w')],
        ['git as an argument', main('echo git commit')],
      ];
      // Lines that are no reader and that this hold does not refuse: the readers hold, which judges after it, refuses them with its own words.
      const notReaders = [
        ['git stash list', main('git stash list')], ['fd', main('node -v 2>&1')],
        ['scratchpad redirect', main(`echo hi > ${w.scratch}`)], ['scratchpad tee', main(`echo hi | tee ${w.scratch}`)], ['scratchpad sed', main(`sed -i s/a/b/ ${w.scratch}`)],
        ['node code with a comparison', main('node -e "console.log(2 > 1)"')],
      ];
      const planW = w.run(dir, call('Write', { file_path: w.plan, content: 'x' }, tr));
      const scratchW = w.run(dir, call('Edit', { file_path: w.scratch, old_string: 'a', new_string: 'b' }, tr));
      const nested = w.run(dir, call('Write', { file_path: join(w.home, '.claude', 'plans', 'sub', 'p.md'), content: 'x' }, tr));
      return h.assertAll([
        ...rows.map(([k, r]) => [`${k} passes`, passes(r), said(r)]),
        ...notReaders.map(([k, r]) => [`${k} passes the manager hold, and only the readers hold refuses it`, !/MANAGER DOES NO WORK/.test(r.stderr) && held(r, /^NOT A READER: /), said(r)]),
        ['a plan file directly under the plans folder passes', passes(planW), said(planW)],
        ['a file in the scratchpad passes', passes(scratchW), said(scratchW)],
        ['a file in a folder below the plans folder is refused', held(nested, /MANAGER DOES NO WORK/), said(nested)],
      ]);
    },
  },
  {
    name: 'holds: a hold that throws passes the call and prints one line to the error output, and does not stop the other holds',
    guards: ['hx_catch'],
    run(m, dir, h) {
      const w = world(h);
      const stopTr = h.transcript([typed(h, 0, 'Stop.')]);
      const goTr = h.transcript([typed(h, 0, 'Go.')]);
      const lines = (r) => r.stderr.split('\n').filter(Boolean);
      const word = w.run(dir, call('Bash', { command: 'ls' }, stopTr), { HOOK_DISPATCH_THROW: 'word' });
      const wordMgr = w.run(dir, call('Bash', { command: 'git commit -m x' }, stopTr), { HOOK_DISPATCH_THROW: 'word' });
      const w2 = world(h);
      w2.run(dir, call('AskUserQuestion', { questions: [] }, goTr));
      const latch = w2.run(dir, call('Bash', { command: 'ls' }, goTr), { HOOK_DISPATCH_THROW: 'latch' });
      const mgr = w.run(dir, call('Write', { file_path: w.repoFile, content: 'x' }, goTr), { HOOK_DISPATCH_THROW: 'manager' });
      const mgrRead = w.run(dir, call('Read', { file_path: '/x' }, goTr), { HOOK_DISPATCH_THROW: 'manager' });
      return h.assertAll([
        ['a stop hold that throws lets the Bash pass with one line', word.status === 0 && lines(word).length === 1 && /the typed word hold failed and let the call pass/.test(word.stderr), said(word)],
        ['and the manager hold still judges the call', held(wordMgr, /MANAGER DOES NO WORK/), said(wordMgr)],
        ['a latch hold that throws lets the Bash pass with one line', latch.status === 0 && lines(latch).length === 1 && /the latch hold failed and let the call pass/.test(latch.stderr), said(latch)],
        ['a manager hold that throws lets the write of a repository file pass with one line', mgr.status === 0 && lines(mgr).length === 1 && /the manager hold failed and let the call pass/.test(mgr.stderr), said(mgr)],
        ['a read is never refused', mgrRead.status === 0, said(mgrRead)],
      ]);
    },
  },
  {
    name: 'dispatch Stop: on the main thread stop-guard.mjs of this folder runs exactly once with the payload on its input, with no shim in any repository and with two, and its refusal is returned; an agent\'s Stop does not run it',
    guards: ['hs_run', 'hs_once', 'hs_refuse'],
    run(m, dir, h) {
      const log = join(h.tmp('dp-log-'), 'runs.txt');
      const stub = (code) => `import { appendFileSync, readFileSync } from 'node:fs';\nconst p = JSON.parse(readFileSync(0, 'utf8'));\nappendFileSync(${JSON.stringify(log)}, p.hook_event_name + '\\n');\n${code}\n`;
      const runs = () => (existsSync(log) ? readFileSync(log, 'utf8').split('\n').filter(Boolean).length : 0);
      const refusing = hubCopy(h, dir, [], { 'stop-guard.mjs': stub("process.stderr.write('planted stop refusal\\n'); process.exit(2);") });
      const none = disp(h, refusing, 'Stop', { transcript_path: '/nowhere' });
      const afterNone = runs();
      const hooks = { Stop: [{ matcher: '', hooks: [shim('stop-guard.sh'), shim('stop-guard.sh')] }] };
      const launch = h.tmp('dp-launch-');
      planted(h, hooks, 'one', launch);
      planted(h, hooks, 'two', launch);
      const two = disp(h, refusing, 'Stop', { transcript_path: '/nowhere' }, { launch });
      const afterTwo = runs();
      const agent = disp(h, refusing, 'Stop', { transcript_path: '/nowhere', agent_id: 'ag1' });
      const afterAgent = runs();
      const clean = hubCopy(h, dir, [], { 'stop-guard.mjs': stub('process.exit(0);') });
      const quiet = disp(h, clean, 'Stop', { transcript_path: '/nowhere' }, { launch });
      const afterQuiet = runs();
      return h.assertAll([
        ['with no shim anywhere it ran once, with the Stop payload, and its refusal came back as exit 2 with its words', none.status === 2 && /planted stop refusal/.test(none.stderr) && afterNone === 1, said(none) + afterNone],
        ['with two repositories naming the shim four times it ran once more and its refusal came back', two.status === 2 && /planted stop refusal/.test(two.stderr) && afterTwo - afterNone === 1, said(two) + (afterTwo - afterNone)],
        ['an agent\'s Stop does not run it from here', agent.status === 0 && afterAgent === afterTwo, said(agent)],
        ['a stop guard that passes, with the shim named four times, ran once, not twice or five times, and leaves the stop through with nothing printed', passes(quiet) && afterQuiet - afterAgent === 1, said(quiet) + (afterQuiet - afterAgent)],
      ]);
    },
  },
  {
    name: 'hold 0 (read): a start whose transcript holds no read of the three standing pages refuses a main-thread Bash, Edit and Agent send with the pages named, passes reads, an agent, and sets no latch; reading all three whole lifts it',
    guards: ['rd_hold', 'rd_agent', 'rd_reads', 'rd_why', 'rd_no_latch', 'rd_lift', 'rd_taskstop'],
    run(m, dir, h) {
      const w = world(h);
      const hub = pagedHub(h, dir);
      const start = h.transcript([typed(h, 0, 'Do the next thing. Go.')]);
      const bashR = reading(w, hub, call('Bash', { command: 'ls' }, start));
      const edit = reading(w, hub, call('Write', { file_path: w.scratch, content: 'x' }, start));
      const send = reading(w, hub, call('Agent', { prompt: 'x' }, start));
      const read = reading(w, hub, call('Read', { file_path: join(hub, STANDING[0]) }, start));
      const grep = reading(w, hub, call('Grep', { pattern: 'x', path: hub }, start));
      const agentBash = reading(w, hub, call('Bash', { command: 'ls' }, start, { agent_id: 'ag1' }));
      const stopMain = reading(w, hub, call('TaskStop', { task_id: 'bk7x3q9zd' }, start));
      const files = readdirSync(w.latch);
      const read3 = h.transcript([typed(h, 0, 'Do the next thing. Go.'), ...readAllThree(h, 1, hub)]);
      const lifted = reading(w, hub, call('Bash', { command: 'ls' }, read3));
      const lines = (r) => r.stderr.split('\n').filter(Boolean).length;
      return h.assertAll([
        ['a main-thread Bash is refused with the name in capitals, what passes, and what lifts it', held(bashR, /^STANDING PAGES UNREAD: .*may only read.*Only reads pass, and TaskStop on the main thread; an agent's calls are not held.*Read each in full.*lift/s), said(bashR)],
        ['the refusal names each of the three pages with its path in the hub copy and its lines', STANDING.every((rel) => bashR.stderr.includes(`${hub}/${rel} (every line, ${PAGE_LINES[rel]} lines)`)), said(bashR)],
        ['the refusal carries its Why sentence', /Why: every other rule rests on the standing pages, because a session that has not read the rules cannot follow them\./.test(bashR.stderr), said(bashR)],
        ['a write and an Agent send are refused by it too', held(edit, /STANDING PAGES UNREAD/) && held(send, /STANDING PAGES UNREAD/), said(edit) + said(send)],
        ['a Read and a Grep pass with nothing printed', passes(read) && passes(grep), said(read) + said(grep)],
        ['an agent\'s Bash is not held by it', passes(agentBash), said(agentBash)],
        ['the main thread\'s TaskStop passes with nothing printed, so a session can always stop what it started', passes(stopMain), said(stopMain)],
        ['no latch was written', files.length === 0 && lines(bashR) === 1, files.join(',')],
        ['after the three pages are read whole a Bash passes with nothing printed', passes(lifted), said(lifted)],
      ]);
    },
  },
  {
    name: 'hold 0 (read): what counts as read whole: parts that between them cover every line, the line numbers in the text alone, a read in a hub checkout beneath the launch folder; and what counts for nothing: part of a page, an errored result, a total from other text, a copy that is not the hub\'s',
    guards: ['rd_partial', 'rd_stale', 'rd_error', 'rd_other_copy', 'rd_numlines', 'rd_text_form', 'rd_checkout'],
    run(m, dir, h) {
      const w = world(h);
      const hub = pagedHub(h, dir);
      const base = [typed(h, 0, 'Go.')];
      const [pg, nv, hb] = STANDING;
      const last = (rel) => PAGE_LINES[rel] + 1;
      const others = (skip) => STANDING.flatMap((rel, k) => (rel === skip ? [] : readAll(h, 10 + k * 2, `o${k}`, hub, rel)));
      const check = (extra) => reading(w, hub, call('Bash', { command: 'ls' }, h.transcript([...base, ...extra])));
      const parts = check([...readOf(h, 1, 'a1', join(hub, hb), hb, 1, 3), ...readOf(h, 3, 'a2', join(hub, hb), hb, 4, last(hb)), ...others(hb)]);
      const textOnly = check(STANDING.flatMap((rel, k) => readAll(h, 1 + k * 2, `t${k}`, hub, rel, { form: 'text' })));
      const partial = check([...readOf(h, 1, 'p1', join(hub, nv), nv, 1, 3), ...others(nv)]);
      const stale = check([...readAll(h, 1, 's1', hub, nv, { total: 40 }), ...others(nv)]);
      const errored = check([...readAll(h, 1, 'e1', hub, pg, { isError: true }), ...others(pg)]);
      const elsewhere = h.tmp('dp-else-');
      mkdirSync(join(elsewhere, 'plans', 'native'), { recursive: true });
      writeFileSync(join(elsewhere, pg), pageRows(pg).join('\n') + '\n');
      const copyRead = check([...readAll(h, 1, 'c1', elsewhere, pg), ...others(pg)]);
      // A hub checkout beneath the launch folder: a folder with its own .git and the dispatcher's file and the doctrine's index.
      const launch = h.tmp('dp-launch-');
      const co = join(launch, 'hubcopy');
      mkdirSync(join(co, '.git'), { recursive: true });
      mkdirSync(join(co, 'plans', 'native'), { recursive: true });
      mkdirSync(join(co, 'doctrine'), { recursive: true });
      for (const f of ['hook-dispatch.mjs', 'DOCTRINE.md']) writeFileSync(join(co, f), 'planted\n');
      for (const rel of STANDING) writeFileSync(join(co, rel), pageRows(rel).join('\n') + '\n');
      const atCheckout = disp(h, hub, 'PreToolUse', call('Bash', { command: 'ls' }, h.transcript([...base, ...readAllThree(h, 1, co)])), { launch, env: { HOOK_DISPATCH_READ_HOLD: 'on' } });
      return h.assertAll([
        ['a page read in two parts that between them cover every line counts', passes(parts), said(parts)],
        ['a result with line numbers in its text and no record of its own counts', passes(textOnly), said(textOnly)],
        ['part of a page leaves it due, and the refusal names that page alone', held(partial, /STANDING PAGES UNREAD: .*never\.md/s) && !/page\.md|doctrine\/hub\.md/.test(partial.stderr), said(partial)],
        ['a result whose total is not the page\'s now counts for nothing', held(stale, /STANDING PAGES UNREAD: .*never\.md/s), said(stale)],
        ['an errored result counts for nothing', held(errored, /STANDING PAGES UNREAD: .*page\.md/s), said(errored)],
        ['a copy of a page that is not in a hub counts for nothing', held(copyRead, /STANDING PAGES UNREAD: .*page\.md/s), said(copyRead)],
        ['a read of the pages in a hub checkout beneath the launch folder counts', passes(atCheckout), said(atCheckout)],
      ]);
    },
  },
  {
    name: 'hold 0 (read): the read is due again after a compaction, a read after it lifts it again, a resumed transcript is judged by the same reads since its last start or compaction, and a transcript that cannot be read or whose pages cannot be found leaves the call through',
    guards: ['rd_compaction', 'rd_unknown'],
    run(m, dir, h) {
      const w = world(h);
      const hub = pagedHub(h, dir);
      const before = h.transcript([typed(h, 0, 'Go.'), ...readAllThree(h, 1, hub)]);
      const after = h.transcript([typed(h, 0, 'Go.'), ...readAllThree(h, 1, hub), ...compaction(h, 20), typed(h, 22, 'Carry on. Go.')]);
      const again = h.transcript([typed(h, 0, 'Go.'), ...readAllThree(h, 1, hub), ...compaction(h, 20), typed(h, 22, 'Carry on. Go.'), ...readAllThree(h, 30, hub)]);
      const call1 = (tr) => reading(w, hub, call('Bash', { command: 'ls' }, tr));
      const resumed = call1(before);
      const compacted = call1(after);
      const lifted = call1(again);
      const noFile = call1(join(h.tmp('dp-nofile-'), 'nothing.jsonl'));
      const bare = reading(w, hub, { tool_name: 'Bash', tool_input: { command: 'ls' } });
      const bareHub = hubCopy(h, dir);
      const noPages = reading(w, bareHub, call('Bash', { command: 'ls' }, after));
      return h.assertAll([
        ['a transcript with the three reads since its start passes, a resumed one too', passes(resumed), said(resumed)],
        ['after a compaction the pages are due again and a Bash is refused', held(compacted, /STANDING PAGES UNREAD/), said(compacted)],
        ['reading them after the compaction lifts it', passes(lifted), said(lifted)],
        ['a transcript file that does not exist leaves the call through, with nothing printed', passes(noFile), said(noFile)],
        ['a call with no transcript leaves the call through', passes(bare), said(bare)],
        ['a hub copy that holds none of the pages leaves the call through', passes(noPages), said(noPages)],
      ]);
    },
  },
  {
    name: 'hold 1 (waiting): a typed message with the word stop still waiting in the queue holds a main-thread Bash and an agent\'s Edit, the refusal says a message is waiting and prints it word for word, reads and the main thread\'s TaskStop pass, and no latch is set',
    guards: ['wq_hold', 'wq_stop_text', 'wq_print', 'wq_why'],
    run(m, dir, h) {
      const w = world(h);
      const said1 = 'Stop. Wait for me.';
      const tr = h.transcript([typed(h, 0, 'Go.'), h.tool(1, 'b1', 'Bash', { command: 'ls' }), h.result(2, 'b1', 'clean'), enqueue(h, 5, said1)]);
      const bashR = w.run(dir, call('Bash', { command: 'ls' }, tr));
      const agentEdit = w.run(dir, call('Edit', { file_path: '/x/y.txt', old_string: 'a', new_string: 'b' }, tr, { agent_id: 'ag1' }));
      const read = w.run(dir, call('Read', { file_path: '/x/y.txt' }, tr));
      const stopTask = w.run(dir, call('TaskStop', { task_id: 'bk7x3q9zd' }, tr));
      const exitPlan = w.run(dir, call('ExitPlanMode', {}, tr));
      return h.assertAll([
        ['a main-thread Bash is refused, opening MESSAGE WAITING, with what passes and what lifts it', held(bashR, /^MESSAGE WAITING: .*not yet delivered.*Only reads pass, TaskStop.*go, ok, continue, approved, yes.*approval of a plan at the button/s), said(bashR)],
        ['the refusal prints the waiting message word for word', bashR.stderr.includes(`--- message 1 of 1 ---\n${said1}\n--- end ---`), said(bashR)],
        ['the refusal carries its Why sentence', /Why: a message that waits in the queue while a turn runs is not seen by the session, so without the hold the work goes on over it and it is never answered\./.test(bashR.stderr), said(bashR)],
        ['an agent\'s Edit is refused by it too', held(agentEdit, /MESSAGE WAITING/), said(agentEdit)],
        ['a Read and the main thread\'s TaskStop pass, and ExitPlanMode is refused', passes(read) && passes(stopTask) && held(exitPlan, /MESSAGE WAITING/), said(read) + said(exitPlan) + said(stopTask)],
        ['no latch was written for the main thread; the agent the hold refused is held by its own', readdirSync(w.latch).filter((f) => !/\.agent-/.test(f)).length === 0, readdirSync(w.latch).join(',')],
      ]);
    },
  },
  {
    name: 'hold 1 (waiting): a typed message with no go-word still waiting in the queue holds new starts as a delivered one does, prints itself, and passes Bash, a plan file in plan mode and the scratchpad; an agent is not held; and a waiting go message lifts nothing',
    guards: ['wq_correction', 'wq_new_text', 'wq_nolift', 'hw_agent_free'],
    run(m, dir, h) {
      const w = world(h);
      const said1 = 'Change the plan first, and drop the third step.';
      const tr = h.transcript([typed(h, 0, 'Go.'), enqueue(h, 5, said1)]);
      const send = w.run(dir, call('Agent', { prompt: 'x' }, tr));
      const edit = w.run(dir, call('Edit', { file_path: w.repoFile, old_string: 'a', new_string: 'b' }, tr));
      const bashR = w.run(dir, call('Bash', { command: 'ls' }, tr));
      const planW = w.run(dir, call('Write', { file_path: w.plan, content: 'x' }, tr, { permission_mode: 'plan' }));
      const scratchW = w.run(dir, call('Write', { file_path: w.scratch, content: 'x' }, tr));
      const agentSend = w.run(dir, call('Agent', { prompt: 'x' }, tr, { agent_id: 'ag1' }));
      // a delivered correction, then a go message that is still waiting: the session has not seen the go, so the correction stands
      const goWaits = h.transcript([typed(h, 0, 'Ok but change the plan first.'), enqueue(h, 5, 'Fine, carry on with it. Go.')]);
      const stillHeld = w.run(dir, call('Agent', { prompt: 'x' }, goWaits));
      const stopThenGo = h.transcript([typed(h, 0, 'Stop.'), enqueue(h, 5, 'Fine, ok')]);
      const stopHeld = w.run(dir, call('Bash', { command: 'ls' }, stopThenGo));
      return h.assertAll([
        ['an Agent send is refused, opening MESSAGE WAITING, with what is held, what passes and what lifts it', held(send, /^MESSAGE WAITING: .*not yet delivered.*starts nothing new.*Reads, Bash, plan mode set in the app and the button pass.*go, ok, continue, approved, yes.*approval of a plan at the button/s), said(send)],
        ['it prints the waiting message word for word', send.stderr.includes(`--- message 1 of 1 ---\n${said1}\n--- end ---`), said(send)],
        ['a repository Edit is refused by it', held(edit, /MESSAGE WAITING/), said(edit)],
        ['a Bash passes', passes(bashR), said(bashR)],
        ['a plan file written in plan mode and a scratchpad file pass', passes(planW) && passes(scratchW), said(planW) + said(scratchW)],
        ['an agent already running is not held', passes(agentSend), said(agentSend)],
        ['a go message still waiting lifts no correction: the Agent send is held, and the refusal prints the go message', held(stillHeld, /MESSAGE WAITING/) && stillHeld.stderr.includes('Fine, carry on with it. Go.'), said(stillHeld)],
        ['a go message still waiting lifts no stop: a Bash is held', held(stopHeld, /MESSAGE WAITING/), said(stopHeld)],
        ['no latch was written', readdirSync(w.latch).length === 0, readdirSync(w.latch).join(',')],
      ]);
    },
  },
  {
    name: 'hold 1 (waiting): a message the session has been given, one the queue let go of, a worker\'s hand-back and a task notification waiting in the queue, one overtaken by a message typed after it that arrived, and a waiting go message alone hold nothing',
    guards: ['wq_delivered', 'wq_count', 'wq_harness', 'wq_given', 'hw_correction_lift'],
    run(m, dir, h) {
      const w = world(h);
      const stopText = 'Stop. The build now.';
      const run1 = (entries, tool = 'Bash') => (tool === 'Agent' ? w.run(dir, stepSend(w, h.transcript([...pageApproved(h, w), ...entries]))) : w.run(dir, call(tool, { command: 'ls' }, h.transcript(entries))));
      // delivered between tool calls: its words arrive as the attachment and the queue removes it; the delivered stop holds, as a delivered one, not as a waiting one
      const absorbedStop = run1([typed(h, 0, 'Go.'), enqueue(h, 5, stopText), absorbed(h, 6, stopText), removed(h, 6, stopText)]);
      // delivered, and the queue never logged its release: the count says it still waits, and its words say it arrived
      const arrivedNoLog = run1([typed(h, 0, 'Go.'), enqueue(h, 5, stopText), absorbed(h, 5, stopText)]);
      // the queue let go of it (a dequeue) and no delivery carries its words, as a slash command is delivered
      const letGo = run1([typed(h, 0, 'Go.'), enqueue(h, 5, stopText), dequeue(h, 6)]);
      const handBackQ = run1([typed(h, 0, 'Go.'), enqueue(h, 5, '<agent-message from="worker-one">\n[Subagent hand-back] DONE\nThe step ended there.\nStop.\n</agent-message>')]);
      const noticeQ = run1([typed(h, 0, 'Go.'), enqueue(h, 5, '<task-notification> the task ended.\nStop. </task-notification>')]);
      // a waiting stop that a later-typed message, delivered, has overtaken
      const overtaken = run1([typed(h, 0, 'Go.'), enqueue(h, 5, 'Stop. The work.'), enqueue(h, 6, 'Fine, ok'), dequeue(h, 7), typed(h, 8, 'Fine, ok')]);
      // a go message waiting alone, after a delivered go: no correction, nothing to hold
      const goAlone = run1([typed(h, 0, 'Go.'), enqueue(h, 5, 'Carry on with the next one. Go.')], 'Agent');
      const empty = run1([typed(h, 0, 'Go.'), enqueue(h, 5, '   ')]);
      return h.assertAll([
        ['a stop delivered as an attachment and removed from the queue holds as a delivered stop, not as a waiting message', held(absorbedStop, /^STOP: /) && !/MESSAGE WAITING/.test(absorbedStop.stderr), said(absorbedStop)],
        ['a stop whose words arrived while the queue still counts it holds as a delivered stop, not as a waiting message', held(arrivedNoLog, /^STOP: /) && !/MESSAGE WAITING/.test(arrivedNoLog.stderr), said(arrivedNoLog)],
        ['an enqueue the queue let go of with a dequeue holds nothing', passes(letGo), said(letGo)],
        ['a worker\'s hand-back waiting in the queue holds nothing, though it carries the word stop', passes(handBackQ), said(handBackQ)],
        ['a task notification waiting in the queue holds nothing', passes(noticeQ), said(noticeQ)],
        ['a waiting stop overtaken by a later message that arrived holds nothing', passes(overtaken), said(overtaken)],
        ['a go message waiting alone starts no hold', passes(goAlone), said(goAlone)],
        ['an empty message waiting holds nothing', passes(empty), said(empty)],
      ]);
    },
  },
  {
    name: 'hold 4 (approved page): a write of a plan file on the main thread outside plan mode is refused with the words, in plan mode it passes, and where the call does not say its mode, for an agent, for a read and for a file outside the plans folder it is not held by this hold',
    guards: ['pl_hold', 'pl_plan_mode', 'pl_unknown', 'pl_agent', 'pl_why', 'pl_scope', 'pl_no_latch'],
    run(m, dir, h) {
      const w = world(h);
      const tr = h.transcript([typed(h, 0, 'Go.')]);
      const writer = planWriter(h, dir, w, tr);
      const outside = (tool, input, mode, extra = {}) => (extra.agent_id ? writer(tool, input, { permission_mode: mode }) : w.run(dir, call(tool, input, tr, { permission_mode: mode, ...extra })));
      const write = outside('Write', { file_path: w.plan, content: 'x' }, 'default');
      const edit = outside('Edit', { file_path: w.plan, old_string: 'a', new_string: 'b' }, 'auto');
      const multi = outside('MultiEdit', { file_path: w.plan, edits: [] }, 'acceptEdits');
      const nb = outside('NotebookEdit', { notebook_path: w.plan, new_source: 'x' }, 'bypassPermissions');
      const tilde = outside('Write', { file_path: '~/.claude/plans/p.md', content: 'x' }, 'default');
      const files = readdirSync(w.latch);
      const inPlan = outside('Write', { file_path: w.plan, content: 'x' }, 'plan');
      const inPlanEdit = outside('Edit', { file_path: w.plan, old_string: 'a', new_string: 'b' }, 'plan');
      const noMode = w.run(dir, call('Write', { file_path: w.plan, content: 'x' }, tr));
      const emptyMode = outside('Write', { file_path: w.plan, content: 'x' }, '');
      const agent = outside('Write', { file_path: w.plan, content: 'x' }, 'default', { agent_id: 'ag1' });
      const read = outside('Read', { file_path: w.plan }, 'default');
      const scratch = outside('Write', { file_path: w.scratch, content: 'x' }, 'default');
      const repoOutside = outside('Write', { file_path: w.repoFile, content: 'x' }, 'default');
      const repoInPlan = outside('Write', { file_path: w.repoFile, content: 'x' }, 'plan');
      const thrown = w.run(dir, call('Write', { file_path: w.plan, content: 'x' }, tr, { permission_mode: 'default' }), { HOOK_DISPATCH_THROW: 'plan' });
      return h.assertAll([
        ['a Write of a plan file outside plan mode is refused, opening its name, with what passes and what lifts it', held(write, /^PLAN FILE WRITE OUTSIDE PLAN MODE: .*unless the call is made in plan mode, where the button follows.*Reads, an agent's calls.*Entering plan mode lifts it/s), said(write)],
        ['the refusal carries its Why sentence', /Why: an approved page is changed only by a change that is written and approved, and the button follows only in plan mode, so a write outside it puts work under a page nobody approved\./.test(write.stderr), said(write)],
        ['an Edit, a MultiEdit and a NotebookEdit of a plan file outside plan mode are refused too, in each mode the harness has', held(edit, /PLAN FILE WRITE OUTSIDE PLAN MODE/) && held(multi, /PLAN FILE WRITE OUTSIDE PLAN MODE/) && held(nb, /PLAN FILE WRITE OUTSIDE PLAN MODE/), said(edit) + said(multi) + said(nb)],
        ['a path written with the tilde is the same folder', held(tilde, /PLAN FILE WRITE OUTSIDE PLAN MODE/), said(tilde)],
        ['no latch was written', files.length === 0, files.join(',')],
        ['in plan mode a Write and an Edit of a plan file pass with nothing printed', passes(inPlan) && passes(inPlanEdit), said(inPlan) + said(inPlanEdit)],
        ['where the call does not say its mode the write passes, as before (the harness has not told the mode)', passes(noMode) && passes(emptyMode), said(noMode) + said(emptyMode)],
        ['an agent\'s write of a plan file passes', passes(agent), said(agent)],
        ['a Read of a plan file passes', passes(read), said(read)],
        ['a write in the scratchpad outside plan mode passes', passes(scratch), said(scratch)],
        ['a repository file is still refused by the manager hold, in plan mode and outside it', held(repoOutside, /MANAGER DOES NO WORK/) && held(repoInPlan, /MANAGER DOES NO WORK/), said(repoOutside) + said(repoInPlan)],
        ['a plan file hold that throws passes the write with one line to the error output', thrown.status === 0 && thrown.stdout === '' && thrown.stderr.split('\n').filter(Boolean).length === 1 && /the plan file hold failed and let the call pass/.test(thrown.stderr), said(thrown)],
      ]);
    },
  },
  {
    name: 'drawn page: with the three standing pages read and the procedure not, a main-thread Write and Edit of a file under the plans folder are refused in plan mode with the words that open PROCEDURE UNREAD, the planted procedure\'s path and its Why, and no latch is written',
    guards: ['dr_hold', 'dr_no_latch'],
    run(m, dir, h) {
      const w = world(h);
      const hub = drawnHub(h, dir);
      const tr = h.transcript([typed(h, 0, 'Go.'), ...readAllThree(h, 1, hub)]);
      const inPlan = (tool, input) => reading(w, hub, call(tool, input, tr, { permission_mode: 'plan' }));
      const write = inPlan('Write', { file_path: w.plan, content: 'x' });
      const edit = inPlan('Edit', { file_path: w.plan, old_string: 'a', new_string: 'b' });
      const files = readdirSync(w.latch);
      const lines = write.stderr.split('\n').filter(Boolean).length;
      return h.assertAll([
        ['a Write of a page in plan mode is refused, opening PROCEDURE UNREAD, with what is held and what lifts it', held(write, /^PROCEDURE UNREAD: .*read whole since the session's last compaction.*Only this write is held, and it sets no latch.*Read the file in full.*A compaction makes the read due again/s), said(write)],
        ['the refusal names the planted procedure by its path with its lines', write.stderr.includes(`${hub}/${PROCEDURE} (every line, ${PAGE_LINES[PROCEDURE]} lines)`), said(write)],
        ['the refusal ends with its Why sentence', write.stderr.trim().endsWith('and its run stopped at the landing.') && /Why: on 1 December 2026 a page was drawn after a compaction from a read of the procedure made before it/.test(write.stderr), said(write)],
        ['an Edit of a page in plan mode is refused the same way', held(edit, /^PROCEDURE UNREAD: /), said(edit)],
        ['no latch file is written and the refusal is one line', files.length === 0 && lines === 1, files.join(',') + lines],
      ]);
    },
  },
  {
    name: 'drawn page: the procedure read whole in one result lets the Write of a page pass, so does a read in two results that between them return every line, and a read of part of it leaves the Write refused',
    guards: ['dr_hold'],
    run(m, dir, h) {
      const w = drawnWorld(h, dir);
      const last = PAGE_LINES[PROCEDURE] + 1;
      const base = [typed(h, 0, 'Go.'), ...readAllThree(h, 1, w.hub)];
      const writeWith = (extra) => reading(w.w, w.hub, call('Write', { file_path: w.w.plan, content: 'x' }, h.transcript([...base, ...extra]), { permission_mode: 'plan' }));
      const one = writeWith(readAll(h, 10, 'pr1', w.hub, PROCEDURE));
      const two = writeWith([...readOf(h, 10, 'pr2', join(w.hub, PROCEDURE), PROCEDURE, 1, 3), ...readOf(h, 12, 'pr3', join(w.hub, PROCEDURE), PROCEDURE, 4, last)]);
      const part = writeWith(readOf(h, 10, 'pr4', join(w.hub, PROCEDURE), PROCEDURE, 1, 3));
      return h.assertAll([
        ['the procedure read in one result lets the Write pass with nothing printed', passes(one), said(one)],
        ['the procedure read in two results that between them return every line lets the Write pass', passes(two), said(two)],
        ['part of the procedure read leaves the Write refused', held(part, /^PROCEDURE UNREAD: /), said(part)],
      ]);
    },
  },
  {
    name: 'drawn page: a whole read of the procedure made before a compaction does not count and the Write is refused, and a whole read made after the compaction lets it pass',
    guards: ['dr_compaction'],
    run(m, dir, h) {
      const w = drawnWorld(h, dir);
      const pre = [typed(h, 0, 'Go.'), ...readAllThree(h, 1, w.hub), ...readAll(h, 8, 'pc1', w.hub, PROCEDURE), ...compaction(h, 20), typed(h, 22, 'Carry on. Go.'), ...readAllThree(h, 30, w.hub)];
      const writeOf = (entries) => reading(w.w, w.hub, call('Write', { file_path: w.w.plan, content: 'x' }, h.transcript(entries), { permission_mode: 'plan' }));
      const before = writeOf(pre);
      const after = writeOf([...pre, ...readAll(h, 40, 'pc2', w.hub, PROCEDURE)]);
      return h.assertAll([
        ['with a whole read before the compaction and none after it the Write is refused', held(before, /^PROCEDURE UNREAD: /), said(before)],
        ['with a whole read after the compaction the Write passes', passes(after), said(after)],
      ]);
    },
  },
  {
    name: 'drawn page: an agent\'s Write of a page, a main-thread Read of a page and a Write outside the plans folder are not held by it, nor is a Write with the read hold set aside or in a hub that holds no procedure',
    guards: ['dr_agent'],
    run(m, dir, h) {
      const w = drawnWorld(h, dir);
      const tr = h.transcript([typed(h, 0, 'Go.'), ...readAllThree(h, 1, w.hub)]);
      const agent = planWriter(h, w.hub, w.w, tr)('Write', { file_path: w.w.plan, content: 'x' }, { permission_mode: 'plan' }, { HOOK_DISPATCH_READ_HOLD: 'on' });
      const read = reading(w.w, w.hub, call('Read', { file_path: w.w.plan }, tr, { permission_mode: 'plan' }));
      const outside = reading(w.w, w.hub, call('Write', { file_path: w.w.repoFile, content: 'x' }, tr, { permission_mode: 'plan' }));
      const scratch = reading(w.w, w.hub, call('Write', { file_path: w.w.scratch, content: 'x' }, tr, { permission_mode: 'plan' }));
      const off = w.w.run(w.hub, call('Write', { file_path: w.w.plan, content: 'x' }, tr, { permission_mode: 'plan' }));
      const bare = pagedHub(h, dir);
      const noProcedure = reading(w.w, bare, call('Write', { file_path: w.w.plan, content: 'x' }, h.transcript([typed(h, 0, 'Go.'), ...readAllThree(h, 1, bare)]), { permission_mode: 'plan' }));
      return h.assertAll([
        ['an agent\'s Write of a page passes with nothing printed', passes(agent), said(agent)],
        ['a main-thread Read of a page passes with nothing printed', passes(read), said(read)],
        ['a Write of a file outside the plans folder is answered with no words that open PROCEDURE UNREAD', gaveNoMessage(outside, '^PROCEDURE UNREAD'), said(outside)],
        ['a Write in the scratchpad passes with nothing printed', passes(scratch), said(scratch)],
        ['with the read hold set aside the Write of a page passes', passes(off), said(off)],
        ['in a hub that holds no procedure file the Write of a page passes', passes(noProcedure), said(noProcedure)],
      ]);
    },
  },
  {
    name: 'drawn page: a drawn page hold that throws passes the Write with one line to the error output that names the drawn page hold',
    guards: [],
    run(m, dir, h) {
      const w = drawnWorld(h, dir);
      const tr = h.transcript([typed(h, 0, 'Go.'), ...readAllThree(h, 1, w.hub)]);
      const payload = call('Write', { file_path: w.w.plan, content: 'x' }, tr, { permission_mode: 'plan' });
      const plain = reading(w.w, w.hub, payload);
      const thrown = w.w.run(w.hub, payload, { HOOK_DISPATCH_READ_HOLD: 'on', HOOK_DISPATCH_THROW: 'drawn' });
      const lines = thrown.stderr.split('\n').filter(Boolean);
      return h.assertAll([
        ['without the fault the Write is refused by the drawn page hold', held(plain, /^PROCEDURE UNREAD: /), said(plain)],
        ['with the fault the Write passes, and one line says the drawn page hold failed', thrown.status === 0 && thrown.stdout === '' && lines.length === 1 && /the drawn page hold failed and let the call pass/.test(lines[0]), said(thrown)],
      ]);
    },
  },
  {
    name: 'hold 6 (run tier): on the main thread a send is refused while a top-tier model serves, with the words that say the switch is made in the app and the state line says it is wanted; a model command after the newest reply is read; an agent, a read and an unknown model pass',
    guards: ['rt_hold', 'rt_agent', 'rt_command', 'rt_line', 'rt_no_latch'],
    run(m, dir, h) {
      const w = world(h);
      // Each send is a step of a planted page that stands as approved, which the send hold passes, so the hold on the run's tier is the one that judges it.
      const pg = pageApproved(h, w);
      const send = (entries, extra = {}) => w.run(dir, stepSend(w, h.transcript([...pg, ...entries]), extra));
      const fableTr = h.transcript([...pg, typed(h, 0, 'Go.'), modelReply(h, 1, 'claude-fable-5-2')]);
      const fable = w.run(dir, stepSend(w, fableTr));
      const afterRefusal = w.run(dir, call('Bash', { command: 'ls' }, fableTr));
      const files = readdirSync(w.latch);
      const opus = send([typed(h, 0, 'Go.'), modelReply(h, 1, 'claude-opus-5-5')]);
      const fableThenOpus = send([typed(h, 0, 'Go.'), modelReply(h, 1, 'claude-fable-5-2'), modelCommand(h, 2, 'claude-opus-5-5')]);
      const opusThenFable = send([typed(h, 0, 'Go.'), modelReply(h, 1, 'claude-opus-5-5'), modelCommand(h, 2, 'claude-fable-5-2')]);
      const agent = w.run(dir, call('Agent', { prompt: 'x', description: 'x' }, fableTr, { agent_id: 'ag1' }));
      const read = w.run(dir, call('Read', { file_path: '/x' }, fableTr));
      const none = send([typed(h, 0, 'Go.')]);
      const synthetic = send([typed(h, 0, 'Go.'), modelReply(h, 1, 'claude-fable-5-2'), modelReply(h, 2, '<synthetic>')]);
      return h.assertAll([
        ['with the newest reply from a fable model an Agent send exits 2 with RUN WAITS FOR ITS TIER, the model and the line', held(fable, /^RUN WAITS FOR ITS TIER: .*claude-fable-5-2.*newest reply.*The switch is made in the app, while the thread is idle.*Say in the state line that a switch to a lower tier is wanted, and end the turn\./s) && !/\/model/.test(fable.stderr), said(fable)],
        ['a Bash read after the refusal passes, so no latch was set', passes(afterRefusal) && files.length === 0, said(afterRefusal) + files.join(',')],
        ['with an opus reply the send passes', passes(opus), said(opus)],
        ['with a fable reply and a model command to opus after it the send passes', passes(fableThenOpus), said(fableThenOpus)],
        ['with an opus reply and a model command to fable after it the send is refused', held(opusThenFable, /RUN WAITS FOR ITS TIER/), said(opusThenFable)],
        ['an agent\'s own call passes', passes(agent), said(agent)],
        ['a Read passes', passes(read), said(read)],
        ['a transcript with no reply passes', passes(none), said(none)],
        ['a synthetic reply is skipped, so the fable reply before it still serves', held(synthetic, /RUN WAITS FOR ITS TIER/), said(synthetic)],
      ]);
    },
  },
  {
    name: 'tier told: after a switch from a fable model to an opus model the record holds the new model, and a send that hold 6 refused before the switch passes after it though the newest reply is still the fable one',
    guards: ['tt_write', 'tt_now'],
    run(m, dir, h) {
      const w = world(h);
      const rec = h.tmp('tier-rec-');
      const fableTr = h.transcript([...pageApproved(h, w), typed(h, 0, 'Go.'), modelReply(h, 1, 'claude-fable-5-2')]);
      const send = () => w.run(dir, stepSend(w, fableTr), { TIER_RECORD_DIR: rec });
      const before = send();
      const sw = w.run(dir, { transcript_path: fableTr, from_model: 'claude-fable-5-2', to_model: 'claude-opus-5-5', source: 'picker' }, { TIER_RECORD_DIR: rec }, 'PostModelSwitch');
      let saved = null;
      try { saved = JSON.parse(readFileSync(join(rec, 'dp-session.json'), 'utf8')); } catch { /* none written */ }
      const after = send();
      return h.assertAll([
        ['before the switch the send is refused by hold 6', held(before, /RUN WAITS FOR ITS TIER/), said(before)],
        ['the switch exits 0', sw.status === 0, said(sw)],
        ['the record holds the model switched to, the model switched from, the source and a time', !!saved && saved.model === 'claude-opus-5-5' && saved.from === 'claude-fable-5-2' && saved.source === 'picker' && Number.isFinite(Number(saved.at)), JSON.stringify(saved)],
        ['after the switch the same send passes though the newest reply is the fable one', passes(after), said(after)],
      ]);
    },
  },
  {
    name: 'tier told: a record older than the newest reply changes nothing, and the tier is the newest reply\'s',
    guards: ['tt_older'],
    run(m, dir, h) {
      const w = world(h);
      const rec = h.tmp('tier-rec-');
      writeFileSync(join(rec, 'dp-session.json'), `${JSON.stringify({ model: 'claude-opus-5-5', from: 'claude-fable-5-2', source: 'picker', at: Date.parse('2026-09-01T00:00:00Z') })}\n`);
      const fableTr = h.transcript([...pageApproved(h, w), typed(h, 0, 'Go.'), modelReply(h, 1, 'claude-fable-5-2')]);
      const r = w.run(dir, stepSend(w, fableTr), { TIER_RECORD_DIR: rec });
      return h.assertAll([
        ['the send is still refused, since the fable reply is newer than the record', held(r, /RUN WAITS FOR ITS TIER/), said(r)],
      ]);
    },
  },
  {
    name: 'tier told: after a switch to an opus model the printed line opens with the tier and holds the words about a switch to the top tier and about drawing a page, and after a switch to a fable model it holds the words about the scope and the judgement',
    guards: ['tt_words'],
    run(m, dir, h) {
      const w = world(h);
      const rec = h.tmp('tier-rec-');
      const opus = w.run(dir, { from_model: 'claude-fable-5-2', to_model: 'claude-opus-5-5', source: 'picker' }, { TIER_RECORD_DIR: rec }, 'PostModelSwitch');
      const fable = w.run(dir, { from_model: 'claude-opus-5-5', to_model: 'claude-fable-5-2', source: 'picker' }, { TIER_RECORD_DIR: rec }, 'PostModelSwitch');
      return h.assertAll([
        ['the line after a switch to opus opens with the tier', opus.status === 0 && opus.stdout.startsWith('TIER: this thread is now served by opus'), said(opus)],
        ['it says a switch to the top tier is wanted and that drawing a page is top-tier work', /a switch to the top tier is wanted/.test(opus.stdout) && /Drawing a page is top-tier work/.test(opus.stdout), said(opus)],
        ['it ends by saying the state line names the tier and says whether a switch is wanted', /state line of every final reply names the tier and says whether a switch is wanted/.test(opus.stdout), said(opus)],
        ['the line after a switch to fable opens with the tier and holds the words about the scope and the judgement', fable.status === 0 && fable.stdout.startsWith('TIER: this thread is now served by fable') && /scope, the judgement and what a run returns/.test(fable.stdout), said(fable)],
        ['it says nothing of drawing a page', !/Drawing a page/.test(fable.stdout), said(fable)],
        ['neither print holds a dollar sign', !/\$/.test(opus.stdout + fable.stdout), said(opus)],
      ]);
    },
  },
  {
    name: 'tier told: after a switch whose payload names no model to switch to nothing is printed and no record is written',
    guards: ['tt_none'],
    run(m, dir, h) {
      const w = world(h);
      const rec = h.tmp('tier-rec-');
      const r = w.run(dir, { from_model: 'claude-fable-5-2', source: 'picker' }, { TIER_RECORD_DIR: rec }, 'PostModelSwitch');
      const blank = w.run(dir, { from_model: 'claude-fable-5-2', to_model: '  ', source: 'picker' }, { TIER_RECORD_DIR: rec }, 'PostModelSwitch');
      return h.assertAll([
        ['nothing is printed and the exit is 0', r.status === 0 && r.stdout === '' && r.stderr === '', said(r)],
        ['a blank model prints nothing either', blank.status === 0 && blank.stdout === '' && blank.stderr === '', said(blank)],
        ['no record is written', readdirSync(rec).length === 0, readdirSync(rec).join(',')],
      ]);
    },
  },
  {
    name: 'tier told: before a switch with a token count set the print is one JSON object whose only key is the system message, which holds the count and the two models and no sign of money',
    guards: ['tt_before'],
    run(m, dir, h) {
      const w = world(h);
      const rec = h.tmp('tier-rec-');
      const tr = h.transcript([typed(h, 0, 'Go.'), modelReply(h, 1, 'claude-fable-5-2')]);
      const r = w.run(dir, { transcript_path: tr, from_model: 'claude-fable-5-2', to_model: 'claude-opus-5-5', requested_model: 'opus', source: 'picker', context_tokens: 182340, prompt_cache_warm: true, cache_ttl: '1h', estimated_cache_write_usd: 1.25, pricing: 'catalog' }, { TIER_RECORD_DIR: rec }, 'PreModelSwitch');
      let parsed = null;
      try { parsed = JSON.parse(r.stdout); } catch { /* not one JSON object */ }
      const msg = String(parsed?.systemMessage ?? '');
      return h.assertAll([
        ['the exit is 0 and the print parses as one JSON object', r.status === 0 && !!parsed && typeof parsed === 'object', said(r)],
        ['its only key is systemMessage', !!parsed && Object.keys(parsed).join(',') === 'systemMessage', r.stdout],
        ['the message holds the number of tokens, as plain digits', /182340 tokens/.test(msg), msg],
        ['the message holds the two models', /claude-fable-5-2/.test(msg) && /claude-opus-5-5/.test(msg), msg],
        ['the message says the cache is warm', /cache is warm/.test(msg), msg],
        ['the whole print holds no dollar sign, no estimate and not the word pricing', !/\$/.test(r.stdout) && !/1\.25/.test(r.stdout) && !/pricing/i.test(r.stdout), r.stdout],
        ['no record is written by the event before a switch', readdirSync(rec).length === 0, readdirSync(rec).join(',')],
      ]);
    },
  },
  {
    name: 'tier told: before a switch the message counts the runs this thread launched that have not returned',
    guards: ['tt_runs', 'tt_before'],
    run(m, dir, h) {
      const w = world(h);
      const rec = h.tmp('tier-rec-');
      const notice = (s, id) => ({ type: 'user', timestamp: h.ts(s), message: { role: 'user', content: `<task-notification>\n<task-id>${id}</task-id>\n<status>completed</status>\n</task-notification>` } });
      const launch = [typed(h, 0, 'Go.'), h.tool(1, 'tu-run', 'Agent', { prompt: 'x', description: 'x' }), h.result(2, 'tu-run', 'Async agent launched in background. Task ID: run-one. You will be notified.')];
      const trOut = h.transcript([...launch, modelReply(h, 3, 'claude-fable-5-2')]);
      const trBack = h.transcript([...launch, notice(3, 'run-one'), modelReply(h, 4, 'claude-fable-5-2')]);
      const trAgent = h.transcript([typed(h, 0, 'Go.'), h.tool(1, 'tu-ag', 'Agent', { prompt: 'x', description: 'x' }), h.result(2, 'tu-ag', 'agentId: run-two (working in the background)'), modelReply(h, 3, 'claude-fable-5-2')]);
      const trNone = h.transcript([typed(h, 0, 'Go.'), modelReply(h, 1, 'claude-fable-5-2')]);
      const payload = (tr) => ({ transcript_path: tr, from_model: 'claude-fable-5-2', to_model: 'claude-opus-5-5', source: 'picker' });
      const say = (tr) => { const r = w.run(dir, payload(tr), { TIER_RECORD_DIR: rec }, 'PreModelSwitch'); try { return String(JSON.parse(r.stdout).systemMessage); } catch { return said(r); } };
      const out = say(trOut);
      const back = say(trBack);
      const ag = say(trAgent);
      const none = say(trNone);
      return h.assertAll([
        ['with one launch and no notice the message says one run has not returned', /One run this thread launched has not returned/.test(out), out],
        ['with the notice present it says no run is still out', /No run this thread launched is still out/.test(back) && !/has not returned/.test(back), back],
        ['a launch told by an agent id and the words about the background counts as well', /One run this thread launched has not returned/.test(ag), ag],
        ['a thread with no launch says no run is still out', /No run this thread launched is still out/.test(none), none],
      ]);
    },
  },
  {
    name: 'tier told: before a switch in a thread whose newest reply ends in a call of ExitPlanMode with no result the message says a page waits for its approval at the button',
    guards: ['tt_before'],
    run(m, dir, h) {
      const w = world(h);
      const rec = h.tmp('tier-rec-');
      const waiting = h.transcript([typed(h, 0, 'Go.'), h.tool(1, 'tu-plan', 'ExitPlanMode', { plan: 'a plan' })]);
      const answered = h.transcript([typed(h, 0, 'Go.'), ...approval(h, 1, 'tu-plan'), modelReply(h, 3, 'claude-fable-5-2')]);
      const say = (tr) => { const r = w.run(dir, { transcript_path: tr, from_model: 'claude-fable-5-2', to_model: 'claude-opus-5-5', source: 'picker' }, { TIER_RECORD_DIR: rec }, 'PreModelSwitch'); try { return String(JSON.parse(r.stdout).systemMessage); } catch { return said(r); } };
      const a = say(waiting);
      const b = say(answered);
      return h.assertAll([
        ['with the call unanswered the message says a page waits for its approval at the button', /A page waits for its approval at the button/.test(a), a],
        ['it says a switch there has lost the button before', /lost the button before/.test(a), a],
        ['with the call answered the message does not say it', !/waits for its approval/.test(b), b],
      ]);
    },
  },
  {
    name: 'tier told: before a switch whose payload names no model to switch to nothing is printed',
    guards: ['tt_before'],
    run(m, dir, h) {
      const w = world(h);
      const rec = h.tmp('tier-rec-');
      const r = w.run(dir, { from_model: 'claude-fable-5-2', source: 'picker', context_tokens: 100 }, { TIER_RECORD_DIR: rec }, 'PreModelSwitch');
      const blank = w.run(dir, { from_model: 'claude-fable-5-2', to_model: '', source: 'picker' }, { TIER_RECORD_DIR: rec }, 'PreModelSwitch');
      return h.assertAll([
        ['nothing is printed and the exit is 0', r.status === 0 && r.stdout === '' && r.stderr === '', said(r)],
        ['an empty model prints nothing either', blank.status === 0 && blank.stdout === '' && blank.stderr === '', said(blank)],
      ]);
    },
  },
  {
    name: 'tier told: at a typed message a line that opens with SERVING names the tier of the newest reply, and says a switch to the top tier is wanted before a page is drawn only where the tier is not the top one',
    guards: ['tt_serving'],
    run(m, dir, h) {
      const w = world(h);
      const rec = h.tmp('tier-rec-');
      const at = (model) => w.run(dir, { transcript_path: h.transcript([typed(h, 0, 'Go.'), modelReply(h, 1, model)]), prompt: 'Go.' }, { TIER_RECORD_DIR: rec }, 'UserPromptSubmit');
      const fable = at('claude-fable-5-2');
      const opus = at('claude-opus-5-5');
      const lineOf = (r) => r.stdout.split('\n').find((l) => l.startsWith('SERVING: ')) ?? '';
      return h.assertAll([
        ['with a fable reply the print holds a line that opens SERVING: fable', fable.status === 0 && lineOf(fable).startsWith('SERVING: fable'), said(fable)],
        ['that line says it was read from the newest reply and that the state line names the tier and says whether a switch is wanted', /newest reply/.test(lineOf(fable)) && /names this tier and says whether a switch is wanted/.test(lineOf(fable)), lineOf(fable)],
        ['that line says nothing of drawing a page', !/Drawing a page/.test(lineOf(fable)), lineOf(fable)],
        ['the line follows the page line', fable.stdout.indexOf('HOW WORK GOES HERE') >= 0 && fable.stdout.indexOf('HOW WORK GOES HERE') < fable.stdout.indexOf('SERVING: '), said(fable)],
        ['with an opus reply the line opens SERVING: opus and holds the words about a switch to the top tier before a page is drawn', lineOf(opus).startsWith('SERVING: opus') && /before a page is drawn the state line says a switch to the top tier is wanted/.test(lineOf(opus)), lineOf(opus)],
      ]);
    },
  },
  {
    name: 'tier told: at a start whose payload names a model the record is written and the SERVING line names its family, and at a start naming none, with no reply and no record, no SERVING line is printed',
    guards: ['tt_start', 'tt_serving'],
    run(m, dir, h) {
      const w = world(h);
      const rec = h.tmp('tier-rec-');
      const rec2 = h.tmp('tier-rec-');
      const named = w.run(dir, { model: 'claude-fable-5-2', source: 'startup' }, { TIER_RECORD_DIR: rec }, 'SessionStart');
      let saved = null;
      try { saved = JSON.parse(readFileSync(join(rec, 'dp-session.json'), 'utf8')); } catch { /* none written */ }
      const unnamed = w.run(dir, { source: 'startup' }, { TIER_RECORD_DIR: rec2 }, 'SessionStart');
      const lineOf = (r) => r.stdout.split('\n').find((l) => l.startsWith('SERVING: ')) ?? '';
      return h.assertAll([
        ['the record holds the model and the source start', !!saved && saved.model === 'claude-fable-5-2' && saved.source === 'start', JSON.stringify(saved)],
        ['the print holds a line that opens SERVING: fable, read from the record', lineOf(named).startsWith('SERVING: fable') && /the record/.test(lineOf(named)), said(named)],
        ['a start naming no model, with no reply and no record, prints no SERVING line and writes no record', unnamed.status === 0 && lineOf(unnamed) === '' && readdirSync(rec2).length === 0, said(unnamed)],
      ]);
    },
  },
  {
    name: 'tier told: at the Stop event, in a planted repository that is not the hub, a final reply written by a sonnet model whose state line names no tier is refused through the dispatcher',
    guards: ['hs_run'],
    run(m, dir, h) {
      const guard = readFileSync(join(dir, 'stop-guard.mjs'), 'utf8');
      const hub = hubCopy(h, dir, [], { 'stop-guard.mjs': guard });
      const { launch } = planted(h, {});
      const tr = (text) => h.transcript([typed(h, 0, 'Go.'), { type: 'assistant', timestamp: h.ts(1), message: { role: 'assistant', model: 'claude-sonnet-5-5', content: [{ type: 'text', text }] } }]);
      const bad = disp(h, hub, 'Stop', { transcript_path: tr('The work is done.\n\nState: finished.') }, { launch });
      const good = disp(h, hub, 'Stop', { transcript_path: tr('The work is done.\n\nState: finished. This thread is on Sonnet and no switch is wanted.') }, { launch });
      return h.assertAll([
        ['the reply with no tier in its state line is refused with exit 2 and the words of the fault', bad.status === 2 && /its state line does not tell the tier/.test(bad.stderr), said(bad)],
        ['the refusal names the family of the model that wrote the reply', /sonnet/i.test(bad.stderr), said(bad)],
        ['the same reply with the tier told passes', passes(good), said(good)],
      ]);
    },
  },
  {
    name: 'hold 8 (send tier): on the main thread an Agent or Task send naming a model above sonnet is refused, and one naming sonnet, haiku or none passes',
    guards: ['st_hold', 'st_sonnet', 'st_task', 'st_agent'],
    run(m, dir, h) {
      const w = world(h);
      const tr = h.transcript([...pageApproved(h, w), typed(h, 0, 'Go.'), modelReply(h, 1, 'claude-opus-5-5')]);
      // Each send is a step of a planted page that stands as approved, which the send hold passes, so the hold on the tier a send names is the one that judges it.
      const named = (tool, model, extra = {}) => w.run(dir, call(tool, { prompt: `${w.plan} step 1`, subagent_type: 'worker', description: 'x', ...(model === undefined ? {} : { model }) }, tr, extra));
      const opus = named('Agent', 'opus');
      const afterRefusal = w.run(dir, call('Bash', { command: 'ls' }, tr));
      const files = readdirSync(w.latch);
      const fable = named('Agent', 'claude-fable-5-2');
      const taskOpus = named('Task', 'opus');
      const sonnet = named('Agent', 'sonnet');
      const haiku = named('Agent', 'haiku');
      const none = named('Agent', undefined);
      const agent = named('Agent', 'opus', { agent_id: 'ag1' });
      return h.assertAll([
        ['an Agent send naming opus exits 2 with SEND NAMES A HIGHER TIER and says the roles carry their tier', held(opus, /^SEND NAMES A HIGHER TIER: .*roles carry their tier.*no model named/s), said(opus)],
        ['a Bash read after the refusal passes, so no latch was set', passes(afterRefusal) && files.length === 0, said(afterRefusal) + files.join(',')],
        ['one naming fable is refused', held(fable, /SEND NAMES A HIGHER TIER/), said(fable)],
        ['a Task send naming opus is refused', held(taskOpus, /SEND NAMES A HIGHER TIER/), said(taskOpus)],
        ['one naming sonnet passes', passes(sonnet), said(sonnet)],
        ['one naming haiku passes', passes(haiku), said(haiku)],
        ['one naming no model passes', passes(none), said(none)],
        ['an agent\'s own call passes', passes(agent), said(agent)],
      ]);
    },
  },
  {
    name: 'hold 9 (eject): after a hand-back that opens EJECT a send is refused with the record\'s words until an approval later than the record; DONE, FAILED and REFUSED hold nothing; an agent is not held',
    guards: ['ej_record', 'ej_mark', 'ej_hold', 'ej_lift', 'ej_agent'],
    run(m, dir, h) {
      const base = Date.parse('2026-10-01T12:00:00Z');
      const record = (w, atMs, text) => {
        mkdirSync(join(w.home, '.claude', 'eject'), { recursive: true });
        writeFileSync(join(w.home, '.claude', 'eject', 'dp-session.json'), JSON.stringify({ at: atMs, text }));
      };
      const recordPath = (w) => join(w.home, '.claude', 'eject', 'dp-session.json');
      const opusEntries = [typed(h, 0, 'Go.'), modelReply(h, 1, 'claude-opus-5-5')];
      const opusTr = h.transcript(opusEntries);
      // Each send is a step of a planted page that stands as approved, which the send hold passes, so the eject hold is the one that judges it.
      const send = (w, entries, extra = {}) => w.run(dir, stepSend(w, h.transcript([...pageApproved(h, w), ...entries]), extra));
      const handBackCall = (w, message) => w.run(dir, call('SubagentHandback', { message }, opusTr, { agent_id: 'ag1' }));
      const wStop = world(h);
      const backStop = handBackCall(wStop, 'EJECT. The step met a file it did not name.');
      const sentStop = send(wStop, opusEntries);
      const afterRefusal = wStop.run(dir, call('Bash', { command: 'ls' }, opusTr));
      const filesStop = readdirSync(wStop.latch);
      const wBare = world(h);
      handBackCall(wBare, 'EJECT\nThe step met another thing.');
      const sentBare = send(wBare, opusEntries);
      const quiet = ['DONE', 'FAILED', 'REFUSED'].map((word) => { const w = world(h); const b = handBackCall(w, `${word}\nAll as asked.`); return { b, sent: send(w, opusEntries), there: existsSync(recordPath(w)) }; });
      const wLater = world(h);
      record(wLater, base + 5000, 'EJECT. Planted record.');
      const sentLater = send(wLater, [typed(h, 0, 'Go.'), modelReply(h, 1, 'claude-opus-5-5'), ...approval(h, 10, 'ap1')]);
      const wEarlier = world(h);
      record(wEarlier, base + 50000, 'EJECT. Planted record.');
      const sentEarlier = send(wEarlier, [typed(h, 0, 'Go.'), modelReply(h, 1, 'claude-opus-5-5'), ...approval(h, 3, 'ap1')]);
      const wAgent = world(h);
      record(wAgent, base + 5000, 'EJECT. Planted record.');
      const agentSend = send(wAgent, opusEntries, { agent_id: 'ag1' });
      return h.assertAll([
        ['a hand-back that opens EJECT and a full stop passes unchanged and writes the session\'s record', passes(backStop) && existsSync(recordPath(wStop)), said(backStop)],
        ['then a main-thread Agent send exits 2 with A STEP EJECTED and the record\'s words, and names no model command', held(sentStop, /^A STEP EJECTED: EJECT\. The step met a file it did not name\..*plan mode.*button/s) && !/\/model/.test(sentStop.stderr), said(sentStop)],
        ['a Bash read after the refusal passes, so no latch was set', passes(afterRefusal) && filesStop.length === 0, said(afterRefusal) + filesStop.join(',')],
        ['a hand-back that opens EJECT with no mark after it holds the next send too', held(sentBare, /^A STEP EJECTED: EJECT\nThe step met another thing/), said(sentBare)],
        ...quiet.map((q, k) => [`a hand-back that opens ${['DONE', 'FAILED', 'REFUSED'][k]} writes no record and holds nothing`, passes(q.b) && passes(q.sent) && !q.there, said(q.b) + said(q.sent)]),
        ['with an approval later than the record the send passes and the record is gone', passes(sentLater) && !existsSync(recordPath(wLater)), said(sentLater)],
        ['with an approval earlier than the record the send is still refused', held(sentEarlier, /A STEP EJECTED/) && existsSync(recordPath(wEarlier)), said(sentEarlier)],
        ['the agent that ejected is not held by its own record', passes(agentSend), said(agentSend)],
      ]);
    },
  },
  {
    name: 'hold 9 (eject, the button): with a record standing ExitPlanMode is refused where the newest plan file lacks the part, and passes where it holds it; with none standing it passes',
    guards: ['ej_page', 'ej_page_all', 'ej_newest', 'ej_page_scope'],
    run(m, dir, h) {
      const base = Date.parse('2026-10-01T12:00:00Z');
      const GOOD = '# A page\n\n## Why it stopped\n\n- What was met. A thing.\n- Why the page was drawn that way. A reason.\n- How far it reaches. Far.\n';
      const GOOD_PLAIN = '# A page\n\n## Why it stopped\n\nWhat was met: a thing.\nWhy the page was drawn that way: a reason.\nHow far it reaches: far.\n';
      const tr = h.transcript([briefReply(h, -300), typed(h, 0, 'Go.'), modelReply(h, 1, 'claude-fable-5-2')]);
      const exit = (standing, files) => {
        const w = world(h);
        mkdirSync(join(w.home, '.claude', 'plans'), { recursive: true });
        if (standing) { mkdirSync(join(w.home, '.claude', 'eject'), { recursive: true }); writeFileSync(join(w.home, '.claude', 'eject', 'dp-session.json'), JSON.stringify({ at: base + 5000, text: 'EJECT. Planted.' })); }
        let t = 1000;
        for (const [name, body] of files) { const f = join(w.home, '.claude', 'plans', name); writeFileSync(f, body); utimesSync(f, new Date(Date.UTC(2026, 9, 1) + (t += 1000)), new Date(Date.UTC(2026, 9, 1) + t)); }
        const r = w.run(dir, call('ExitPlanMode', { plan: 'x' }, tr, { permission_mode: 'plan' }));
        return { r, after: w.run(dir, call('Bash', { command: 'ls' }, tr)), latch: readdirSync(w.latch) };
      };
      const lacks = exit(true, [['p.md', '# A page\n\nNothing about a cause.\n']]);
      const good = exit(true, [['p.md', GOOD]]);
      const plain = exit(true, [['p.md', GOOD_PLAIN]]);
      const none = exit(false, [['p.md', '# A page\n\nNothing about a cause.\n']]);
      const noHeading = exit(true, [['p.md', '# A page\n\n- What was met. a\n- Why the page was drawn that way. b\n- How far it reaches. c\n']]);
      const onlyOne = exit(true, [['p.md', '# A page\n\n## Why it stopped\n\n- What was met. a\n']]);
      const newestLacks = exit(true, [['z.md', GOOD], ['a.md', '# Newest\n\nNo cause here.\n']]);
      const newestGood = exit(true, [['z.md', '# Older\n\nNo cause here.\n'], ['a.md', GOOD]]);
      return h.assertAll([
        ['with a record standing and a plan file lacking the part ExitPlanMode exits 2 with THE PAGE DOES NOT OPEN WITH ITS CAUSE, the heading and the three openings', held(lacks.r, /^THE PAGE DOES NOT OPEN WITH ITS CAUSE: .*Why it stopped.*What was met.*Why the page was drawn that way.*How far it reaches/s), said(lacks.r)],
        ['a Bash read after the refusal passes, so no latch was set', passes(lacks.after) && lacks.latch.length === 0, said(lacks.after) + lacks.latch.join(',')],
        ['where the file holds the heading and the three openings with a hyphen it passes', passes(good.r), said(good.r)],
        ['where the openings stand without a hyphen it passes', passes(plain.r), said(plain.r)],
        ['with no record standing it passes whatever the file holds', passes(none.r), said(none.r)],
        ['a file with the three openings and no heading is refused', held(noHeading.r, /THE PAGE DOES NOT OPEN WITH ITS CAUSE/), said(noHeading.r)],
        ['a file with the heading and one opening is refused', held(onlyOne.r, /THE PAGE DOES NOT OPEN WITH ITS CAUSE/), said(onlyOne.r)],
        ['the newest file counts: where it lacks the part the button is refused though an older file holds it', held(newestLacks.r, /THE PAGE DOES NOT OPEN WITH ITS CAUSE/), said(newestLacks.r)],
        ['where the newest file holds the part the button passes though an older one lacks it', passes(newestGood.r), said(newestGood.r)],
      ]);
    },
  },
  {
    name: 'hold 10 (walk): where the checker\'s role says what a walk is, the button waits for a checker that walked the page as it stands, and on the top tier the checker sent a page\'s path and the word walk passes in plan mode',
    guards: ['wk_hold', 'wk_scope', 'wk_scope_text', 'wk_word', 'wk_agent', 'wk_send', 'wk_send_word', 'wk_send_eject', 'wk_send_type', 'wk_send_mode', 'wk_send_place'],
    run(m, dir, h) {
      const PAGE = '# A page\n\nOne step.\n';
      const base = Date.parse('2026-10-01T12:00:00Z');
      const idOf = (file) => spawnSync('git', ['hash-object', file], { encoding: 'utf8', timeout: 60000 }).stdout.trim();
      const walked = (typedText, first, final = false) => {
        const tr = h.transcript([briefReply(h, -300), typed(h, 0, typedText), modelReply(h, 1, 'claude-fable-5-2')]);
        if (first === undefined) return tr;
        const subs = join(tr.slice(0, -'.jsonl'.length), 'subagents');
        mkdirSync(subs, { recursive: true });
        const end = final
          ? [{ type: 'assistant', timestamp: h.ts(30), message: { role: 'assistant', content: [{ type: 'text', text: `${first}\nNo gap was met.` }] } }]
          : [h.tool(20, 'k-h', 'SubagentHandback', { message: `${first}\nNo gap was met.` }), h.result(21, 'k-h', 'Report delivered to your caller.')];
        const body = [h.turn(1, 'Walk the page.'), h.tool(2, 'k-b', 'Bash', { command: 'git hash-object /x/p.md' }), h.result(3, 'k-b', 'printed'), ...end];
        writeFileSync(join(subs, 'agent-k1.jsonl'), body.map((e) => JSON.stringify(e)).join('\n') + '\n');
        writeFileSync(join(subs, 'agent-k1.meta.json'), JSON.stringify({ agentType: 'checker', description: 'Walk the page' }));
        return tr;
      };
      const press = (o = {}) => {
        const w = world(h);
        mkdirSync(join(w.home, '.claude', 'plans'), { recursive: true });
        writeFileSync(w.plan, PAGE);
        utimesSync(w.plan, new Date(Date.UTC(2026, 9, 1)), new Date(Date.UTC(2026, 9, 1)));
        if (o.role !== false) { mkdirSync(join(w.launch, '.claude', 'agents'), { recursive: true }); writeFileSync(join(w.launch, '.claude', 'agents', 'checker.md'), o.role === 'plain' ? 'A planted role that speaks of no such send.\n' : 'A planted role: where the words sent are a page\'s path and the word walk, the page is walked.\n'); }
        const id = idOf(w.plan);
        const tr = walked(o.typed ?? 'Draw the page. Go.', o.first === undefined ? undefined : o.first.replace('ID', id), o.final);
        const r = w.run(dir, call('ExitPlanMode', { plan: 'x' }, tr, { permission_mode: 'plan', ...(o.extra ?? {}) }));
        return { r, id, after: w.run(dir, call('Bash', { command: 'ls' }, tr)), latch: readdirSync(w.latch) };
      };
      const none = press();
      const clear = press({ first: 'CHECK PASS ID' });
      const finalText = press({ first: 'CHECK PASS ID', final: true });
      const other = press({ first: `CHECK PASS ${'0'.repeat(40)}` });
      const failed = press({ first: 'CHECK FAIL ID' });
      const noRole = press({ role: false });
      const plainRole = press({ role: 'plain' });
      const word = press({ typed: 'Put the page up without a walk. Go.' });
      const agent = press({ extra: { agent_id: 'ag1' } });
      const goTr = h.transcript([typed(h, 0, 'Go.'), modelReply(h, 1, 'claude-fable-5-2')]);
      const corrTr = h.transcript([typed(h, 0, 'Draw the page.'), modelReply(h, 1, 'claude-fable-5-2')]);
      const w = world(h);
      const send = (input, tr = goTr, mode = 'plan', wd = w) => wd.run(dir, call('Agent', { description: 'x', ...input }, tr, { permission_mode: mode }));
      const walk = { subagent_type: 'checker', prompt: `${w.plan} walk` };
      const walkGo = send(walk);
      const walkCorr = send(walk, corrTr);
      const worker = send({ subagent_type: 'worker', prompt: `${w.plan} walk` });
      const noWord = send({ subagent_type: 'checker', prompt: `${w.plan} step 1` });
      const elsewhere = send({ subagent_type: 'checker', prompt: `${w.repoFile} walk` });
      const notPlan = send(walk, goTr, 'auto');
      const wE = world(h);
      mkdirSync(join(wE.home, '.claude', 'eject'), { recursive: true });
      writeFileSync(join(wE.home, '.claude', 'eject', 'dp-session.json'), JSON.stringify({ at: base + 5000, text: 'EJECT. Planted.' }));
      const walkEject = send({ subagent_type: 'checker', prompt: `${wE.plan} walk` }, goTr, 'plan', wE);
      const workerEject = send({ subagent_type: 'worker', prompt: `${wE.plan} step 1` }, goTr, 'plan', wE);
      return h.assertAll([
        ['with no walk the button exits 2 with THE PAGE HAS NOT BEEN WALKED, the page\'s content id and the words of the send', held(none.r, /^THE PAGE HAS NOT BEEN WALKED: /) && none.r.stderr.includes(none.id) && /p\.md walk/.test(none.r.stderr), said(none.r)],
        ['a Bash read after the refusal passes, so no latch was set', passes(none.after) && none.latch.length === 0, said(none.after) + none.latch.join(',')],
        ['after a checker\'s hand-back that opens CHECK PASS and the id of the page as it stands the button passes', passes(clear.r), said(clear.r)],
        ['the same words as the final message of a checker that ended without a hand-back pass too', passes(finalText.r), said(finalText.r)],
        ['a pass that names another id is refused', held(other.r, /THE PAGE HAS NOT BEEN WALKED/), said(other.r)],
        ['CHECK FAIL for the page is refused', held(failed.r, /THE PAGE HAS NOT BEEN WALKED/), said(failed.r)],
        ['in a launch folder that holds no checker role the button passes', passes(noRole.r), said(noRole.r)],
        ['in a launch folder whose checker\'s role does not speak of a walk the button passes', passes(plainRole.r), said(plainRole.r)],
        ['where the newest typed message carries the words without a walk the button passes', passes(word.r), said(word.r)],
        ['an agent\'s own call passes', passes(agent.r), said(agent.r)],
        ['on the top tier in plan mode, after a go message, the checker sent a page\'s path and the word walk passes', passes(walkGo), said(walkGo)],
        ['the same send passes under a typed message with no go-word', passes(walkCorr), said(walkCorr)],
        ['the same words sent to another role are refused, by the send hold, which judges before the tier of the run', held(worker, /NO PAGE BEHIND THIS SEND/), said(worker)],
        ['the checker sent a page\'s path and other words is refused the same way', held(noWord, /NO PAGE BEHIND THIS SEND/), said(noWord)],
        ['the checker sent a path outside the plans folder is refused the same way', held(elsewhere, /NO PAGE BEHIND THIS SEND/), said(elsewhere)],
        ['outside plan mode the same send is refused the same way', held(notPlan, /NO PAGE BEHIND THIS SEND/), said(notPlan)],
        ['with an eject standing the walk still passes, and a worker\'s send is refused', passes(walkEject) && held(workerEject, /A STEP EJECTED/), said(walkEject) + said(workerEject)],
      ]);
    },
  },
  {
    name: 'hold 11 (decision): the button is refused with NO DECISION ON THIS PAGE unless the newest typed message ends with a go-word and was typed after the page\'s last write; a page written again after the go-word, a later message with no go-word and no typed message at all are refused; an agent, a folder with no page and another tool pass; no latch is set',
    guards: ['dc_listed', 'dc_agent', 'dc_tool', 'dc_nopage', 'dc_go', 'dc_after'],
    run(m, dir, h) {
      const DEC = /^NO DECISION ON THIS PAGE: no typed message that ends with a go-word has come after the page's last write, so nothing has been decided on the page as it stands\. Brief it: end this turn with one reply that says what the page does and why and asks nothing\. The button passes once a typed message that ends with a go-word has come after the page's last write\. Why: the decision is made on a brief of the page as it stands, and a go-word given before the page was written decided nothing about it\.\n?$/;
      const base = Date.parse('2026-10-01T12:00:00Z');
      const press = (o = {}) => {
        const w = world(h);
        mkdirSync(join(w.home, '.claude', 'plans'), { recursive: true });
        if (o.page !== false) {
          writeFileSync(w.plan, '# A page\n\nOne step.\n');
          if (o.again) { utimesSync(w.plan, new Date(base - 600000), new Date(base - 600000)); writeFileSync(w.plan, '# A page\n\nOne step, changed.\n'); }
          const at = new Date(base + (o.pageAt ?? -600) * 1000);
          utimesSync(w.plan, at, at);
        }
        const tr = h.transcript(o.entries ?? [briefReply(h, -300), typed(h, 0, 'Go.'), modelReply(h, 1, 'claude-fable-5-2')]);
        const r = w.run(dir, call(o.tool ?? 'ExitPlanMode', o.tool === 'Bash' ? { command: 'ls' } : { plan: 'x' }, tr, { permission_mode: 'plan', ...(o.extra ?? {}) }));
        return { r, after: w.run(dir, call('Bash', { command: 'ls' }, tr)), latch: readdirSync(w.latch) };
      };
      const before = press({ pageAt: 500 });
      const after = press();
      const later = press({ entries: [typed(h, 0, 'Go.'), typed(h, 5, 'Draw it differently.'), modelReply(h, 6, 'claude-fable-5-2')] });
      const again = press({ again: true, pageAt: 500 });
      const goLast = press({ entries: [typed(h, 0, 'Draw it differently.'), briefReply(h, 2), typed(h, 5, 'Yes.'), modelReply(h, 6, 'claude-fable-5-2')] });
      const none = press({ entries: [modelReply(h, 1, 'claude-fable-5-2')] });
      const agent = press({ pageAt: 500, extra: { agent_id: 'ag1' } });
      const noPage = press({ page: false });
      const other = press({ pageAt: 500, tool: 'Bash' });
      return h.assertAll([
        ['where the page was written after the newest go-word the button exits 2 with block G1 word for word', held(before.r, DEC), said(before.r)],
        ['a Bash read after that refusal passes, so no latch was set', passes(before.after) && before.latch.length === 0, said(before.after) + before.latch.join(',')],
        ['where a go-word was typed after the page\'s last write the button passes', passes(after.r), said(after.r)],
        ['where a later typed message ends with no go-word the button is refused', held(later.r, DEC), said(later.r)],
        ['where the page was written again after the go-word the button is refused', held(again.r, DEC), said(again.r)],
        ['a go-word typed after an earlier message with none passes', passes(goLast.r), said(goLast.r)],
        ['with no typed message at all the button is refused', held(none.r, DEC), said(none.r)],
        ['an agent\'s own call passes', passes(agent.r), said(agent.r)],
        ['in a folder with no page the button passes', passes(noPage.r), said(noPage.r)],
        ['a call of another tool passes though the page is newer than the go-word', passes(other.r), said(other.r)],
      ]);
    },
  },
  {
    name: 'brief before the button: a page written, then a final reply, then a typed go-word: the button passes the decision hold',
    guards: ['bf_refuse', 'bf_after', 'bf_before'],
    run(m, dir, h) {
      const ok = pressButton(h, dir, [typed(h, 0, 'Draft the page.'), briefReply(h, 5), typed(h, 10, 'Go.')]);
      const withId = pressButton(h, dir, [typed(h, 0, 'Draft the page.'), briefReply(h, 5, { id: 'msg-brief' }), typed(h, 10, 'Go.')]);
      return h.assertAll([
        ['a reply of text after the page\'s last write and before the go-word lets the button pass', passes(ok.r), said(ok.r)],
        ['the same reply carrying a message id passes', passes(withId.r), said(withId.r)],
        ['no latch was written', readdirSync(ok.w.latch).length === 0, readdirSync(ok.w.latch).join(',')],
      ]);
    },
  },
  {
    name: 'brief before the button: a page written, then a typed go-word with no final reply between, is refused with the words of the brief and sets no latch',
    guards: ['bf_refuse'],
    run(m, dir, h) {
      const bare = pressButton(h, dir, [typed(h, 0, 'Go.')]);
      const talk = pressButton(h, dir, [typed(h, 0, 'Draft the page.'), h.tool(3, 'tu-read', 'Read', { file_path: '/x' }), h.result(4, 'tu-read', 'text'), typed(h, 10, 'Go.')]);
      return h.assertAll([
        ['with no reply at all the button exits 2 with the words of the brief', held(bare.r, BRIEF), said(bare.r)],
        ['with a call and its result between and no reply the button is refused the same way', held(talk.r, BRIEF), said(talk.r)],
        ['no latch was written by either refusal', readdirSync(bare.w.latch).length === 0 && readdirSync(talk.w.latch).length === 0, readdirSync(bare.w.latch).join(',')],
      ]);
    },
  },
  {
    name: 'brief before the button: a final reply only before the page\'s last write is no brief, and one after the go-word was typed is none either',
    guards: ['bf_after', 'bf_before'],
    run(m, dir, h) {
      const older = pressButton(h, dir, [typed(h, 0, 'Draft the page.'), briefReply(h, -100), typed(h, 10, 'Go.')], { pageAt: -1 });
      const late = pressButton(h, dir, [typed(h, 0, 'Draft the page.'), typed(h, 10, 'Go.'), briefReply(h, 20)]);
      return h.assertAll([
        ['a reply written before the page\'s last write is refused', held(older.r, BRIEF), said(older.r)],
        ['a reply written after the go-word was typed is refused', held(late.r, BRIEF), said(late.r)],
      ]);
    },
  },
  {
    name: 'brief before the button: a reply after the last write that holds text and a call of a tool, and no other, is no brief and is refused, whether the call stands in the same entry or in another entry of the same message',
    guards: ['bf_tool'],
    run(m, dir, h) {
      const same = pressButton(h, dir, [typed(h, 0, 'Draft the page.'), briefReply(h, 5, { tool: 'Read' }), h.result(6, 'tu-5', 'text'), typed(h, 10, 'Go.')]);
      const split = pressButton(h, dir, [typed(h, 0, 'Draft the page.'), briefReply(h, 5, { id: 'msg-split' }), briefReply(h, 5.5, { id: 'msg-split', text: false, tool: 'Read' }), h.result(6, 'tu-5.5', 'text'), typed(h, 10, 'Go.')]);
      return h.assertAll([
        ['a reply of one entry holding text and a call of a tool is refused with the words of the brief', held(same.r, BRIEF), said(same.r)],
        ['a reply of two entries of one message, the second a call of a tool, is refused the same way', held(split.r, BRIEF), said(split.r)],
      ]);
    },
  },
  {
    name: 'brief before the button: an agent\'s own call of the button passes with no final reply',
    guards: ['dc_agent'],
    run(m, dir, h) {
      const agent = pressButton(h, dir, [typed(h, 0, 'Go.')], { extra: { agent_id: 'ag1' } });
      return h.assertAll([
        ['an agent\'s call passes the decision hold', passes(agent.r), said(agent.r)],
      ]);
    },
  },
  {
    name: 'brief before the button: in a launch folder that is an app\'s repository alone, with the dispatcher run from a planted copy of the hub, a go-word with no final reply before it is refused the same way, and one after a reply passes',
    guards: ['bf_refuse'],
    run(m, dir, h) {
      const bare = pressButton(h, dir, [typed(h, 0, 'Go.')], { app: true });
      const briefed = pressButton(h, dir, [typed(h, 0, 'Draft the page.'), briefReply(h, 5), typed(h, 10, 'Go.')], { app: true });
      return h.assertAll([
        ['with no reply the button is refused with the words of the brief', held(bare.r, BRIEF), said(bare.r)],
        ['with a reply and then a go-word the button passes', passes(briefed.r), said(briefed.r)],
      ]);
    },
  },
  {
    name: 'hold 6 (run tier, the top tier\'s run): on the top tier the hub\'s run script launched for a page that stands as it was approved passes, and a worker or a checker sent that page\'s path and a step passes only once the script has been launched for it; another script, a changed script, a page changed since its approval, no approval, plan mode and a path elsewhere are refused',
    guards: ['rn_send', 'rn_mode', 'rn_script', 'rn_script_same', 'rn_installed', 'rn_place', 'rn_text', 'rn_approval', 'rn_step_role', 'rn_step_words', 'rn_step_first', 'rn_step_after', 'rn_step_page', 'rn_what'],
    run(m, dir, h) {
      const PAGE = '# A page\n\nOne step.\n';
      const SCRIPT = 'planted run script\n';
      const hub = hubCopy(h, dir);
      mkdirSync(join(hub, 'plans', 'native'), { recursive: true });
      writeFileSync(join(hub, 'plans', 'native', 'run-page.js'), SCRIPT);
      const approved = (s, id, file, text) => [h.tool(s, id, 'ExitPlanMode', { plan: text }), { ...h.result(s + 1, id, 'User has approved your plan. You can now start coding. Start with updating your todo list if applicable'), toolUseResult: { plan: text, isAgent: false, filePath: file } }];
      const launchedFor = (s, id, scriptPath, page) => [h.tool(s, id, 'Workflow', { scriptPath, args: { page, steps: [{ n: 1, role: 'worker' }] } }), h.result(s + 1, id, 'Workflow launched in background.')];
      const make = (o = {}) => {
        const w = world(h);
        mkdirSync(join(w.home, '.claude', 'plans'), { recursive: true });
        if (o.missing !== true) writeFileSync(w.plan, o.now ?? PAGE);
        const other = join(w.home, '.claude', 'plans', 'q.md');
        writeFileSync(other, PAGE);
        const outside = join(w.launch, 'outside.md');
        writeFileSync(outside, PAGE);
        mkdirSync(join(w.launch, 'plans', 'native'), { recursive: true });
        const script = join(w.launch, 'plans', 'native', 'run-page.js');
        if (o.script !== false) writeFileSync(script, o.script ?? SCRIPT);
        const elsewhere = join(w.launch, 'another.js');
        writeFileSync(elsewhere, SCRIPT);
        const installed = join(hub, 'plans', 'native', 'run-page.js');
        const model = o.model ?? 'claude-fable-5-2';
        const entries = [typed(h, 0, 'Go.'), modelReply(h, 1, model),
          ...(o.before ? launchedFor(2, 'r0', script, w.plan) : []),
          ...(o.approval === false ? [] : approved(4, 'ap1', o.approvedFile === 'outside' ? outside : w.plan, PAGE)),
          ...(o.after ? launchedFor(6, 'r1', o.afterScript === 'elsewhere' ? elsewhere : o.afterScript === 'installed' ? installed : script, o.afterFor === 'other' ? other : w.plan) : []),
          modelReply(h, 8, model)];
        const tr = h.transcript(entries);
        const launch = (input, mode = 'auto') => w.run(hub, call('Workflow', input, tr, { permission_mode: mode }));
        const send = (input, mode = 'auto') => w.run(hub, call('Agent', { description: 'x', ...input }, tr, { permission_mode: mode }));
        const args = (page) => ({ page, steps: [{ n: 1, role: 'worker' }] });
        return { w, launch, send, other, outside, script, elsewhere, installed, args, tr };
      };
      const a = make();
      const run = a.launch({ scriptPath: a.script, args: a.args(a.w.plan) });
      const runFrom = a.launch({ scriptPath: a.script, args: { ...a.args(a.w.plan), from: 3 } });
      const runNoMode = a.w.run(hub, call('Workflow', { scriptPath: a.script, args: a.args(a.w.plan) }, a.tr));
      const runPlanMode = a.launch({ scriptPath: a.script, args: a.args(a.w.plan) }, 'plan');
      const runInline = a.launch({ script: 'export const meta = {}', args: a.args(a.w.plan) });
      const runElsewhere = a.launch({ scriptPath: a.elsewhere, args: a.args(a.w.plan) });
      const runNoPage = a.launch({ scriptPath: a.script, args: { steps: [] } });
      const runOther = a.launch({ scriptPath: a.script, args: a.args(a.other) });
      const stepFirst = a.send({ subagent_type: 'worker', prompt: `${a.w.plan} step 1` });
      const afterRefusal = a.w.run(hub, call('Bash', { command: 'ls' }, h.transcript([typed(h, 0, 'Go.'), modelReply(h, 1, 'claude-fable-5-2')])));
      const latch = readdirSync(a.w.latch);
      const changedScript = make({ script: 'another text\n' });
      const runChangedScript = changedScript.launch({ scriptPath: changedScript.script, args: changedScript.args(changedScript.w.plan) });
      const noScript = make({ script: false });
      const runNoScript = noScript.launch({ scriptPath: noScript.script, args: noScript.args(noScript.w.plan) });
      const out = make({ approvedFile: 'outside' });
      const runOutside = out.launch({ scriptPath: out.script, args: out.args(out.outside) });
      const changed = make({ now: PAGE + 'One more line.\n' });
      const runChanged = changed.launch({ scriptPath: changed.script, args: changed.args(changed.w.plan) });
      const none = make({ approval: false });
      const runNone = none.launch({ scriptPath: none.script, args: none.args(none.w.plan) });
      const gone = make({ missing: true });
      const runGone = gone.launch({ scriptPath: gone.script, args: gone.args(gone.w.plan) });
      const b = make({ after: true });
      const stepWorker = b.send({ subagent_type: 'worker', prompt: `${b.w.plan} step 1` });
      const stepChecker = b.send({ subagent_type: 'checker', prompt: `${b.w.plan} step 3` });
      const stepOtherRole = b.send({ subagent_type: 'general-purpose', prompt: `${b.w.plan} step 1` });
      const stepWords = b.send({ subagent_type: 'worker', prompt: `${b.w.plan} step 1 and more` });
      const stepPlanMode = b.send({ subagent_type: 'worker', prompt: `${b.w.plan} step 1` }, 'plan');
      const before = make({ before: true });
      const stepBefore = before.send({ subagent_type: 'worker', prompt: `${before.w.plan} step 1` });
      const forOther = make({ after: true, afterFor: 'other' });
      const stepForOther = forOther.send({ subagent_type: 'worker', prompt: `${forOther.w.plan} step 1` });
      const byOther = make({ after: true, afterScript: 'elsewhere' });
      const stepByOther = byOther.send({ subagent_type: 'worker', prompt: `${byOther.w.plan} step 1` });
      const opus = make({ model: 'claude-opus-5-5' });
      const opusAny = opus.launch({ script: 'x' });
      const opusRun = opus.launch({ scriptPath: opus.script, args: opus.args(opus.w.plan) });
      const runInstalled = a.launch({ scriptPath: a.installed, args: a.args(a.w.plan) });
      const runInstalledNoScript = noScript.launch({ scriptPath: noScript.installed, args: noScript.args(noScript.w.plan) });
      const runInstalledNone = none.launch({ scriptPath: none.installed, args: none.args(none.w.plan) });
      const byInstalled = make({ script: false, after: true, afterScript: 'installed' });
      const stepByInstalled = byInstalled.send({ subagent_type: 'worker', prompt: `${byInstalled.w.plan} step 1` });
      const refused = (r) => held(r, /^RUN WAITS FOR ITS TIER: /);
      // A launch or a step that is none of the three the send hold passes is refused by it, which judges before the tier of the run; the rest reach the run tier hold.
      const noPage = (r) => held(r, /^NO PAGE BEHIND THIS SEND: /);
      return h.assertAll([
        ['on the top tier, outside plan mode, the hub\'s run script launched for a page that stands as it was approved passes', passes(run), said(run)],
        ['a launch from a later step passes too', passes(runFrom), said(runFrom)],
        ['where the call does not say its mode the launch passes', passes(runNoMode), said(runNoMode)],
        ['in plan mode the launch is refused by the run tier hold, which names the three calls that pass', refused(runPlanMode) && /Three calls pass on the top tier: in plan mode, the checker sent a page\'s path and the word walk; outside plan mode, the hub\'s run script launched with the Workflow tool for a page that stands as it was approved; and, once that script has been launched for the page, a worker or a checker sent the page\'s path, the word step and the step\'s number\./.test(runPlanMode.stderr), said(runPlanMode)],
        ['a script passed inline is refused', noPage(runInline), said(runInline)],
        ['a Bash read after the refusal passes, so no latch was set', passes(afterRefusal) && latch.length === 0, said(afterRefusal) + latch.join(',')],
        ['another file with the same text is not the run script', noPage(runElsewhere), said(runElsewhere)],
        ['a launch that names no page is refused', noPage(runNoPage), said(runNoPage)],
        ['a page with no approval of its own is refused, though another page of the folder was approved', noPage(runOther), said(runOther)],
        ['a run script whose text is not the live copy\'s launches nothing, and neither does a missing one', noPage(runChangedScript) && noPage(runNoScript), said(runChangedScript) + said(runNoScript)],
        ['a file outside the plans folder is refused though the transcript holds an approval of it', noPage(runOutside), said(runOutside)],
        ['a page changed since its approval is refused', noPage(runChanged), said(runChanged)],
        ['with no approval in the transcript the launch is refused', noPage(runNone), said(runNone)],
        ['a page that is not there is refused', noPage(runGone), said(runGone)],
        ['a step is refused while the script has not been launched for the page', refused(stepFirst), said(stepFirst)],
        ['once the script has been launched for the page, a worker and a checker sent its path and a step pass', passes(stepWorker) && passes(stepChecker), said(stepWorker) + said(stepChecker)],
        ['a step sent to another role, and one with words after its number, are refused', noPage(stepOtherRole) && noPage(stepWords), said(stepOtherRole) + said(stepWords)],
        ['a step in plan mode is refused', refused(stepPlanMode), said(stepPlanMode)],
        ['a launch before the newest approval does not count', refused(stepBefore), said(stepBefore)],
        ['a launch for another page does not count', refused(stepForOther), said(stepForOther)],
        ['a launch of another script does not count', refused(stepByOther), said(stepByOther)],
        ['the installed hub\'s own run script, named by its path, passes for a page that stands as it was approved', passes(runInstalled), said(runInstalled)],
        ['it passes where the launch folder holds no run script, as an app\'s folder and a folder above the hub\'s checkout do', passes(runInstalledNoScript), said(runInstalledNoScript)],
        ['it is refused where the transcript holds no approval', noPage(runInstalledNone), said(runInstalledNone)],
        ['a step passes once the installed script has been launched for the page, in a launch folder that holds no run script', passes(stepByInstalled), said(stepByInstalled)],
        ['a tier below the top is not held by the run tier hold: a launch of the run script for an approved page passes, and one of any other script is refused by the send hold', passes(opusRun) && noPage(opusAny), said(opusRun) + said(opusAny)],
      ]);
    },
  },
  {
    name: 'roles at the user level: the install writes the hub\'s worker and checker',
    guards: ['rl_install', 'rl_text'],
    run(m, dir, h) {
      const hub = hubCopy(h, dir);
      mkdirSync(join(hub, 'plans', 'native', 'roles'), { recursive: true });
      const WORKER = 'A planted worker role from the hub.\n';
      const CHECKER = 'A planted checker role from the hub: where the words sent are a page\'s path and the word walk, the page is walked.\n';
      writeFileSync(join(hub, 'plans', 'native', 'roles', 'worker.md'), WORKER);
      writeFileSync(join(hub, 'plans', 'native', 'roles', 'checker.md'), CHECKER);
      const settings = join(h.tmp('dp-settings-'), 'settings.json');
      const agents = join(h.tmp('dp-agents-'), 'agents');
      const go = () => spawnSync('node', [join(hub, 'hook-dispatch.mjs'), '--install'], { encoding: 'utf8', timeout: 60000, env: { ...process.env, HOME: h.tmp('dp-home-'), HOOK_DISPATCH_SETTINGS_FILE: settings, HOOK_DISPATCH_AGENTS_DIR: agents } });
      const first = go();
      const wrote = [existsSync(join(agents, 'worker.md')) ? readFileSync(join(agents, 'worker.md'), 'utf8') : null, existsSync(join(agents, 'checker.md')) ? readFileSync(join(agents, 'checker.md'), 'utf8') : null];
      writeFileSync(join(agents, 'worker.md'), 'An older worker role.\n');
      writeFileSync(join(agents, 'checker.md'), 'An older checker role.\n');
      const second = go();
      const again = [readFileSync(join(agents, 'worker.md'), 'utf8'), readFileSync(join(agents, 'checker.md'), 'utf8')];
      return h.assertAll([
        ['the install exits 0', first.status === 0 && second.status === 0, said(first) + said(second)],
        ['it writes the hub\'s worker and checker into the agents folder with the hub\'s text', wrote[0] === WORKER && wrote[1] === CHECKER, JSON.stringify(wrote)],
        ['a second run over an older copy writes the hub\'s text again', again[0] === WORKER && again[1] === CHECKER, JSON.stringify(again)],
      ]);
    },
  },
  {
    name: 'roles at the user level: a start writes them',
    guards: ['rl_start'],
    run(m, dir, h) {
      const hub = hubCopy(h, dir);
      mkdirSync(join(hub, 'plans', 'native', 'roles'), { recursive: true });
      const WORKER = 'A planted worker role from the hub, at a start.\n';
      const CHECKER = 'A planted checker role from the hub, at a start: the word walk.\n';
      writeFileSync(join(hub, 'plans', 'native', 'roles', 'worker.md'), WORKER);
      writeFileSync(join(hub, 'plans', 'native', 'roles', 'checker.md'), CHECKER);
      const home = h.tmp('dp-home-');
      const start = disp(h, hub, 'SessionStart', { source: 'startup' }, { env: { HOME: home } });
      const file = (n) => join(home, '.claude', 'agents', `${n}.md`);
      const got = [existsSync(file('worker')) ? readFileSync(file('worker'), 'utf8') : null, existsSync(file('checker')) ? readFileSync(file('checker'), 'utf8') : null];
      const agentHome = h.tmp('dp-home-');
      disp(h, hub, 'SessionStart', { source: 'startup', agent_id: 'a1' }, { env: { HOME: agentHome } });
      return h.assertAll([
        ['a start exits 0', start.status === 0, said(start)],
        ['a start leaves both roles in the home\'s agents folder with the hub\'s text', got[0] === WORKER && got[1] === CHECKER, JSON.stringify(got)],
        ['an agent\'s start writes none', !existsSync(join(agentHome, '.claude', 'agents', 'worker.md')), ''],
      ]);
    },
  },
  {
    name: 'walk hold: a launch folder with no checker of its own is held where the user-level checker speaks of the walk',
    guards: ['wk_user'],
    run(m, dir, h) {
      const PAGE = '# A page\n\nOne step.\n';
      const press = (userRole) => {
        const w = world(h);
        mkdirSync(join(w.home, '.claude', 'plans'), { recursive: true });
        writeFileSync(w.plan, PAGE);
        utimesSync(w.plan, new Date(Date.UTC(2026, 9, 1)), new Date(Date.UTC(2026, 9, 1)));
        if (userRole !== null) { mkdirSync(join(w.home, '.claude', 'agents'), { recursive: true }); writeFileSync(join(w.home, '.claude', 'agents', 'checker.md'), userRole); }
        const tr = h.transcript([briefReply(h, -300), typed(h, 0, 'Draw the page. Go.'), modelReply(h, 1, 'claude-fable-5-2')]);
        return w.run(dir, call('ExitPlanMode', { plan: 'x' }, tr, { permission_mode: 'plan' }));
      };
      const speaks = press('A planted user-level role: where the words sent are a page\'s path and the word walk, the page is walked.\n');
      const plain = press('A planted user-level role that speaks of no such send.\n');
      const none = press(null);
      return h.assertAll([
        ['with no walk the button is refused with the walk hold\'s words where the user-level checker says the word walk', held(speaks, /^THE PAGE HAS NOT BEEN WALKED: /), said(speaks)],
        ['it is not refused by the walk hold where the user-level checker\'s text does not say the word walk', passes(plain), said(plain)],
        ['it is not refused by the walk hold where there is no user-level checker', passes(none), said(none)],
      ]);
    },
  },
  {
    name: 'walk hold: a launch folder\'s own checker decides alone',
    guards: ['wk_own'],
    run(m, dir, h) {
      const PAGE = '# A page\n\nOne step.\n';
      const w = world(h);
      mkdirSync(join(w.home, '.claude', 'plans'), { recursive: true });
      writeFileSync(w.plan, PAGE);
      utimesSync(w.plan, new Date(Date.UTC(2026, 9, 1)), new Date(Date.UTC(2026, 9, 1)));
      mkdirSync(join(w.home, '.claude', 'agents'), { recursive: true });
      writeFileSync(join(w.home, '.claude', 'agents', 'checker.md'), 'A planted user-level role: where the words sent are a page\'s path and the word walk, the page is walked.\n');
      mkdirSync(join(w.launch, '.claude', 'agents'), { recursive: true });
      writeFileSync(join(w.launch, '.claude', 'agents', 'checker.md'), 'A planted role of the launch folder that speaks of no such send.\n');
      const tr = h.transcript([briefReply(h, -300), typed(h, 0, 'Draw the page. Go.'), modelReply(h, 1, 'claude-fable-5-2')]);
      const r = w.run(dir, call('ExitPlanMode', { plan: 'x' }, tr, { permission_mode: 'plan' }));
      return h.assertAll([
        ['where the launch folder\'s own checker does not say the word walk and the user-level one does, the button is not refused by the walk hold', passes(r), said(r)],
      ]);
    },
  },
  {
    name: 'run hold: the installed run script given as its text',
    guards: ['rn_text_launch', 'rn_text_same'],
    run(m, dir, h) {
      const PAGE = '# A page\n\nOne step.\n';
      const SCRIPT = 'export const meta = {}\nplanted run script text\n';
      const hub = hubCopy(h, dir);
      mkdirSync(join(hub, 'plans', 'native'), { recursive: true });
      writeFileSync(join(hub, 'plans', 'native', 'run-page.js'), SCRIPT);
      const approved = (s, id, file, text) => [h.tool(s, id, 'ExitPlanMode', { plan: text }), { ...h.result(s + 1, id, 'User has approved your plan. You can now start coding. Start with updating your todo list if applicable'), toolUseResult: { plan: text, isAgent: false, filePath: file } }];
      const make = (o = {}) => {
        const w = world(h);
        mkdirSync(join(w.home, '.claude', 'plans'), { recursive: true });
        writeFileSync(w.plan, PAGE);
        const other = join(w.home, '.claude', 'plans', 'q.md');
        writeFileSync(other, PAGE);
        const args = (page) => ({ page, steps: [{ n: 1, role: 'worker' }] });
        const entries = [typed(h, 0, 'Go.'), modelReply(h, 1, 'claude-fable-5-2'), ...approved(2, 'ap1', w.plan, PAGE),
          ...(o.after ? [h.tool(4, 'r1', 'Workflow', { script: SCRIPT, args: args(w.plan) }), h.result(5, 'r1', 'Workflow launched in background.')] : []),
          modelReply(h, 6, 'claude-fable-5-2')];
        const tr = h.transcript(entries);
        const launch = (input) => w.run(hub, call('Workflow', input, tr, { permission_mode: 'auto' }));
        const send = (input) => w.run(hub, call('Agent', { description: 'x', ...input }, tr, { permission_mode: 'auto' }));
        return { w, other, args, launch, send };
      };
      const a = make();
      const same = a.launch({ script: SCRIPT, args: a.args(a.w.plan) });
      const differs = a.launch({ script: SCRIPT.replace('planted', 'planteg'), args: a.args(a.w.plan) });
      const notApproved = a.launch({ script: SCRIPT, args: a.args(a.other) });
      const before = a.send({ subagent_type: 'worker', prompt: `${a.w.plan} step 1` });
      const b = make({ after: true });
      const after = b.send({ subagent_type: 'worker', prompt: `${b.w.plan} step 1` });
      const refused = (r) => held(r, /^RUN WAITS FOR ITS TIER: /);
      const noPage = (r) => held(r, /^NO PAGE BEHIND THIS SEND: /);
      return h.assertAll([
        ['on the top tier a launch whose script is the installed run-page.js text, whole, for a page that stands as approved passes', passes(same), said(same)],
        ['a script that differs from it by one character is refused, by the send hold, which judges before the tier of the run', noPage(differs), said(differs)],
        ['a launch of that text for a page not approved is refused the same way', noPage(notApproved), said(notApproved)],
        ['a step is refused while no launch has been given for the page', refused(before), said(before)],
        ['after a launch given as its text for the page, a worker sent the page\'s path, the word step and a number passes', passes(after), said(after)],
      ]);
    },
  },
  {
    name: 'the run script (plans/native/run-page.js): it sends each step in order to the role named, on the sonnet tier, sends a FAILED step once more, stops at the first step that does not end as it should, and returns each step, what stopped it and every Found line',
    guards: [],
    async run(m, dir, h) {
      const src = readFileSync(join(dir, 'plans', 'native', 'run-page.js'), 'utf8');
      const body = src.slice(src.indexOf('phase(\'Run\')'));
      const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor;
      const S = [{ n: 1, role: 'worker' }, { n: 2, role: 'worker' }, { n: 3, role: 'checker' }];
      const go = async (answers, extra = {}) => {
        const calls = [];
        const agent = async (prompt, opts) => { calls.push({ prompt, opts }); const x = answers[calls.length - 1]; return x === undefined ? null : x; };
        const r = await new AsyncFunction('agent', 'phase', 'args', body)(agent, () => {}, { page: '/p.md', steps: S, ...extra });
        return { r, sent: calls.map((c) => `${c.prompt}|${c.opts.agentType}|${c.opts.model}`).join(' ; ') };
      };
      const done = await go(['DONE\nall', 'DONE\nFound: a thing left', 'CHECK PASS abc']);
      const again = await go(['FAILED\nred', 'DONE', 'DONE', 'CHECK PASS x']);
      const twice = await go(['FAILED\nred', 'FAILED\nred again', 'DONE']);
      const eject = await go(['DONE', 'EJECT\nnot foreseen', 'CHECK PASS x']);
      const checkFail = await go(['DONE', 'DONE', 'CHECK FAIL x\nfault']);
      const workerPass = await go(['CHECK PASS x']);
      const none = await go(['DONE', undefined]);
      const from = await go(['CHECK PASS x'], { from: 3 });
      const noWord = await go(['All good.']);
      const longer = await go(['DONEISH']);
      const stop = (x) => (x.r.stopped ? `${x.r.stopped.step}:${x.r.stopped.word}` : 'none');
      return h.assertAll([
        ['three steps that end as they should are sent in order, each to its role on the sonnet tier, and the run ends done', done.r.ended === 'done' && done.sent === '/p.md step 1|worker|sonnet ; /p.md step 2|worker|sonnet ; /p.md step 3|checker|sonnet', JSON.stringify(done)],
        ['a line an answer opens with Found is returned with its step', JSON.stringify(done.r.found) === JSON.stringify(['step 2: Found: a thing left']), JSON.stringify(done.r.found)],
        ['each step is returned with its word and its first line', JSON.stringify(done.r.steps[2]) === JSON.stringify({ step: 3, role: 'checker', word: 'CHECK PASS', first: 'CHECK PASS abc' }), JSON.stringify(done.r.steps)],
        ['a step that hands back FAILED is sent once more, and the run goes on where it then ends DONE', again.r.ended === 'done' && again.sent.split(' ; ').length === 4 && again.sent.startsWith('/p.md step 1|worker|sonnet ; /p.md step 1|worker|sonnet'), again.sent],
        ['a second FAILED stops the run at that step, with its whole answer', stop(twice) === '1:FAILED' && twice.sent.split(' ; ').length === 2 && twice.r.stopped.answer === 'FAILED\nred again', JSON.stringify(twice)],
        ['EJECT stops the run and nothing more is sent', stop(eject) === '2:EJECT' && eject.sent.split(' ; ').length === 2, JSON.stringify(eject)],
        ['CHECK FAIL stops the run', stop(checkFail) === '3:CHECK FAIL', JSON.stringify(checkFail)],
        ['CHECK PASS from a worker is not DONE and stops the run', stop(workerPass) === '1:CHECK PASS', JSON.stringify(workerPass)],
        ['no answer stops the run', stop(none) === '2:NO ANSWER', JSON.stringify(none)],
        ['a launch from step 3 sends only step 3', from.r.ended === 'done' && from.sent === '/p.md step 3|checker|sonnet', from.sent],
        ['an answer that opens with no word, or with a longer word, stops the run', stop(noWord) === '1:NO WORD' && stop(longer) === '1:NO WORD', JSON.stringify(noWord) + JSON.stringify(longer)],
      ]);
    },
  },
  {
    name: 'hold 1 (plan mode entry): the session\'s own EnterPlanMode is refused under a message with no go-word and under the word stop, passes after a go message and when the mode is already plan; ExitPlanMode is refused under the word stop and passes under no go-word; no latch is set',
    guards: ['wp_enter_none', 'wp_enter_mode', 'wp_enter_stop', 'wp_exit_stop'],
    run(m, dir, h) {
      const w = world(h);
      const corr = h.transcript([typed(h, 0, 'Ok but change the plan first.')]);
      const go = h.transcript([typed(h, 0, 'Draw the page now. Go.')]);
      const stop = h.transcript([typed(h, 0, 'Stop. Everything right now.')]);
      const enterCorr = w.run(dir, call('EnterPlanMode', {}, corr, { permission_mode: 'auto' }));
      const enterCorrPlan = w.run(dir, call('EnterPlanMode', {}, corr, { permission_mode: 'plan' }));
      const enterGo = w.run(dir, call('EnterPlanMode', {}, go, { permission_mode: 'auto' }));
      const enterStop = w.run(dir, call('EnterPlanMode', {}, stop, { permission_mode: 'auto' }));
      const exitStop = w.run(dir, call('ExitPlanMode', {}, stop, { permission_mode: 'plan' }));
      const exitCorr = w.run(dir, call('ExitPlanMode', {}, corr, { permission_mode: 'plan' }));
      const bashAfter = w.run(dir, call('Bash', { command: 'ls' }, corr));
      return h.assertAll([
        ['under a message with no go-word EnterPlanMode with the mode auto exits 2 with NO PAGE WAS ASKED FOR', held(enterCorr, /^NO PAGE WAS ASKED FOR: .*go-word.*set in the app.*plain text/s), said(enterCorr)],
        ['with the mode plan it passes', passes(enterCorrPlan), said(enterCorrPlan)],
        ['after a message that ends with a go-word it passes', passes(enterGo), said(enterGo)],
        ['under the word stop it is refused with the stop text', held(enterStop, /^STOP: /), said(enterStop)],
        ['under the word stop ExitPlanMode is refused', held(exitStop, /^STOP: /), said(exitStop)],
        ['under a message with no go-word ExitPlanMode passes', passes(exitCorr), said(exitCorr)],
        ['a Bash after the refusals passes and no latch was written', passes(bashAfter) && readdirSync(w.latch).length === 0, said(bashAfter) + readdirSync(w.latch).join(',')],
      ]);
    },
  },
  {
    name: 'hold 1 (stop, plan file): under the word stop a Write of a plan file with the mode plan passes, the same with the mode auto is refused, and a Write of a repository file with the mode plan is refused',
    guards: ['wp_write_mode', 'wp_write_dir'],
    run(m, dir, h) {
      const w = world(h);
      const stop = h.transcript([typed(h, 0, 'Stop. Everything right now.')]);
      const planOk = w.run(dir, call('Write', { file_path: w.plan, content: 'x' }, stop, { permission_mode: 'plan' }));
      const planAuto = w.run(dir, call('Write', { file_path: w.plan, content: 'x' }, stop, { permission_mode: 'auto' }));
      const repoPlan = w.run(dir, call('Write', { file_path: w.repoFile, content: 'x' }, stop, { permission_mode: 'plan' }));
      return h.assertAll([
        ['a Write of a plan file with the mode plan passes', passes(planOk), said(planOk)],
        ['the same Write with the mode auto is refused', held(planAuto, /^STOP: /), said(planAuto)],
        ['a Write of a repository file with the mode plan is refused', held(repoPlan, /^STOP: /), said(repoPlan)],
      ]);
    },
  },
  {
    name: 'hold 1 (stop, beside another word): a message that has the word stop with another word beside it in every sentence where it stands sets no stop, whether a negative stands before it, the word hook after it, a comma and more words after it, or it ends a longer sentence: an agent\'s Edit and a main-thread Bash pass, and a main-thread send of an agent is held as under any message with no go-word',
    guards: ['sw_alone', 'sw_nonempty'],
    run(m, dir, h) {
      const w = world(h);
      const run = (text, tool, input, extra = {}) => w.run(dir, call(tool, input, h.transcript([typed(h, 0, text)]), extra));
      const texts = ['Do not stop the build.', 'Please look at the stop hook.', 'Stop, then tell me what failed.', 'We have to stop here', 'Read stop-guard.mjs for me.', 'The stop hooks are odd.', 'Never stop working.', 'Hold on. Please stop now.'];
      const rows = [];
      for (const t of texts) {
        const edit = run(t, 'Edit', { file_path: w.scratch, old_string: 'a', new_string: 'b' }, { agent_id: 'ag1' });
        const bash = run(t, 'Bash', { command: 'ls' });
        const send = run(t, 'Agent', { prompt: 'x' });
        rows.push([`"${t}": an agent's Edit and a main-thread Bash pass`, passes(edit) && passes(bash), said(edit) + said(bash)]);
        rows.push([`"${t}": a main-thread send of an agent is refused with NEW STARTS HELD`, held(send, /^NEW STARTS HELD/), said(send)]);
      }
      return h.assertAll(rows);
    },
  },
  {
    name: 'hold 0 (read): a read hold that throws passes the call with one line to the error output, and the other holds still judge it',
    guards: ['hx_catch'],
    run(m, dir, h) {
      const w = world(h);
      const hub = pagedHub(h, dir);
      const start = h.transcript([typed(h, 0, 'Stop.')]);
      const plain = reading(w, hub, call('Bash', { command: 'ls' }, start));
      const thrown = w.run(hub, call('Bash', { command: 'ls' }, start), { HOOK_DISPATCH_READ_HOLD: 'on', HOOK_DISPATCH_THROW: 'read' });
      const lines = thrown.stderr.split('\n').filter(Boolean);
      return h.assertAll([
        ['with the read due and a stop standing the read hold speaks first', held(plain, /STANDING PAGES UNREAD/), said(plain)],
        ['with the read hold thrown the call is still held, by the stop, and one line says the read hold failed', held(thrown, /STOP: /) && lines.filter((l) => /the read hold failed and let the call pass/.test(l)).length === 1, said(thrown)],
      ]);
    },
  },
  {
    name: 'typed messages (filed): a start with no file writes every typed message whole under its heading with its California time, a prompt and one from the queue, and none of hook feedback, a notification, a hand-back, a slash command, a tool result or a compaction\'s summary; a compaction\'s print names the file and its count; an agent\'s start files none; a file that cannot be written is one line and no refusal',
    guards: ['rc_first', 'rc_whole', 'rc_typed', 'rc_queue', 'rc_time', 'rc_mkdir', 'rc_path', 'rc_print', 'rc_failline', 'rc_skipped'],
    run(m, dir, h) {
      const first = 'Plant first message.\nIts second line holds a ## mark that is no heading.';
      const queued = 'Plant queued message typed in the middle of a turn.';
      const third = 'Plant third message.';
      const fourth = 'Plant fourth message. Go.';
      const tmpRoot = h.tmp('dp-tmp-');
      const { record, file } = recallSession(h, tmpRoot, () => [
        typed(h, 0, first),
        h.turn(100, 'Stop hook feedback: planted feedback words'),
        handBack(h, 200, 'planted hand-back words'),
        modelCommand(h, 300, 'planted-model'),
        h.tool(500, 'rc-t', 'Bash', { command: 'ls' }), h.result(501, 'rc-t', 'planted tool result words'),
        { type: 'user', timestamp: h.ts(600), message: { role: 'user', content: '<task-notification>planted notification words</task-notification>' } },
        ...compaction(h, 700),
        enqueue(h, 3600, queued), absorbed(h, 3660, queued),
        typed(h, 51300, third),
        typed(h, 68400, fourth),
      ], { filed: false, sid: 'rc-session' });
      const payload = (source, extra = {}) => ({ source, transcript_path: record, session_id: 'rc-session', ...extra });
      const tierRec = h.tmp('dp-tier-');
      const env = { env: { TMPDIR: tmpRoot, TIER_RECORD_DIR: tierRec } };
      const start = disp(h, dir, 'SessionStart', payload('startup'), env);
      const got = existsSync(file) ? readFileSync(file, 'utf8') : null;
      const expected = [RECALL_FIRST, '', '## 1. Oct 1, 05:00', '', first, '', '## 2. Oct 1, 06:00', '', queued, '', '## 3. Oct 1, 19:15', '', third, '', '## 4. Oct 2, 00:00', '', fourth, ''].join('\n');
      const compact = disp(h, dir, 'SessionStart', payload('compact'), env);
      const resume = disp(h, dir, 'SessionStart', payload('resume'), env);
      const agentRoot = h.tmp('dp-tmp-');
      const agentRec = recallSession(h, agentRoot, () => [typed(h, 0, first)], { filed: false, sid: 'rc-session' });
      const agent = disp(h, dir, 'SessionStart', { source: 'startup', transcript_path: agentRec.record, session_id: 'rc-session', agent_id: 'a1' }, { env: { TMPDIR: agentRoot, TIER_RECORD_DIR: tierRec } });
      const bareRoot = h.tmp('dp-tmp-');
      const bare = disp(h, dir, 'SessionStart', { source: 'compact', session_id: 'rc-session' }, { env: { TMPDIR: bareRoot, TIER_RECORD_DIR: tierRec } });
      const blocked = join(h.tmp('dp-tmp-'), 'not-a-folder');
      writeFileSync(blocked, 'a file where a folder is needed\n');
      const blockedRec = recallSession(h, blocked, () => [typed(h, 0, first)], { filed: false, sid: 'rc-session' });
      const failed = disp(h, dir, 'SessionStart', { source: 'compact', transcript_path: blockedRec.record, session_id: 'rc-session' }, { env: { TMPDIR: blocked, TIER_RECORD_DIR: tierRec } });
      const failLines = failed.stdout.split('\n').filter((l) => /^TYPED MESSAGES NOT FILED: /.test(l));
      const startLines = start.stdout.split('\n').filter(Boolean);
      const resumeLines = resume.stdout.split('\n').filter(Boolean);
      return h.assertAll([
        ['a start with a transcript prints the page line, then one line that opens SERVING: planted-model, and nothing else', start.status === 0 && startLines.length === 2 && startLines[0] === pageLine(dir) && startLines[1].startsWith('SERVING: planted-model') && start.stdout === `${startLines.join('\n')}\n`, said(start)],
        ['the file stands in the session scratchpad and holds block A1, then each typed message whole under its heading with its California time', got === expected, `${file}\n${got}`],
        ['no hook feedback, notification, hand-back, slash command, tool result or summary is in it', got !== null && !/planted/.test(got), String(got)],
        ['a compaction start opens with the page line, holds one line that opens SERVING: planted-model and the line that names the file by its full path and the count of messages, and has three lines that are not empty', compact.status === 0 && compact.stdout.startsWith(`${pageLine(dir)}\n`) && compact.stdout.split('\n').filter((l) => l.startsWith('SERVING: planted-model')).length === 1 && compact.stdout.includes(`TYPED MESSAGES FILED: ${file} holds the 4 typed messages`) && compact.stdout.split('\n').filter(Boolean).length === 3, said(compact)],
        ['a resume prints the page line, then one line that opens SERVING: planted-model, and nothing else', resume.status === 0 && resumeLines.length === 2 && resumeLines[0] === pageLine(dir) && resumeLines[1].startsWith('SERVING: planted-model') && resume.stdout === `${resumeLines.join('\n')}\n`, said(resume)],
        ['an agent\'s start files nothing and prints nothing', agent.status === 0 && agent.stdout === '' && !existsSync(recallPath(agentRoot, agentRec.record, 'rc-session')), said(agent)],
        ['a start with no transcript prints the one line only and makes no folder', bare.status === 0 && bare.stdout === `${pageLine(dir)}\n` && readdirSync(bareRoot).length === 0, said(bare)],
        ['a file that cannot be written is one line that says so and why, with the one line before it, and the start exits 0', failed.status === 0 && failed.stdout.startsWith(`${pageLine(dir)}\n`) && failLines.length === 1 && /could not be written/.test(failLines[0]), said(failed)],
      ]);
    },
  },
  {
    name: 'hold 0 (read): after a compaction a main-thread call is refused until the file of the typed messages has been read whole, the refusal names its path and ends with its Why; a Read of it passes; nothing is held where the file is not there, with no compaction since, for an agent, or once it has been read after the compaction',
    guards: ['rc_hold', 'rc_live', 'rc_resume', 'rc_absent', 'rc_why_recall', 'rc_list', 'rc_head'],
    run(m, dir, h) {
      const w = world(h);
      const hub = pagedHub(h, dir);
      const tmpRoot = h.tmp('dp-tmp-');
      const pages = (s) => readAllThree(h, s, hub);
      const after = (more) => (file) => [typed(h, 0, 'Go.'), ...pages(1), ...compaction(h, 20), typed(h, 22, 'Carry on. Go.'), ...pages(30), ...more(file)];
      const bashOf = (s, extra = {}) => readingIn(w, hub, call('Bash', { command: 'ls' }, s.record, extra), tmpRoot);
      const due = recallSession(h, tmpRoot, after(() => []));
      const unread = bashOf(due);
      const readIt = readingIn(w, hub, call('Read', { file_path: due.file }, due.record), tmpRoot);
      const partial = recallSession(h, tmpRoot, after((f) => readFileOf(h, 40, 'rc-p', f, RECALL_LINES, { from: 1, to: 3 })));
      const whole = recallSession(h, tmpRoot, after((f) => readFileOf(h, 40, 'rc-w', f, RECALL_LINES)));
      const early = recallSession(h, tmpRoot, (f) => [typed(h, 0, 'Go.'), ...pages(1), ...readFileOf(h, 15, 'rc-e', f, RECALL_LINES), ...compaction(h, 20), typed(h, 22, 'Carry on. Go.'), ...pages(30)]);
      const resumed = recallSession(h, tmpRoot, () => [typed(h, 0, 'Go.'), ...pages(1)]);
      const absent = recallSession(h, tmpRoot, after(() => []), { filed: false });
      const both = recallSession(h, tmpRoot, () => [typed(h, 0, 'Go.'), ...compaction(h, 20), typed(h, 22, 'Carry on. Go.')]);
      const bothR = bashOf(both);
      return h.assertAll([
        ['with the pages read after a compaction and the file not, a Bash is refused with the name in capitals and what passes', held(unread, /^TYPED MESSAGES UNREAD: .*may only read.*Only reads pass, and TaskStop on the main thread; an agent's calls are not held.*lift/s) && !/STANDING PAGES UNREAD/.test(unread.stderr), said(unread)],
        ['the refusal names the file by its full path with its lines', unread.stderr.includes(`${due.file} (every line, ${RECALL_LINES.length} lines)`), said(unread)],
        ['the refusal ends with the Why of block A2', unread.stderr.trim().endsWith(RECALL_WHY), said(unread)],
        ['a Read of the file passes with nothing printed, and no latch was written', passes(readIt) && readdirSync(w.latch).length === 0, said(readIt) + readdirSync(w.latch).join(',')],
        ['part of the file read after the compaction leaves it due', held(bashOf(partial), /^TYPED MESSAGES UNREAD/), said(bashOf(partial))],
        ['the whole of it read after the compaction lifts it', passes(bashOf(whole)), said(bashOf(whole))],
        ['a read of it before the compaction counts for nothing', held(bashOf(early), /^TYPED MESSAGES UNREAD/), said(bashOf(early))],
        ['with no compaction since, as at a resume, nothing is held for the file', passes(bashOf(resumed)), said(bashOf(resumed))],
        ['where the file is not there nothing is held', passes(bashOf(absent)), said(bashOf(absent))],
        ['an agent\'s Bash is not held by it', passes(bashOf(due, { agent_id: 'ag1' })), said(bashOf(due, { agent_id: 'ag1' }))],
        ['with the pages unread as well the one refusal names the pages and the file, and ends with block A2', held(bothR, /^STANDING PAGES UNREAD: .*the standing pages and the file of its typed messages/s) && bothR.stderr.includes(`${both.file} (every line, ${RECALL_LINES.length} lines)`) && bothR.stderr.trim().endsWith(RECALL_WHY), said(bothR)],
      ]);
    },
  },
  {
    name: 'hold 0 (read): after a compaction more than two megabytes back the file of the typed messages is still due, and a whole read of it lifts it',
    guards: ['rc_unsure'],
    run(m, dir, h) {
      const w = world(h);
      const hub = pagedHub(h, dir);
      const tmpRoot = h.tmp('dp-tmp-');
      const big = (more) => (file) => [typed(h, 0, 'Go.'), ...compaction(h, 20), typed(h, 22, 'Carry on. Go.'), h.result(25, 'rc-big', 'x'.repeat(3 * 1024 * 1024)), ...readAllThree(h, 30, hub), ...more(file)];
      const bashOf = (s) => readingIn(w, hub, call('Bash', { command: 'ls' }, s.record), tmpRoot);
      const unread = recallSession(h, tmpRoot, big(() => []));
      const read = recallSession(h, tmpRoot, big((f) => readFileOf(h, 40, 'rc-bw', f, RECALL_LINES)));
      return h.assertAll([
        ['with the compaction beyond the first tail and the file unread a Bash is refused for the file', held(bashOf(unread), /^TYPED MESSAGES UNREAD/), said(bashOf(unread))],
        ['with the file read whole after it a Bash passes', passes(bashOf(read)), said(bashOf(read))],
      ]);
    },
  },
  {
    name: 'typed messages kept current: a message typed after a start is added to the end of the file at its prompt, one delivered from the queue before the next send of an agent passes, each once and told by its place in the record, harness text and an agent\'s call add nothing, a file with no state is added to and its state is written, and a state whose file is gone makes no file',
    guards: ['kt_prompt_hook', 'kt_prompt_main', 'kt_send', 'kt_send_main', 'kt_send_tool', 'kt_owner', 'kt_same', 'kt_absorb', 'kt_absorb_n', 'kt_pending_up', 'kt_anchor_after', 'kt_anchor_at', 'kt_number', 'kt_append', 'kt_state_write', 'kt_nostate', 'kt_file_exists', 'kt_widen', 'kt_state_start', 'kt_state_anchor', 'kt_state_filed'],
    run(m, dir, h) {
      const tmpRoot = h.tmp('dp-tmp-');
      // A send of the main thread is a step of a planted page that stands as approved in the session's record, which the send hold passes, so what this case is about is what a send does.
      const home = h.tmp('dp-home-');
      const page = join(home, '.claude', 'plans', 'p.md');
      mkdirSync(dirname(page), { recursive: true });
      writeFileSync(page, GOOD_PAGE);
      const env = { env: { TMPDIR: tmpRoot, HOME: home } };
      const stepInput = { description: 'x', subagent_type: 'worker', prompt: `${page} step 1` };
      const heads = (t) => (t.match(/^## \d+\. /gm) ?? []).length;
      const times = (t, s) => t.split(s).length - 1;
      const addToRecord = (record, entries) => appendFileSync(record, entries.map((e) => JSON.stringify(e)).join('\n') + '\n');
      /** A session whose record holds `entries`, with the calls a session makes. */
      const sess = (sid, entries, o = {}) => {
        const s = recallSession(h, tmpRoot, () => [...approvedPageOf(h, -10, `kt-ap-${sid}`, page, GOOD_PAGE), ...entries], { filed: false, sid, ...o });
        const payload = (extra = {}) => ({ transcript_path: s.record, session_id: sid, ...extra });
        return {
          ...s,
          read: () => (existsSync(s.file) ? readFileSync(s.file, 'utf8') : ''),
          add: (entries2) => addToRecord(s.record, entries2),
          start: (source = 'startup') => disp(h, dir, 'SessionStart', payload({ source }), env),
          prompt: (text, extra = {}) => disp(h, dir, 'UserPromptSubmit', payload({ prompt: text, ...extra }), env),
          call: (tool_name, tool_input, extra = {}) => disp(h, dir, 'PreToolUse', payload({ tool_name, tool_input, ...extra }), env),
        };
      };
      const first = 'Plant first message.';
      const second = 'Plant second message.';
      const third = 'Plant third message typed at its prompt.';
      const queued = 'Plant queued message typed in the middle of a turn. Go.';
      const a = sess('kt-a', [typed(h, 0, first), typed(h, 100, second)]);
      const aStart = a.start();
      const atStart = a.read();
      const p1 = a.prompt(third);
      const afterPrompt = a.read();
      a.add([typed(h, 200, third), enqueue(h, 300, queued), absorbed(h, 360, queued)]);
      const s1 = a.call('Agent', stepInput);
      const afterSend = a.read();
      const s2 = a.call('Agent', stepInput);
      const afterSecond = a.read();
      // A go-word typed twice, each at its own prompt, is filed twice, and neither is filed again before the next send.
      const t = sess('kt-t', [typed(h, 0, 'Plant twice start.')]);
      t.start();
      t.prompt('Go.');
      t.add([typed(h, 100, 'Go.')]);
      t.prompt('Go.');
      t.add([typed(h, 200, 'Go.'), typed(h, 300, 'Plant after the twice. Go.')]);
      const tSend = t.call('Agent', stepInput);
      const tText = t.read();
      // Harness text that arrives as a prompt is not filed.
      const n = sess('kt-n', [typed(h, 0, first)]);
      n.start();
      const nBefore = n.read();
      n.prompt('<task-notification>planted notice words</task-notification>');
      n.prompt('Stop hook feedback: planted feedback words');
      n.prompt('   ');
      // A record that already holds the message at its prompt files it once.
      const r = sess('kt-r', [typed(h, 0, first)]);
      r.start();
      r.add([typed(h, 100, 'Plant already in the record.')]);
      r.prompt('Plant already in the record.');
      const rText = r.read();
      // An agent's prompt and an agent's send add nothing, and neither does a main-thread call that is no send.
      const g = sess('kt-g', [typed(h, 0, first)]);
      g.start();
      g.add([typed(h, 100, 'Plant unfiled message. Go.')]);
      const gBefore = g.read();
      g.prompt('Plant words from an agent.', { agent_id: 'ag1' });
      g.call('Agent', { prompt: 'x' }, { agent_id: 'ag1' });
      const gAgent = g.read();
      g.call('Bash', { command: 'ls' });
      const gBash = g.read();
      g.call('Agent', stepInput);
      const gSend = g.read();
      // A file with no state beside it is added to at the next typed message, and its state is written; a state whose file is gone makes no file.
      const z = sess('kt-z', [typed(h, 0, first)], { filed: true });
      const zBefore = z.read();
      z.prompt('Plant words with no state.');
      const zAfter = z.read();
      const zState = existsSync(z.file.replace(/\.md$/, '.state')) ? JSON.parse(readFileSync(z.file.replace(/\.md$/, '.state'), 'utf8')) : null;
      const y = sess('kt-y', [typed(h, 0, first)]);
      y.start();
      rmSync(y.file, { force: true });
      y.prompt('Plant words with no file.');
      // The message last filed is more than two megabytes back in the record: the tail widens to find it.
      const b = sess('kt-b', [typed(h, 0, first)]);
      b.start();
      b.add([h.result(10, 'kt-big', 'x'.repeat(3 * 1024 * 1024)), typed(h, 20, 'Plant after the big result.')]);
      b.prompt('Plant at the prompt after it.');
      const bText = b.read();
      const quiet = (r2) => r2.status === 0 && r2.stdout === `${pageLine(dir)}\n` && r2.stderr === '';
      return h.assertAll([
        ['a start files the two messages it finds', aStart.status === 0 && heads(atStart) === 2, said(aStart)],
        ['a prompt prints the one line and nothing else, and exits 0', quiet(p1), said(p1)],
        ['the message a prompt carries is added to the end, as message 3, and what was filed is left as it was', afterPrompt.startsWith(atStart) && heads(afterPrompt) === 3 && /^## 3\. [A-Z][a-z]{2} \d+, \d\d:\d\d$/m.test(afterPrompt) && afterPrompt.endsWith(`\n\n${third}\n`), afterPrompt],
        ['a send of an agent passes', s1.status === 0 && s1.stdout === '' && s2.status === 0, said(s1) + said(s2)],
        ['before the send passes the queued message is in the file, as message 4, after the third', heads(afterSend) === 4 && /^## 4\. /m.test(afterSend) && afterSend.startsWith(afterPrompt) && afterSend.endsWith(`\n\n${queued}\n`), afterSend],
        ['the third message, added at its prompt, is not added again when the record shows it', times(afterSend, third) === 1, afterSend],
        ['a second send adds nothing', afterSecond === afterSend, afterSecond],
        ['a go-word typed twice at two prompts stands twice, and nothing was added again at the send', tSend.status === 0 && times(tText, '\nGo.\n') === 2 && heads(tText) === 4 && tText.endsWith('\n\nPlant after the twice. Go.\n'), tText],
        ['a notice of a task, hook feedback and an empty prompt are not added', n.read() === nBefore, n.read()],
        ['a message the record already holds at its prompt is filed once', times(rText, 'Plant already in the record.') === 1 && heads(rText) === 2, rText],
        ['an agent\'s prompt and an agent\'s send add nothing', gAgent === gBefore, gAgent],
        ['a main-thread call that is no send adds nothing', gBash === gBefore, gBash],
        ['a send of the main thread adds the message the record holds', times(gSend, 'Plant unfiled message. Go.') === 1 && heads(gSend) === 2, gSend],
        ['a file with no state is added to at the next typed message, what it held stays as it was, the message of the record that it did not hold and the prompt\'s are added, and its state is written', zAfter.startsWith(zBefore) && heads(zAfter) === 3 && times(zAfter, first) === 1 && times(zAfter, 'Plant words with no state.') === 1 && zState !== null && zState.filed === 3 && zState.pending === 1, zAfter],
        ['a state whose file is gone makes no file', !existsSync(y.file), y.read()],
        ['a message more than two megabytes back is found, and the two after it are added in order', heads(bText) === 3 && bText.indexOf(first) < bText.indexOf('Plant after the big result.') && bText.indexOf('Plant after the big result.') < bText.indexOf('Plant at the prompt after it.'), bText.slice(0, 600)],
      ]);
    },
  },
  {
    name: 'typed messages (a start only adds): a start writes the file whole only where it is not there; with the file there it adds each typed message the file does not hold, numbered on, and leaves every filed line as it was, whether the record shows all of the filed messages, only the last of them, or none; with no state it adds only what the file does not hold, files nothing twice and writes the state; a message added at its prompt and then shown by the record is not added again; at a compaction the count printed and the count of lines that is due are the file\'s',
    guards: ['ks_keep', 'ks_add', 'ks_count', 'ks_cut_time', 'ks_take', 'kt_nostate', 'ks_state_k', 'kt_state_start', 'kt_state_anchor', 'kt_state_filed'],
    run(m, dir, h) {
      const tmpRoot = h.tmp('dp-tmp-');
      const env = { env: { TMPDIR: tmpRoot } };
      const heads = (t) => (t.match(/^## \d+\. /gm) ?? []).length;
      const times = (t, s) => t.split(s).length - 1;
      const lineEntries = (entries) => entries.map((e) => JSON.stringify(e)).join('\n') + '\n';
      /** A session whose record holds `entries`, with the calls a session makes. */
      const sess = (sid, entries) => {
        const s = recallSession(h, tmpRoot, () => entries, { filed: false, sid });
        const payload = (extra = {}) => ({ transcript_path: s.record, session_id: sid, ...extra });
        const statePath = s.file.replace(/\.md$/, '.state');
        return {
          ...s,
          statePath,
          read: () => (existsSync(s.file) ? readFileSync(s.file, 'utf8') : ''),
          stateOf: () => (existsSync(statePath) ? JSON.parse(readFileSync(statePath, 'utf8')) : null),
          add: (more) => appendFileSync(s.record, lineEntries(more)),
          rewrite: (more) => writeFileSync(s.record, lineEntries(more)),
          start: (source = 'startup') => disp(h, dir, 'SessionStart', payload({ source }), env),
          prompt: (text) => disp(h, dir, 'UserPromptSubmit', payload({ prompt: text }), env),
        };
      };
      const ten = Array.from({ length: 10 }, (_, k) => typed(h, k * 100, `Plant message number ${k + 1} of the ten.`));
      // A: a start with no file writes it whole; a record that holds every filed message and two more has the two added at the end, numbered on.
      const a = sess('ks-a', ten.slice(0, 3));
      a.start();
      const aWhole = a.read();
      const aState = a.stateOf();
      a.add([typed(h, 1000, 'Plant later message one.'), typed(h, 1100, 'Plant later message two.')]);
      a.start();
      const aAfter = a.read();
      const aRestart = a.start();
      // B: a record that holds only the last three of ten filed messages and one more leaves the ten and adds the one.
      const b = sess('ks-b', ten);
      b.start();
      const bBefore = b.read();
      b.rewrite([...ten.slice(7), typed(h, 2000, 'Plant after the cut.')]);
      b.start();
      const bAfter = b.read();
      // C: a record that holds none of the filed messages and two that were typed later leaves the ten and adds the two.
      const c = sess('ks-c', ten);
      c.start();
      const cBefore = c.read();
      c.rewrite([typed(h, 450, 'Plant older than the last filed.'), typed(h, 3000, 'Plant far message one.'), typed(h, 3100, 'Plant far message two.')]);
      c.start();
      const cAfter = c.read();
      // D: a record that holds no typed message at all takes nothing out of the file.
      const d = sess('ks-d', ten);
      d.start();
      const dBefore = d.read();
      d.rewrite([h.turn(5, 'Stop hook feedback: planted feedback words')]);
      d.start();
      const dAfter = d.read();
      // E: a file with no state: only what the file does not hold is added, a go-word typed twice in one minute is held twice, the state is written,
      // and the same holds between starts at the next typed message.
      const e = sess('ks-e', [typed(h, 0, 'Plant first of the set.'), typed(h, 60, 'Go.')]);
      e.start();
      rmSync(e.statePath, { force: true });
      e.add([typed(h, 90, 'Go.'), typed(h, 500, 'Plant later of the set.')]);
      e.start();
      const eStart = e.read();
      const eState = e.stateOf();
      rmSync(e.statePath, { force: true });
      e.add([typed(h, 700, 'Plant between the starts.')]);
      e.prompt('Plant typed at its prompt.');
      const eBetween = e.read();
      const eStateBetween = e.stateOf();
      // The message added at its prompt is then shown by the record at a start and is not added again.
      e.add([typed(h, 800, 'Plant typed at its prompt.')]);
      e.start();
      const eShown = e.read();
      // F: at a compaction the count printed and the count of lines that is due are the file's, with a record that was cut.
      const f = sess('ks-f', ten);
      f.start();
      f.rewrite([...ten.slice(7), typed(h, 2000, 'Plant after the cut. Go.')]);
      const fCompact = f.start('compact');
      const fText = f.read();
      const fLines = fText.split('\n').slice(0, -1).length;
      const fDue = existsSync(f.file.replace(/\.md$/, '.due')) ? readFileSync(f.file.replace(/\.md$/, '.due'), 'utf8') : null;
      return h.assertAll([
        ['a start with no file writes the three messages whole', heads(aWhole) === 3 && aWhole.startsWith(`${RECALL_FIRST}\n\n## 1. `), aWhole],
        ['a record that holds every filed message and two more has the two added at the end, numbered on, and every earlier line stands byte for byte', aAfter.startsWith(aWhole) && heads(aAfter) === 5 && /\n## 4\. [A-Z][a-z]{2} \d+, \d\d:\d\d\n\nPlant later message one\.\n\n## 5\. [^\n]+\n\nPlant later message two\.\n$/.test(aAfter), aAfter],
        ['a start that finds nothing new leaves the file as it was', aRestart.status === 0 && a.read() === aAfter, a.read()],
        ['a record that holds only the last three of ten filed messages and one more leaves the ten and adds the one', bAfter.startsWith(bBefore) && heads(bBefore) === 10 && heads(bAfter) === 11 && /\n## 11\. [^\n]+\n\nPlant after the cut\.\n$/.test(bAfter) && bAfter.endsWith('\n\nPlant after the cut.\n') && times(bAfter, 'of the ten.') === 10, bAfter],
        ['a record that holds none of the filed messages and two typed later leaves the ten and adds the two, numbered on', cAfter.startsWith(cBefore) && heads(cAfter) === 12 && /\n## 11\. [^\n]+\n\nPlant far message one\.\n\n## 12\. [^\n]+\n\nPlant far message two\.\n$/.test(cAfter), cAfter],
        ['a message of the record typed before the last one filed is not added', times(cAfter, 'Plant older than the last filed.') === 0, cAfter],
        ['the state after the cut says twelve are filed', c.stateOf()?.filed === 12, JSON.stringify(c.stateOf())],
        ['a start that writes the file whole writes the state beside it: three filed, the last message and none waiting', aState?.filed === 3 && typeof aState?.anchor?.at === 'string' && typeof aState?.anchor?.hash === 'string' && aState?.pending === 0, JSON.stringify(aState)],
        ['a record that holds no typed message at all takes nothing out of the file', dAfter === dBefore && heads(dAfter) === 10, dAfter.slice(0, 300)],
        ['with no state a start adds only what the file does not hold: the later message and the second go-word, and nothing twice', heads(eStart) === 4 && times(eStart, 'Plant first of the set.') === 1 && times(eStart, '\nGo.\n') === 2 && eStart.endsWith('\n\nPlant later of the set.\n'), eStart],
        ['the start wrote the state, with four filed', eState?.filed === 4 && eState?.pending === 0, JSON.stringify(eState)],
        ['between starts, with no state, the message the record holds and the prompt\'s are added and nothing is added twice, and the state is written', heads(eBetween) === 6 && times(eBetween, 'Plant between the starts.') === 1 && times(eBetween, 'Plant typed at its prompt.') === 1 && eBetween.startsWith(eStart) && eStateBetween?.filed === 6 && eStateBetween?.pending === 1, eBetween],
        ['a message added at its prompt and then shown by the record at a start is not added again', eShown === eBetween && e.stateOf()?.pending === 0, eShown],
        ['at a compaction the print gives the file\'s count of messages, which is more than the record\'s', fCompact.status === 0 && fCompact.stdout.includes(`TYPED MESSAGES FILED: ${f.file} holds the 11 typed messages of this session`), said(fCompact)],
        ['at a compaction the count of lines that is due is the lines of the file after the adding', heads(fText) === 11 && fDue === `${fLines}\n`, `${fLines} ${fDue}`],
      ]);
    },
  },
  {
    name: 'hold 0 (read): after a compaction only the lines the file held then are due: the start records their count, lines added later are never due, a resume makes nothing due, a read made before the file grew still counts, and where no count is recorded the file is due whole',
    guards: ['kt_due_write', 'kt_due_any', 'kt_due_file', 'kt_due_parse', 'kt_due_lines', 'kt_cap', 'kt_total', 'kt_list_text', 'kt_dueto_here'],
    run(m, dir, h) {
      const w = world(h);
      const hub = pagedHub(h, dir);
      const tmpRoot = h.tmp('dp-tmp-');
      const env = { env: { TMPDIR: tmpRoot } };
      const pages = (s) => readAllThree(h, s, hub);
      const addToRecord = (record, entries) => appendFileSync(record, entries.map((e) => JSON.stringify(e)).join('\n') + '\n');
      const build = () => recallSession(h, tmpRoot, () => [typed(h, 0, 'Go.'), ...compaction(h, 20), typed(h, 22, 'Carry on. Go.'), ...pages(30)], { filed: false });
      const startOf = (s, source) => disp(h, dir, 'SessionStart', { source, transcript_path: s.record, session_id: 'dp-session' }, env);
      const bashOf = (s) => readingIn(w, hub, call('Bash', { command: 'ls' }, s.record), tmpRoot);
      const linesOf = (s) => readFileSync(s.file, 'utf8').split('\n').slice(0, -1);
      const dueOf = (s) => s.file.replace(/\.md$/, '.due');
      const grow = (s) => disp(h, dir, 'UserPromptSubmit', { transcript_path: s.record, session_id: 'dp-session', prompt: 'Plant typed after the compaction. Go.' }, env);
      // A: the count is recorded, a read of those lines lifts it, and the file grows.
      const a = build();
      startOf(a, 'compact');
      const rows = linesOf(a);
      const dueText = existsSync(dueOf(a)) ? readFileSync(dueOf(a), 'utf8') : null;
      const noRead = bashOf(a);
      addToRecord(a.record, readFileOf(h, 40, 'kt-r8', a.file, rows, { from: 1, to: rows.length - 1 }));
      const short = bashOf(a);
      addToRecord(a.record, readFileOf(h, 44, 'kt-r9', a.file, rows, { from: 1, to: rows.length }));
      const covered = bashOf(a);
      grow(a);
      const grown = linesOf(a).length;
      const afterGrow = bashOf(a);
      addToRecord(a.record, [typed(h, 60, 'Plant typed after the compaction. Go.')]);
      startOf(a, 'resume');
      const afterResume = bashOf(a);
      const dueResume = existsSync(dueOf(a)) ? readFileSync(dueOf(a), 'utf8') : null;
      // B: no count was recorded, so the file is due whole, and a read that the file has outgrown counts for nothing.
      const b = build();
      startOf(b, 'compact');
      rmSync(dueOf(b), { force: true });
      addToRecord(b.record, readFileOf(h, 44, 'kt-b9', b.file, linesOf(b), { from: 1, to: linesOf(b).length }));
      grow(b);
      const bHeld = bashOf(b);
      // C: a count that is not a number is no count.
      const c = build();
      startOf(c, 'compact');
      writeFileSync(dueOf(c), 'plant words\n');
      addToRecord(c.record, readFileOf(h, 44, 'kt-c9', c.file, linesOf(c), { from: 1, to: linesOf(c).length }));
      grow(c);
      const cHeld = bashOf(c);
      // D: a count past the file's end is no more than the file.
      const d = build();
      startOf(d, 'compact');
      writeFileSync(dueOf(d), '99\n');
      addToRecord(d.record, readFileOf(h, 44, 'kt-d9', d.file, linesOf(d)));
      const dPass = bashOf(d);
      return h.assertAll([
        ['a compaction start records the lines the file then held', rows.length === 9 && dueText === `${rows.length}\n`, `${rows.length} ${dueText}`],
        ['with no read the file is due as far as that count, and the refusal says so', held(noRead, /^TYPED MESSAGES UNREAD/) && noRead.stderr.includes(`${a.file} (lines 1 to ${rows.length}, the file as it stood at the compaction)`), said(noRead)],
        ['a read of one line fewer leaves it due', held(short, /^TYPED MESSAGES UNREAD/), said(short)],
        ['a read of those lines lifts it', passes(covered), said(covered)],
        ['lines added after the compaction are never due, though the read it made was of a file that has grown since', grown > rows.length && passes(afterGrow), `${grown} ${said(afterGrow)}`],
        ['a resume that files one more message makes nothing due and records no new count', passes(afterResume) && dueResume === dueText, `${said(afterResume)} ${dueResume}`],
        ['where no count is recorded the file is due whole, and a read of the file as it stood counts for nothing once it has grown', held(bHeld, /^TYPED MESSAGES UNREAD.*every line/s), said(bHeld)],
        ['a count that is not a number is no count', held(cHeld, /^TYPED MESSAGES UNREAD.*every line/s), said(cHeld)],
        ['a count past the file\'s end asks for no more than the file', passes(dPass), said(dPass)],
      ]);
    },
  },
  {
    name: 'agents held: a change of directory (cd, pushd, popd, at any depth of the line) is refused for the main thread with the words that say how to write the line, no latch is written, and git -C and a quoted cd pass',
    guards: ['ah_cd'],
    run(m, dir, h) {
      const w = world(h);
      const tr = h.transcript([typed(h, 0, 'Do the next thing. Go.')]);
      const bashOf = (command) => w.run(dir, call('Bash', { command }, tr));
      const lines = ['cd /x && ls', 'pushd /x', 'popd', 'ls; cd /x', '(cd /x && ls)', 'echo $(cd /x && pwd)', 'bash -c "cd /x && ls"'];
      const refused = lines.map((l) => [l, bashOf(l)]);
      const passed = ['git -C /x status', 'echo "cd /x"', 'echo "run pushd or popd here"'].map((l) => [l, bashOf(l)]);
      const after = bashOf('ls');
      return h.assertAll([
        ...refused.map(([l, r]) => [`the line ${l} is refused with the words of the hold`, held(r, /^CHANGE OF DIRECTORY: .*Every path is written in full, git takes -C and npm takes --prefix, and the same line sent again with full paths lifts it\./s), said(r)]),
        ...passed.map(([l, r]) => [`the line ${l} passes`, passes(r), said(r)]),
        ['no latch file was written and the next Bash passes', readdirSync(w.latch).length === 0 && passes(after), said(after) + readdirSync(w.latch).join(',')],
      ]);
    },
  },
  {
    name: 'agents held: an agent\'s first refusal for a change of directory writes no latch and says so, its second writes its latch, the next call of it is held, and another agent and the main thread are not held',
    guards: ['ah_cd_first'],
    run(m, dir, h) {
      const w = world(h);
      const tr = h.transcript([typed(h, 0, 'Do the next thing. Go.')]);
      const agent = (command, id = 'ag1') => w.run(dir, call('Bash', { command }, tr, { agent_id: id }));
      const latches = () => readdirSync(w.latch).filter((f) => f.endsWith('.json'));
      const first = agent('cd /x && ls');
      const afterFirst = latches();
      const plain = agent('ls');
      const second = agent('cd /x && ls');
      const afterSecond = latches();
      const next = agent('ls');
      const other = agent('ls', 'ag2');
      const otherFirst = agent('pushd /x', 'ag2');
      const main = w.run(dir, call('Bash', { command: 'ls' }, tr));
      return h.assertAll([
        ['the first refusal carries the words of the hold and says it writes no latch', held(first, /^CHANGE OF DIRECTORY: .*first refusal of an agent's change of directory, so it writes no latch for this agent; a second one writes it\./s), said(first)],
        ['and writes no latch', afterFirst.length === 0, afterFirst.join(',')],
        ['a plain Bash of the agent passes after it', passes(plain), said(plain)],
        ['the second refusal carries the words of the hold and no word of a first', held(second, /^CHANGE OF DIRECTORY: /) && !/first refusal/.test(second.stderr), said(second)],
        ['and writes the latch of that agent, named by the session and the agent', afterSecond.join(',') === 'dp-session.agent-ag1.json', afterSecond.join(',')],
        ['the next call of the agent is held after a refusal and repeats the change of directory words', held(next, /^HELD AFTER A REFUSAL: .*CHANGE OF DIRECTORY/s), said(next)],
        ['another agent is not held, and its first refusal is its own first', passes(other) && held(otherFirst, /first refusal of an agent's change of directory/), said(other) + said(otherFirst)],
        ['the main thread is not held and has no latch', passes(main) && !readdirSync(w.latch).includes('dp-session.json'), said(main) + readdirSync(w.latch).join(',')],
      ]);
    },
  },
  {
    name: 'agents held: a refusal of an agent\'s call writes its latch; its next Bash, Read and write of a scratchpad note are held with the first refusal repeated, its step\'s report and its own return pass, and the main thread and another agent are not held',
    guards: ['ah_latch_write', 'ah_latch_hold', 'ah_report_pass', 'ah_return_pass'],
    run(m, dir, h) {
      const w = world(h);
      const tr = h.transcript([typed(h, 0, 'Do the next thing. Go.')]);
      const agent = (tool, input, id = 'ag1', trans = tr) => w.run(dir, call(tool, input, trans, { agent_id: id }));
      const push = w.run(dir, { ...bash('git push origin claude/work', w.launch, tr), agent_id: 'ag1' });
      const files = readdirSync(w.latch);
      const nextBash = agent('Bash', { command: 'ls' });
      const nextRead = agent('Read', { file_path: '/x/y.txt' });
      const note = agent('Write', { file_path: `${SCRATCH}/notes.txt`, content: 'x' });
      const report = agent('Write', { file_path: `${SCRATCH}/progress/step-3-report.txt`, content: 'REFUSED' });
      const reportAgain = agent('Write', { file_path: `${SCRATCH}/progress/step-3-2-report.txt`, content: 'REFUSED' });
      const reportEdit = agent('Edit', { file_path: `${SCRATCH}/progress/step-3-report.txt`, old_string: 'a', new_string: 'b' });
      const wrongFolder = agent('Write', { file_path: `${SCRATCH}/notes/step-3-report.txt`, content: 'x' });
      const handBack = agent('SubagentHandback', { message: 'REFUSED' });
      const structured = agent('StructuredOutput', { verdict: 'REFUSED' });
      const other = agent('Bash', { command: 'ls' }, 'ag2');
      const main = w.run(dir, call('Bash', { command: 'ls' }, tr));
      const typedAfter = h.transcript([typed(h, 0, 'Do the next thing. Go.'), h.at(typed(h, 1, 'Ok, carry on with the plan.'), h.later(120))]);
      const afterMessage = agent('Bash', { command: 'ls' }, 'ag1', typedAfter);
      const stopTr = h.transcript([typed(h, 0, 'Stop.')]);
      const byStop = agent('Bash', { command: 'ls' }, 'ag3', stopTr);
      const afterStop = agent('Bash', { command: 'ls' }, 'ag3');
      const again = /^HELD AFTER A REFUSAL: .*PUSH GATE/s;
      return h.assertAll([
        ['the push guard refuses the agent\'s push and writes the agent\'s latch, named by the session and the agent', push.status === 2 && /PUSH GATE/.test(push.stderr) && files.join(',') === 'dp-session.agent-ag1.json', said(push) + files.join(',')],
        ['its next Bash is held and repeats the first refusal', held(nextBash, again), said(nextBash)],
        ['the words call another command, tool or wording a second route, say to hand back REFUSED, and say nothing lifts it', /second route/.test(nextBash.stderr) && /hand back REFUSED/.test(nextBash.stderr) && /Nothing lifts this for this agent/.test(nextBash.stderr), said(nextBash)],
        ['its next Read is held too', held(nextRead, again), said(nextRead)],
        ['its Write of a scratchpad file named notes.txt is held', held(note, again), said(note)],
        ['its Write of progress/step-3-report.txt passes', passes(report), said(report)],
        ['its Write of progress/step-3-2-report.txt passes', passes(reportAgain), said(reportAgain)],
        ['its Edit of its report passes', passes(reportEdit), said(reportEdit)],
        ['a file named step-3-report.txt in another folder of the scratchpad is held', held(wrongFolder, again), said(wrongFolder)],
        ['its call of SubagentHandback passes', passes(handBack), said(handBack)],
        ['its call of StructuredOutput passes', passes(structured), said(structured)],
        ['another agent is not held, and the main thread is not held and has no latch', passes(other) && passes(main) && !readdirSync(w.latch).includes('dp-session.json'), said(other) + said(main)],
        ['a message typed after the latch was written does not lift it', held(afterMessage, again), said(afterMessage)],
        ['the latch is still the one file of that agent', readdirSync(w.latch).join(',') === 'dp-session.agent-ag1.json,dp-session.agent-ag3.json', readdirSync(w.latch).join(',')],
        ['an agent that the typed word hold refuses under a stop is held the same way', held(byStop, /^STOP: /) && held(afterStop, /^HELD AFTER A REFUSAL: .*STOP: /s), said(byStop) + said(afterStop)],
      ]);
    },
  },
  {
    name: 'agents held: in a launch folder that is an app\'s repository alone, with the dispatcher run from a planted copy of the hub, a change of directory is refused and an agent is held after a refusal the same way',
    guards: ['ah_cd', 'ah_latch_write'],
    run(m, dir, h) {
      const parent = h.tmp('dp-parent-');
      const app = planted(h, {}, 'app', parent);
      const hub = hubCopy(h, dir);
      const home = h.tmp('dp-home-');
      const latch = h.tmp('dp-latch-');
      const tr = h.transcript([typed(h, 0, 'Do the next thing. Go.')]);
      const run = (payload) => disp(h, hub, 'PreToolUse', { session_id: 'dp-alone', ...payload }, { launch: app.repo, env: { HOME: home, REFUSAL_LATCH_DIR: latch } });
      const mainCd = run(call('Bash', { command: 'cd /x && ls' }, tr));
      const first = run(call('Bash', { command: 'cd /x && ls' }, tr, { agent_id: 'ag1' }));
      const second = run(call('Bash', { command: 'cd /x && ls' }, tr, { agent_id: 'ag1' }));
      const next = run(call('Bash', { command: 'ls' }, tr, { agent_id: 'ag1' }));
      const popup = run(call('AskUserQuestion', { questions: [] }, tr, { agent_id: 'ag2' }));
      const afterPopup = run(call('Bash', { command: 'ls' }, tr, { agent_id: 'ag2' }));
      const main = run(call('Bash', { command: 'ls' }, tr));
      return h.assertAll([
        ['the main thread\'s change of directory is refused with the words', held(mainCd, /^CHANGE OF DIRECTORY: /), said(mainCd)],
        ['an agent\'s first is refused and writes no latch, its second is refused and writes it', held(first, /first refusal/) && held(second, /^CHANGE OF DIRECTORY: /) && !/first refusal/.test(second.stderr), said(first) + said(second)],
        ['the agent is then held after a refusal', held(next, /^HELD AFTER A REFUSAL: .*CHANGE OF DIRECTORY/s), said(next)],
        ['an agent\'s popup refusal writes its latch and its next Bash is held', held(popup, /CHOICE POPUP REFUSED/) && held(afterPopup, /^HELD AFTER A REFUSAL: .*CHOICE POPUP REFUSED/s), said(popup) + said(afterPopup)],
        ['the main thread is not held and has no latch', passes(main) && !readdirSync(latch).includes('dp-alone.json'), said(main) + readdirSync(latch).join(',')],
      ]);
    },
  },
  {
    name: 'kept to the page: an agent\'s write passes only for a file its page names, a folder the part names with a slash, or the scratchpad, in both shapes of its record; any other file of the repository is refused with the words and writes its latch, and a git line passes',
    guards: ['kp_refuse', 'kp_folder', 'kp_scratch'],
    run(m, dir, h) {
      const w = world(h);
      plantPage(w);
      const repo = plantRepo(w.launch);
      const tr = h.transcript([typed(h, 0, 'Do the next thing. Go.')]);
      const rows = [];
      for (const shape of ['sent', 'run']) {
        const make = (id) => {
          const rec = plantAgent(h, tr, id, shape, `${w.plan} step 3`);
          const trPayload = shape === 'run' ? rec : tr;
          return (tool, input) => w.run(dir, call(tool, input, trPayload, { agent_id: id }));
        };
        const passing = make(`${shape}-ok`);
        const named = passing('Write', { file_path: join(repo, 'src', 'one.txt'), content: 'x' });
        const folder = passing('Write', { file_path: join(repo, 'lib', 'deep', 'two.txt'), content: 'x' });
        const scratch = passing('Write', { file_path: `${SCRATCH}/n.txt`, content: 'x' });
        const viaBash = passing('Bash', { command: `echo x > ${join(repo, 'src', 'one.txt')}` });
        const viaScratch = passing('Bash', { command: `echo x > ${SCRATCH}/o.txt` });
        const git = passing('Bash', { command: `git -C ${repo} status` });
        const nullDevice = passing('Bash', { command: 'ls > /dev/null' });
        const other = join(repo, 'other.txt');
        const writeId = `${shape}-write`;
        const bad = make(writeId)('Write', { file_path: other, content: 'x' });
        const editId = `${shape}-edit`;
        const badEdit = make(editId)('Edit', { file_path: join(repo, 'src', 'two.txt'), old_string: 'a', new_string: 'b' });
        const bashId = `${shape}-bash`;
        const badBash = make(bashId)('Bash', { command: `echo x > ${other}` });
        const teeId = `${shape}-tee`;
        const badTee = make(teeId)('Bash', { command: `echo x | tee ${other}` });
        const sedId = `${shape}-sed`;
        const badSed = make(sedId)('Bash', { command: `sed -i s/a/b/ ${other}` });
        const wordsOf = (file) => new RegExp(`^WRITE OUTSIDE THE PAGE'S FILES: ${file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} is not a file the page ${w.plan.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} names\\. An agent writes only the files its page names.*Nothing lifts this for the agent: the step ends, and the page is changed at the button\\.`, 's');
        const latched = readdirSync(w.latch);
        const next = make(writeId)('Bash', { command: 'ls' });
        rows.push(
          [`${shape}: its Write of a file the part names passes`, passes(named), said(named)],
          [`${shape}: its Write of a file under a folder the part names with a slash passes`, passes(folder), said(folder)],
          [`${shape}: its Write of a scratchpad file passes`, passes(scratch), said(scratch)],
          [`${shape}: a Bash redirect to a named file and to a scratchpad file passes, and so do /dev/null and a git line`, passes(viaBash) && passes(viaScratch) && passes(git) && passes(nullDevice), said(viaBash) + said(viaScratch) + said(git) + said(nullDevice)],
          [`${shape}: its Write of any other file of the repository is refused with the words, the file's name and the page's`, held(bad, wordsOf(other)), said(bad)],
          [`${shape}: its Edit of a file the part does not name is refused the same way`, held(badEdit, /^WRITE OUTSIDE THE PAGE'S FILES: .*src\/two\.txt/s), said(badEdit)],
          [`${shape}: a Bash redirect, tee and sed -i to such a file are refused the same way`, held(badBash, wordsOf(other)) && held(badTee, /^WRITE OUTSIDE THE PAGE'S FILES: /) && held(badSed, /^WRITE OUTSIDE THE PAGE'S FILES: /), said(badBash) + said(badTee) + said(badSed)],
          [`${shape}: each refusal writes the latch of its agent`, [writeId, editId, bashId, teeId, sedId].every((id) => latched.includes(`dp-session.agent-${id}.json`)), latched.join(',')],
          [`${shape}: the next call of a refused agent is held after a refusal`, held(next, /^HELD AFTER A REFUSAL: .*WRITE OUTSIDE THE PAGE'S FILES/s), said(next)],
        );
      }
      const mainTr = h.transcript([typed(h, 0, 'Do the next thing. Go.')]);
      const mainWrite = w.run(dir, call('Write', { file_path: join(repo, 'other.txt'), content: 'x' }, mainTr));
      rows.push(['the main thread\'s write is judged by the manager hold and not by this one', held(mainWrite, /^MANAGER DOES NO WORK: /) && !/WRITE OUTSIDE/.test(mainWrite.stderr), said(mainWrite)]);
      return h.assertAll(rows);
    },
  },
  {
    name: 'kept to the page: an agent whose record is not found, names no page, or names a page with no part headed Files this page may change writes only in the scratchpad, and the words say which it was; the main thread is not judged',
    guards: ['kp_refuse', 'kp_scratch'],
    run(m, dir, h) {
      const w = world(h);
      plantPage(w, BARE_PAGE);
      const repo = plantRepo(w.launch);
      const tr = h.transcript([typed(h, 0, 'Do the next thing. Go.')]);
      const target = join(repo, 'src', 'one.txt');
      const rows = [];
      const kinds = [
        ['names no page', 'Please do the work.', /the opening of the agent's own record names no page/],
        ['names a page with no part', `${w.plan} step 2`, /holds no part headed Files this page may change, so only a write in the session scratchpad passes/],
        ['has no record', null, /the agent's own record was not found/],
      ];
      for (const shape of ['sent', 'run']) {
        for (const [label, words, why] of kinds) {
          const id = `${shape}-${label.replace(/\W+/g, '-')}`;
          const rec = plantAgent(h, tr, id, shape, words);
          const trPayload = shape === 'run' && words !== null ? rec : tr;
          const act = (tool, input) => w.run(dir, call(tool, input, trPayload, { agent_id: id }));
          const scratch = act('Write', { file_path: `${SCRATCH}/n.txt`, content: 'x' });
          const repoWrite = act('Write', { file_path: target, content: 'x' });
          rows.push(
            [`${shape}, ${label}: a write in the scratchpad passes`, passes(scratch), said(scratch)],
            [`${shape}, ${label}: a write of a file of the repository is refused and the words say which it was`, held(repoWrite, /^WRITE OUTSIDE THE PAGE'S FILES: /) && why.test(repoWrite.stderr), said(repoWrite)],
          );
        }
      }
      const noPart = w.run(dir, call('Bash', { command: `echo x > ${target}` }, tr, { agent_id: 'bare-bash' }));
      rows.push(['a Bash redirect of such an agent is refused too', held(noPart, /^WRITE OUTSIDE THE PAGE'S FILES: /), said(noPart)]);
      return h.assertAll(rows);
    },
  },
  {
    name: 'kept to the page: a held agent sent step 3 writes progress/step-3-report.txt and step-3-2-report.txt and is refused progress/step-4-report.txt; an agent whose record names no step, and one sent a walk, may write either',
    guards: ['kp_report_step'],
    run(m, dir, h) {
      const w = world(h);
      plantPage(w);
      const tr = h.transcript([typed(h, 0, 'Do the next thing. Go.')]);
      const rows = [];
      const latchBy = (id, trPayload) => w.run(dir, { ...bash('git push origin claude/work', w.launch, trPayload), agent_id: id });
      for (const [label, id, words] of [['sent step 3', 'rep-three', `${w.plan} step 3`], ['no step named', 'rep-none', 'Please do the work.'], ['sent a walk', 'rep-walk', `${w.plan} walk`]]) {
        const rec = plantAgent(h, tr, id, label === 'sent a walk' ? 'run' : 'sent', words);
        const trPayload = label === 'sent a walk' ? rec : tr;
        const pushed = latchBy(id, trPayload);
        const act = (tool, input) => w.run(dir, call(tool, input, trPayload, { agent_id: id }));
        const own = act('Write', { file_path: `${SCRATCH}/progress/step-3-report.txt`, content: 'REFUSED' });
        const again = act('Write', { file_path: `${SCRATCH}/progress/step-3-2-report.txt`, content: 'REFUSED' });
        const other = act('Write', { file_path: `${SCRATCH}/progress/step-4-report.txt`, content: 'REFUSED' });
        const otherAgain = act('Edit', { file_path: `${SCRATCH}/progress/step-4-2-report.txt`, old_string: 'a', new_string: 'b' });
        const back = act('SubagentHandback', { message: 'REFUSED' });
        rows.push([`${label}: the agent is latched by the push guard`, pushed.status === 2 && /PUSH GATE/.test(pushed.stderr), said(pushed)]);
        rows.push([`${label}: the report of step 3 and of its second send passes, and so does its own return`, passes(own) && passes(again) && passes(back), said(own) + said(again) + said(back)]);
        if (label === 'sent step 3') rows.push([`${label}: the report of step 4 is held after a refusal`, held(other, /^HELD AFTER A REFUSAL: /) && held(otherAgain, /^HELD AFTER A REFUSAL: /), said(other) + said(otherAgain)]);
        else rows.push([`${label}: the report of step 4 passes too`, passes(other) && passes(otherAgain), said(other) + said(otherAgain)]);
      }
      return h.assertAll(rows);
    },
  },
  {
    name: 'kept to the page: a main-thread Agent or Workflow call that is none of a walk, the run script for an approved page and a step of one is refused with the words, under a sonnet model and under a fable one, and sets no latch; the three pass, and a page changed after its approval does not',
    guards: ['kp_send', 'kp_approved'],
    run(m, dir, h) {
      const PAGE = '# A page\n\nOne step.\n';
      const hub = hubCopy(h, dir);
      mkdirSync(join(hub, 'plans', 'native'), { recursive: true });
      writeFileSync(join(hub, 'plans', 'native', 'run-page.js'), 'planted run script\n');
      const installed = join(hub, 'plans', 'native', 'run-page.js');
      const make = (model, o = {}) => {
        const w = world(h);
        mkdirSync(join(w.home, '.claude', 'plans'), { recursive: true });
        writeFileSync(w.plan, o.now ?? PAGE);
        const tr = h.transcript([typed(h, 0, 'Go.'), modelReply(h, 1, model), ...(o.approval === false ? [] : approvedPageOf(h, 2, 'ap1', w.plan, PAGE)), modelReply(h, 5, model)]);
        const agent = (input, mode = 'auto') => w.run(hub, call('Agent', { description: 'x', ...input }, tr, { permission_mode: mode }));
        const launch = (input) => w.run(hub, call('Workflow', input, tr, { permission_mode: 'auto' }));
        return { w, agent, launch, tr };
      };
      const words = /^NO PAGE BEHIND THIS SEND: .*a walk.*the hub's run script launched for a page that stands as it was approved.*a worker or a checker sent the path of a page that stands as it was approved, the word step and a number\. A read by an agent before a page exists is item P-654 of the list and is not built\. A page approved at the button lifts this\./s;
      const rows = [];
      for (const [label, model] of [['sonnet', 'claude-sonnet-5-5'], ['fable', 'claude-fable-5-2']]) {
        const a = make(model);
        const bare = a.agent({ prompt: 'Look at the code.' });
        const typedRole = a.agent({ subagent_type: 'general-purpose', prompt: `${a.w.plan} step 1` });
        const wordsAfter = a.agent({ subagent_type: 'worker', prompt: `${a.w.plan} step 1 and more` });
        const task = a.w.run(hub, call('Task', { description: 'x', subagent_type: 'worker', prompt: 'Look at the code.' }, a.tr));
        const otherScript = a.launch({ script: 'export const meta = {}', args: { page: a.w.plan } });
        const noPage = a.launch({ scriptPath: installed, args: { steps: [] } });
        const walkAuto = a.agent({ subagent_type: 'checker', prompt: `${a.w.plan} walk` }, 'auto');
        const after = a.w.run(hub, call('Bash', { command: 'ls' }, a.tr));
        const walk = a.agent({ subagent_type: 'checker', prompt: `${a.w.plan} walk` }, 'plan');
        const run = a.launch({ scriptPath: installed, args: { page: a.w.plan, steps: [{ n: 1, role: 'worker' }] } });
        const changed = make(model, { now: PAGE + 'One more line.\n' });
        const changedRun = changed.launch({ scriptPath: installed, args: { page: changed.w.plan, steps: [] } });
        const none = make(model, { approval: false });
        const noneRun = none.launch({ scriptPath: installed, args: { page: none.w.plan, steps: [] } });
        rows.push(
          [`${label}: a send naming no page is refused with the words`, held(bare, words), said(bare)],
          [`${label}: a step sent to another role, a step with words after its number, a Task call and a launch of another script are refused the same way`, [typedRole, wordsAfter, task, otherScript, noPage].every((r) => held(r, /^NO PAGE BEHIND THIS SEND: /)), [typedRole, wordsAfter, task, otherScript, noPage].map(said).join('')],
          [`${label}: the walk outside plan mode is refused, and no latch was set by any refusal`, held(walkAuto, /^NO PAGE BEHIND THIS SEND: /) && passes(after) && readdirSync(a.w.latch).length === 0, said(walkAuto) + said(after) + readdirSync(a.w.latch).join(',')],
          [`${label}: a walk passes in plan mode`, passes(walk), said(walk)],
          [`${label}: the run script launched for a page that stands as it was approved passes`, passes(run), said(run)],
          [`${label}: a page changed after its approval, and a page with no approval, are refused`, held(changedRun, /^NO PAGE BEHIND THIS SEND: /) && held(noneRun, /^NO PAGE BEHIND THIS SEND: /), said(changedRun) + said(noneRun)],
        );
      }
      const lower = make('claude-sonnet-5-5');
      const step = lower.agent({ subagent_type: 'worker', prompt: `${lower.w.plan} step 1` });
      const checkerStep = lower.agent({ subagent_type: 'checker', prompt: `${lower.w.plan} step 4` });
      const changedLower = make('claude-sonnet-5-5', { now: PAGE + 'One more line.\n' });
      const stepChanged = changedLower.agent({ subagent_type: 'worker', prompt: `${changedLower.w.plan} step 1` });
      rows.push(
        ['where a sonnet model serves and no script was launched, a worker and a checker sent the path of an approved page and a step pass', passes(step) && passes(checkerStep), said(step) + said(checkerStep)],
        ['the same send for a page changed after its approval is refused', held(stepChanged, /^NO PAGE BEHIND THIS SEND: /), said(stepChanged)],
      );
      const agentSend = lower.w.run(hub, call('Agent', { description: 'x', prompt: 'Look.' }, lower.tr, { agent_id: 'ag1' }));
      rows.push(['an agent\'s own call of Agent is not judged by this hold', !/NO PAGE BEHIND/.test(agentSend.stderr), said(agentSend)]);
      return h.assertAll(rows);
    },
  },
  {
    name: 'kept to the page: in a launch folder that is an app\'s repository alone, with the dispatcher run from a planted copy of the hub, an agent\'s write outside its page\'s files is refused with the page\'s paths taken from that repository\'s root, and a send with no page behind it is refused',
    guards: ['kp_refuse', 'kp_send'],
    run(m, dir, h) {
      const parent = h.tmp('dp-parent-');
      const app = planted(h, {}, 'app', parent);
      const hub = hubCopy(h, dir);
      const home = h.tmp('dp-home-');
      const latch = h.tmp('dp-latch-');
      const page = join(home, '.claude', 'plans', 'p.md');
      mkdirSync(dirname(page), { recursive: true });
      writeFileSync(page, FILES_PAGE);
      const tr = h.transcript([typed(h, 0, 'Do the next thing. Go.')]);
      const scratch = '/tmp/claude-0/dp-proj/dp-alone/scratchpad';
      const run = (payload) => disp(h, hub, 'PreToolUse', { session_id: 'dp-alone', ...payload }, { launch: app.repo, env: { HOME: home, REFUSAL_LATCH_DIR: latch } });
      const rows = [];
      for (const shape of ['sent', 'run']) {
        const rec = plantAgent(h, tr, `app-${shape}`, shape, `${page} step 2`);
        const trPayload = shape === 'run' ? rec : tr;
        const act = (id, tool, input) => run(call(tool, input, trPayload, { agent_id: id }));
        const named = act(`app-${shape}`, 'Write', { file_path: join(app.repo, 'src', 'one.txt'), content: 'x' });
        const folder = act(`app-${shape}`, 'Write', { file_path: join(app.repo, 'lib', 'x.txt'), content: 'x' });
        const own = act(`app-${shape}`, 'Write', { file_path: `${scratch}/n.txt`, content: 'x' });
        const bad = act(`app-${shape}`, 'Write', { file_path: join(app.repo, 'other.txt'), content: 'x' });
        rows.push(
          [`${shape}: the page's paths are taken from the app's root, so a named file, a file under a named folder and the scratchpad pass`, passes(named) && passes(folder) && passes(own), said(named) + said(folder) + said(own)],
          [`${shape}: any other file of the app is refused with the words`, held(bad, /^WRITE OUTSIDE THE PAGE'S FILES: .*other\.txt is not a file the page .*p\.md names/s), said(bad)],
        );
      }
      const send = run(call('Agent', { description: 'x', prompt: 'Look at the code.' }, tr));
      rows.push(['a send with no page behind it is refused the same way', held(send, /^NO PAGE BEHIND THIS SEND: /), said(send)]);
      return h.assertAll(rows);
    },
  },
  {
    name: 'readers only: the main thread\'s Bash line passes only where every command in it reads, a time zone before date passes, a command that is no reader is refused with its name and the words and sets no latch, and plan mode judges the same',
    guards: ['ro_refuse', 'ro_date'],
    run(m, dir, h) {
      const w = world(h);
      const hub = hubCopy(h, dir, [], { 'program.mjs': '// planted\n', 'session-guards.test.mjs': '// planted\n' });
      const tr = h.transcript([typed(h, 0, 'Do the next thing. Go.')]);
      const bashOf = (command, extra = {}) => w.run(hub, call('Bash', { command }, tr, extra));
      const passing = [
        'TZ=America/Los_Angeles date', 'git -C /x log -1', 'grep -n word /x/file', 'sed -n \'1,5p\' /x/file',
        `node ${hub}/program.mjs stands --check`, `node ${hub}/program.mjs stands`,
        `node ${hub}/session-guards.test.mjs --plants --dry`, `node ${hub}/session-guards.test.mjs --plants --dry --files=hook-dispatch.mjs`,
        'gh api repos/a/b/commits/main', 'gh api -X GET search/code -f q=word', 'ls /x | wc -l', 'grep \'->\' /x/file', 'ls 2>&1', 'echo done > /dev/null',
      ];
      const refusing = [
        ['python3 -c 1', 'python3'], ['node -e 1', 'node'], ['cp /x/a /x/b', 'cp'], ['mkdir /x/d', 'mkdir'], ['npm test', 'npm'],
        [`node ${hub}/session-guards.test.mjs`, 'session-guards.test.mjs'], [`node ${hub}/program.mjs stands --write`, 'program.mjs'],
        ['gh api -X POST repos/a/b/issues', 'POST'], ['gh api repos/a/b/issues -f title=x', 'gh api'], ['gh pr list', 'gh pr'],
        [`sed -i s/a/b/ ${SCRATCH}/file`, 'sed'], ['find /x -fprint /x/out', 'find'], ['sort -o /x/a /x/b', 'sort'],
        [`ls > ${SCRATCH}/out`, 'redirect'], ['cat /x/a | python3 -c 1', 'python3'], ['ls && npm test', 'npm'], ['cat $(rm /x/a)', 'rm'],
        ['xargs cat', 'xargs'], [`tee ${SCRATCH}/a`, 'tee'],
      ];
      const ok = passing.map((l) => [l, bashOf(l)]);
      const bad = refusing.map(([l, name]) => [l, name, bashOf(l)]);
      const inPlan = [bashOf('python3 -c 1', { permission_mode: 'plan' }), bashOf('TZ=America/Los_Angeles date', { permission_mode: 'plan' }), bashOf('git -C /x log -1', { permission_mode: 'plan' })];
      const after = bashOf('ls');
      return h.assertAll([
        ...ok.map(([l, r]) => [`the line ${l} passes`, passes(r), said(r)]),
        ...bad.map(([l, name, r]) => [`the line ${l} is refused with the words and its name`, held(r, /^NOT A READER: /) && r.stderr.includes(name) && /a worker does the rest/.test(r.stderr) && /Read, Grep or Glob/.test(r.stderr), said(r)]),
        ['plan mode judges the same: a non-reader is refused and the two readers pass', held(inPlan[0], /^NOT A READER: /) && passes(inPlan[1]) && passes(inPlan[2]), inPlan.map(said).join(' ')],
        ['no latch file was written and the next Bash passes', readdirSync(w.latch).length === 0 && passes(after), said(after) + readdirSync(w.latch).join(',')],
      ]);
    },
  },
  {
    name: 'readers only: an agent\'s Bash line is not judged by the readers hold',
    guards: ['ro_agent'],
    run(m, dir, h) {
      const w = world(h);
      const tr = h.transcript([typed(h, 0, 'Do the next thing. Go.')]);
      const agent = w.run(dir, call('Bash', { command: 'python3 -c 1' }, tr, { agent_id: 'ag1' }));
      const main = w.run(dir, call('Bash', { command: 'python3 -c 1' }, tr));
      return h.assertAll([
        ['an agent\'s python3 line passes', passes(agent), said(agent)],
        ['the main thread\'s same line is refused', held(main, /^NOT A READER: /), said(main)],
        ['the agent has no latch', readdirSync(w.latch).length === 0, readdirSync(w.latch).join(',')],
      ]);
    },
  },
  {
    name: 'readers only: in a launch folder that is an app\'s repository alone, with the dispatcher run from a planted copy of the hub, the main thread\'s npm test is refused the same way and its git read passes',
    guards: ['ro_refuse'],
    run(m, dir, h) {
      const parent = h.tmp('dp-parent-');
      const app = planted(h, {}, 'app', parent);
      const hub = hubCopy(h, dir);
      const home = h.tmp('dp-home-');
      const latch = h.tmp('dp-latch-');
      const tr = h.transcript([typed(h, 0, 'Do the next thing. Go.')]);
      const run = (payload) => disp(h, hub, 'PreToolUse', { session_id: 'dp-alone', ...payload }, { launch: app.repo, env: { HOME: home, REFUSAL_LATCH_DIR: latch } });
      const npm = run(call('Bash', { command: 'npm test' }, tr));
      const read = run(call('Bash', { command: 'git -C /x log -1' }, tr));
      return h.assertAll([
        ['npm test is refused with the words and its name', held(npm, /^NOT A READER: .*npm/s), said(npm)],
        ['git -C /x log -1 passes', passes(read), said(read)],
        ['no latch file was written', readdirSync(latch).length === 0, readdirSync(latch).join(',')],
      ]);
    },
  },
  {
    name: 'nobody watching: a start of source startup or resume whose record holds one launch with no notice prints one line that opens RUN WITH NO END, with the launch\'s id, its words and its California time, after the lines the start prints today; with the notice in the record, at a compaction, at an agent\'s start and with no launch it prints none',
    guards: ['nw_run_line'],
    run(m, dir, h) {
      const tmpRoot = h.tmp('dp-tmp-');
      const env = { env: { TMPDIR: tmpRoot, TIER_RECORD_DIR: h.tmp('dp-tier-') } };
      const notice = (s, id) => ({ type: 'user', timestamp: h.ts(s), message: { role: 'user', content: `<task-notification>\n<task-id>${id}</task-id>\n<status>completed</status>\n</task-notification>` } });
      const launch = [typed(h, 0, 'Go.'), h.tool(1, 'tu-run', 'Agent', { prompt: 'x', description: 'Run the planted steps of the page' }), h.result(2, 'tu-run', 'Async agent launched in background. Task ID: run-one. You will be notified.')];
      const start = (source, entries, extra = {}) => disp(h, dir, 'SessionStart', { source, transcript_path: h.transcript(entries), session_id: 'dp-session', ...extra }, env);
      const lineOf = (r) => r.stdout.split('\n').filter((l) => l.startsWith('RUN WITH NO END: '));
      const resume = start('resume', launch);
      const startup = start('startup', launch);
      const back = start('resume', [...launch, notice(3, 'run-one')]);
      const compact = start('compact', launch);
      const agent = start('startup', launch, { agent_id: 'a1' });
      const none = start('resume', [typed(h, 0, 'Go.')]);
      const rows = resume.stdout.split('\n').filter(Boolean);
      return h.assertAll([
        ['a resume with one launch and no notice prints one line that opens RUN WITH NO END', resume.status === 0 && lineOf(resume).length === 1, said(resume)],
        ['the line holds the launch\'s id, the first words of what the call said, and the time of the launch in California time', /run-one/.test(lineOf(resume)[0] ?? '') && /Run the planted steps of the page/.test(lineOf(resume)[0] ?? '') && /Oct 1, 05:00 California time/.test(lineOf(resume)[0] ?? ''), lineOf(resume)[0] ?? said(resume)],
        ['the line says that a start of this kind follows a restart, that the run\'s reports are read and that the run is launched again from the step after the last that ended', /follows a restart of the session's process, which ends every process it launched/.test(lineOf(resume)[0] ?? '') && /reports are read/.test(lineOf(resume)[0] ?? '') && /launched again from the step after the last that ended/.test(lineOf(resume)[0] ?? ''), lineOf(resume)[0] ?? ''],
        ['it comes after the page line, the lines the start prints today, and is the last line', rows[0] === pageLine(dir) && rows[rows.length - 1].startsWith('RUN WITH NO END: '), resume.stdout],
        ['a startup prints it too', lineOf(startup).length === 1, said(startup)],
        ['with the notice in the record nothing is printed', back.status === 0 && lineOf(back).length === 0, said(back)],
        ['a start whose source is a compaction prints none', compact.status === 0 && lineOf(compact).length === 0, said(compact)],
        ['an agent\'s start prints none', agent.status === 0 && lineOf(agent).length === 0, said(agent)],
        ['a record with no launch prints none', none.status === 0 && lineOf(none).length === 0, said(none)],
      ]);
    },
  },
  {
    name: 'nobody watching: a launch that a later start of source startup or resume ended is counted no more and is named at no later resume, a start whose source is a compaction ends none, and a start before the launch ends nothing',
    guards: ['nw_start_ends'],
    async run(m, dir, h) {
      const mod = await import(`${pathToFileURL(join(dir, 'hook-dispatch.mjs')).href}?v=${Math.random()}`);
      const startEntry = (s, source) => ({ type: 'attachment', timestamp: h.ts(s), attachment: { type: 'hook_success', hookEvent: 'SessionStart', hookName: `SessionStart:${source}` } });
      const launch = [typed(h, 0, 'Go.'), h.tool(1, 'tu-run', 'Agent', { prompt: 'x', description: 'Run the planted steps of the page' }), h.result(2, 'tu-run', 'Async agent launched in background. Task ID: run-one. You will be notified.')];
      const env = { env: { TMPDIR: h.tmp('dp-tmp-'), TIER_RECORD_DIR: h.tmp('dp-tier-') } };
      const resumeAt = (entries) => disp(h, dir, 'SessionStart', { source: 'resume', transcript_path: h.transcript(entries), session_id: 'dp-session' }, env);
      const ended = resumeAt([...launch, startEntry(5, 'resume')]);
      const compacted = resumeAt([...launch, startEntry(5, 'compact')]);
      return h.assertAll([
        ['with no start after it the launch is counted', mod.runsOut(launch) === 1, String(mod.runsOut(launch))],
        ['a start whose hook name is SessionStart:resume after the launch ends it', mod.runsOut([...launch, startEntry(5, 'resume')]) === 0, String(mod.runsOut([...launch, startEntry(5, 'resume')]))],
        ['a start whose hook name is SessionStart:startup after the launch ends it', mod.runsOut([...launch, startEntry(5, 'startup')]) === 0, String(mod.runsOut([...launch, startEntry(5, 'startup')]))],
        ['a start whose source is a compaction ends none: the launch is counted', mod.runsOut([...launch, startEntry(5, 'compact')]) === 1, String(mod.runsOut([...launch, startEntry(5, 'compact')]))],
        ['a start before the launch ends nothing', mod.runsOut([startEntry(-1, 'resume'), ...launch]) === 1, String(mod.runsOut([startEntry(-1, 'resume'), ...launch]))],
        ['the print of a later resume names the launch no more once a start has ended it', ended.status === 0 && !/RUN WITH NO END/.test(ended.stdout), said(ended)],
        ['the print of a resume names it where only a compaction followed it', /^RUN WITH NO END: run-one /m.test(compacted.stdout), said(compacted)],
      ]);
    },
  },
  {
    name: 'nobody watching: a stop the queue passed over holds a main-thread Bash and an agent\'s Edit with the words that the queue passed it over and the message word for word, a later typed message with no go-word lifts nothing, one that ends with a go-word or an approval at the button lifts it, a message that is no stop holds nothing by itself, and no latch is written',
    guards: ['nw_passed_stop'],
    run(m, dir, h) {
      const w = world(h);
      const stop = 'Stop. The build is wrong.';
      const base = [typed(h, 0, 'Go.'), enqueue(h, 5, stop), enqueue(h, 6, 'One more thing about the plan.'), dequeue(h, 7), typed(h, 8, 'One more thing about the plan.')];
      const trHeld = h.transcript(base);
      const bashR = w.run(dir, call('Bash', { command: 'ls' }, trHeld));
      const agentEdit = w.run(dir, call('Edit', { file_path: '/x/y.txt', old_string: 'a', new_string: 'b' }, trHeld, { agent_id: 'ag1' }));
      const read = w.run(dir, call('Read', { file_path: '/x/y.txt' }, trHeld));
      const stopTask = w.run(dir, call('TaskStop', { task_id: 'bk7x3q9zd' }, trHeld));
      const handBack = w.run(dir, call('SubagentHandback', { message: 'REFUSED' }, trHeld, { agent_id: 'ag2' }));
      const exitPlan = w.run(dir, call('ExitPlanMode', {}, trHeld));
      const noGo = w.run(dir, call('Bash', { command: 'ls' }, h.transcript([...base, typed(h, 9, 'And one more point about the page.')])));
      const goLater = w.run(dir, call('Bash', { command: 'ls' }, h.transcript([...base, typed(h, 9, 'Fine, carry on. Go.')])));
      const approved = w.run(dir, call('Bash', { command: 'ls' }, h.transcript([...base, ...approval(h, 9, 'ap-1')])));
      const plain = h.transcript([typed(h, 0, 'Go.'), enqueue(h, 5, 'Change the plan first.'), enqueue(h, 6, 'Also the third step.'), dequeue(h, 7), typed(h, 8, 'Also the third step.')]);
      const plainBash = w.run(dir, call('Bash', { command: 'ls' }, plain));
      const plainSend = w.run(dir, call('Agent', { prompt: 'x' }, plain));
      return h.assertAll([
        ['a main-thread Bash is refused, opening STOP PASSED OVER, with what passes and what lifts it', held(bashR, /^STOP PASSED OVER: .*the queue passed it over.*Only reads pass, TaskStop.*go, ok, continue, approved, yes.*approval of a plan at the button/s), said(bashR)],
        ['the refusal prints the message word for word with its California time', bashR.stderr.includes(`--- message 1 of 1 ---\n${stop}\n--- end ---`) && /typed at Oct 1, 05:00 California time/.test(bashR.stderr), said(bashR)],
        ['the refusal carries its Why sentence', /Why: without the hold the work goes on over a message and the message is never answered/.test(bashR.stderr), said(bashR)],
        ['an agent\'s Edit is refused by it too', held(agentEdit, /^STOP PASSED OVER: /), said(agentEdit)],
        ['a Read, the main thread\'s TaskStop and an agent\'s own return pass, and ExitPlanMode is refused', passes(read) && passes(stopTask) && passes(handBack) && held(exitPlan, /^STOP PASSED OVER: /), said(read) + said(stopTask) + said(handBack) + said(exitPlan)],
        ['a later typed message with no go-word lifts nothing: the Bash is still refused', held(noGo, /^STOP PASSED OVER: /), said(noGo)],
        ['a later typed message that ends with a go-word lifts it', passes(goLater), said(goLater)],
        ['an approval of a plan at the button after it lifts it', passes(approved), said(approved)],
        ['a passed-over message that is no stop holds no Bash, and the later message is read in its place: the Agent send is held by that one', passes(plainBash) && held(plainSend, /^NEW STARTS HELD: /) && !/PASSED OVER/.test(plainSend.stderr), said(plainBash) + said(plainSend)],
        ['no latch was written for the main thread', readdirSync(w.latch).filter((f) => !/\.agent-/.test(f)).length === 0, readdirSync(w.latch).join(',')],
      ]);
    },
  },
  {
    name: 'nobody watching: the next prompt prints a message the queue passed over once, whole, under a line that opens A MESSAGE THE QUEUE PASSED OVER with its California time, the prompt after it prints it no more, and the file of the typed messages holds it once',
    guards: ['nw_passed_once', 'nw_passed_filed'],
    run(m, dir, h) {
      const tmpRoot = h.tmp('dp-tmp-');
      const seen = h.tmp('dp-passed-');
      const tierRec = h.tmp('dp-tier-');
      const said1 = 'Wait, the second step is wrong.\nAnswer that first.';
      const { record, file } = recallSession(h, tmpRoot, () => [typed(h, 0, 'Go.'), enqueue(h, 5, said1), enqueue(h, 6, 'Fine, ok'), dequeue(h, 7), typed(h, 8, 'Fine, ok')], { filed: true, sid: 'rc-session' });
      const prompt = (text) => disp(h, dir, 'UserPromptSubmit', { prompt: text, transcript_path: record, session_id: 'rc-session' }, { env: { TMPDIR: tmpRoot, PASSED_OVER_DIR: seen, TIER_RECORD_DIR: tierRec } });
      const first = prompt('Next question for the session.');
      const afterFirst = readFileSync(file, 'utf8');
      const second = prompt('Another question for the session.');
      const afterSecond = readFileSync(file, 'utf8');
      const agent = disp(h, dir, 'UserPromptSubmit', { prompt: 'Next question for the session.', transcript_path: record, session_id: 'rc-other', agent_id: 'a1' }, { env: { TMPDIR: tmpRoot, PASSED_OVER_DIR: h.tmp('dp-passed-'), TIER_RECORD_DIR: tierRec } });
      const count = (text) => text.split(said1).length - 1;
      return h.assertAll([
        ['the first prompt prints the page line, then the message under a line that opens A MESSAGE THE QUEUE PASSED OVER with its California time, whole', first.status === 0 && first.stdout.startsWith(`${pageLine(dir)}\nA MESSAGE THE QUEUE PASSED OVER: typed at Oct 1, 05:00 California time`) && first.stdout.includes(`\n${said1}\n--- end of the message the queue passed over ---`), said(first)],
        ['the line says that every point of it is answered before anything else', /Every point of it is answered before anything else/.test(first.stdout), said(first)],
        ['it is printed once in that prompt', first.stdout.split('A MESSAGE THE QUEUE PASSED OVER: ').length === 2, said(first)],
        ['the prompt after it prints the page line and nothing else', second.status === 0 && second.stdout === `${pageLine(dir)}\n`, said(second)],
        ['the file of the typed messages holds the message after the first prompt, under a heading with its time', count(afterFirst) === 1 && /## \d+\. Oct 1, 05:00\n\nWait, the second step is wrong\./.test(afterFirst), afterFirst],
        ['it holds it once after the second prompt', count(afterSecond) === 1, afterSecond],
        ['an agent\'s prompt prints none', agent.status === 0 && !/PASSED OVER/.test(agent.stdout), said(agent)],
      ]);
    },
  },
  {
    name: 'nobody watching: where the handling of a call fails outside a hold, a Read, an agent\'s own return, TaskStop and the one line that pulls the installed copy pass, an Edit, an agent\'s Edit and that line with another command joined are refused with one line that opens THE DISPATCHER FAILED, and no latch is written',
    guards: ['nw_refuse'],
    run(m, dir, h) {
      const w = world(h);
      const tr = h.transcript([typed(h, 0, 'Do the next thing. Go.')]);
      const bad = { HOOK_DISPATCH_THROW: 'main' };
      const pull = `git -C ${join(w.home, '.claude', 'hub')} pull --ff-only origin main`;
      const edit = w.run(dir, call('Edit', { file_path: w.repoFile, old_string: 'a', new_string: 'b' }, tr), bad);
      const agentEdit = w.run(dir, call('Edit', { file_path: w.repoFile, old_string: 'a', new_string: 'b' }, tr, { agent_id: 'ag1' }), bad);
      const read = w.run(dir, call('Read', { file_path: '/x/y.txt' }, tr), bad);
      const back = w.run(dir, call('SubagentHandback', { message: 'REFUSED' }, tr, { agent_id: 'ag1' }), bad);
      const stopTask = w.run(dir, call('TaskStop', { task_id: 'bk7x3q9zd' }, tr), bad);
      const pulled = w.run(dir, call('Bash', { command: pull }, tr), bad);
      const joined = w.run(dir, call('Bash', { command: `${pull} && ls` }, tr), bad);
      const other = w.run(dir, call('Bash', { command: 'git -C /x pull --ff-only origin main' }, tr), bad);
      const lines = (r) => r.stderr.split('\n').filter(Boolean);
      return h.assertAll([
        ['an Edit is refused with exit 2 and one line that opens THE DISPATCHER FAILED and holds the error', edit.status === 2 && lines(edit).length === 1 && /^THE DISPATCHER FAILED: planted fault/.test(edit.stderr), said(edit)],
        ['the words say that the hub\'s own code failed, that only reads pass until it is mended, the one line that passes and that a fix or a revert on the hub\'s main is taken in by it', /The hub's own code failed/.test(edit.stderr) && /only reads pass until it is mended/.test(edit.stderr) && edit.stderr.includes(pull) && /A fix or a revert landed on the hub's main is taken in by that one line/.test(edit.stderr), said(edit)],
        ['an agent\'s Edit is refused the same way', held(agentEdit, /^THE DISPATCHER FAILED: /), said(agentEdit)],
        ['a Read passes', read.status === 0, said(read)],
        ['an agent\'s call of SubagentHandback passes', back.status === 0, said(back)],
        ['the main thread\'s TaskStop passes', stopTask.status === 0, said(stopTask)],
        ['the one line that pulls the installed copy passes', pulled.status === 0, said(pulled)],
        ['the same line with another command joined to it is refused', held(joined, /^THE DISPATCHER FAILED: /), said(joined)],
        ['a pull of another folder is refused', held(other, /^THE DISPATCHER FAILED: /), said(other)],
        ['no latch file was written, for the main thread or for an agent', readdirSync(w.latch).length === 0, readdirSync(w.latch).join(',')],
      ]);
    },
  },
  {
    name: 'nobody watching: in a launch folder that is an app\'s repository alone, with the dispatcher run from a planted copy of the hub, the line that names a run with no end is printed at a resume the same way, and with the failure planted an Edit is refused the same way',
    guards: ['nw_run_line', 'nw_refuse'],
    run(m, dir, h) {
      const parent = h.tmp('dp-parent-');
      const app = planted(h, {}, 'app', parent);
      const hub = hubCopy(h, dir);
      const home = h.tmp('dp-home-');
      const latch = h.tmp('dp-latch-');
      const launch = [typed(h, 0, 'Go.'), h.tool(1, 'tu-run', 'Agent', { prompt: 'x', description: 'Run the planted steps of the page' }), h.result(2, 'tu-run', 'Async agent launched in background. Task ID: run-one. You will be notified.')];
      const tr = h.transcript(launch);
      const resume = disp(h, hub, 'SessionStart', { source: 'resume', transcript_path: tr, session_id: 'dp-alone' }, { launch: app.repo, env: { HOME: home, TMPDIR: h.tmp('dp-tmp-'), TIER_RECORD_DIR: h.tmp('dp-tier-') } });
      const edit = disp(h, hub, 'PreToolUse', { session_id: 'dp-alone', ...call('Edit', { file_path: join(app.repo, 'a.txt'), old_string: 'a', new_string: 'b' }, tr) }, { launch: app.repo, env: { HOME: home, REFUSAL_LATCH_DIR: latch, HOOK_DISPATCH_THROW: 'main' } });
      const read = disp(h, hub, 'PreToolUse', { session_id: 'dp-alone', ...call('Read', { file_path: join(app.repo, 'a.txt') }, tr) }, { launch: app.repo, env: { HOME: home, REFUSAL_LATCH_DIR: latch, HOOK_DISPATCH_THROW: 'main' } });
      return h.assertAll([
        ['the resume prints one line that opens RUN WITH NO END and holds the launch\'s id', resume.status === 0 && resume.stdout.split('\n').filter((l) => l.startsWith('RUN WITH NO END: ') && l.includes('run-one')).length === 1, said(resume)],
        ['the Edit is refused with THE DISPATCHER FAILED', held(edit, /^THE DISPATCHER FAILED: /), said(edit)],
        ['a Read passes', read.status === 0, said(read)],
        ['no latch file was written', readdirSync(latch).length === 0, readdirSync(latch).join(',')],
      ]);
    },
  },
  {
    name: 'wake: at the Stop event, through the dispatcher, in a launch folder that is an app\'s repository alone, a reply made while a run is out with no wake is refused with the words, and with a wake set after the launch it passes',
    guards: ['wake_fault'],
    run(m, dir, h) {
      const parent = h.tmp('dp-parent-');
      const app = planted(h, {}, 'app', parent);
      const guard = readFileSync(join(dir, 'stop-guard.mjs'), 'utf8');
      const hub = hubCopy(h, dir, [], { 'stop-guard.mjs': guard });
      const launch = [typed(h, 0, 'Go.'), h.tool(1, 'tu-run', 'Workflow', { description: 'Run the planted steps of the page' }), h.result(2, 'tu-run', 'Workflow launched in background. Task ID: run-one. You will be notified.')];
      const wake = [h.tool(3, 'tu-wake', 'mcp__planted__send_later', {}), h.result(4, 'tu-wake', 'Scheduled.')];
      const reply = { type: 'assistant', timestamp: h.ts(9), message: { role: 'assistant', content: [{ type: 'text', text: 'The run is going.\n\nState: running the planted run.' }] } };
      const bad = disp(h, hub, 'Stop', { transcript_path: h.transcript([...launch, reply]) }, { launch: app.repo });
      const good = disp(h, hub, 'Stop', { transcript_path: h.transcript([...launch, ...wake, reply]) }, { launch: app.repo });
      return h.assertAll([
        ['the reply with a run out and no wake is refused with exit 2 and the words', bad.status === 2 && /its run has no wake\./.test(bad.stderr), said(bad)],
        ['the same reply with a wake set after the launch passes', passes(good), said(good)],
      ]);
    },
  },
  {
    name: 'last catch b: at the Stop event, through the dispatcher, in a launch folder that is an app\'s repository alone, a reply with three bold headers is refused with the words of that fault, and a statement of a push made in a turn that read nothing is refused with the words of the statement fault',
    guards: ['hs_run'],
    run(m, dir, h) {
      const parent = h.tmp('dp-parent-');
      const app = planted(h, {}, 'app', parent);
      const guard = readFileSync(join(dir, 'stop-guard.mjs'), 'utf8');
      const hub = hubCopy(h, dir, [], { 'stop-guard.mjs': guard });
      const tr = (text) => h.transcript([typed(h, 0, 'Go.'), { type: 'assistant', timestamp: h.ts(1), message: { role: 'assistant', content: [{ type: 'text', text }] } }]);
      const headers = disp(h, hub, 'Stop', { transcript_path: tr('**One**\nA first claim about the fence.\n\n**Two**\nA second claim about the guard.\n\n**Three**\nA third claim about the suite.\n\nState: finished') }, { launch: app.repo });
      const pushed = disp(h, hub, 'Stop', { transcript_path: tr('The push is done.\n\nState: finished') }, { launch: app.repo });
      const plain = disp(h, hub, 'Stop', { transcript_path: tr('The fence gained a check.\n\nState: finished') }, { launch: app.repo });
      return h.assertAll([
        ['a reply with three bold headers is refused with exit 2 and the words of the fault', headers.status === 2 && /^- it is sectioned under 3 bold headers\./m.test(headers.stderr), said(headers)],
        ['a statement of a push with no read in the turn is refused with the words of the fault', pushed.status === 2 && /no tool result came back this turn/.test(pushed.stderr), said(pushed)],
        ['a plain reply with a state line passes', passes(plain), said(plain)],
      ]);
    },
  },
  {
    name: 'connectors: a connector\'s tool that does not read is refused with the words for the main thread and for an agent, whatever was typed, and no latch is written for the main thread',
    guards: ['cn_listed', 'cn_write'],
    run(m, dir, h) {
      const w = world(h);
      const tools = ['mcp__Gmail__send_message', 'mcp__Google_Calendar__create_event', 'mcp__Google_Drive__trash_file', 'mcp__Claude_Docs__update'];
      const rows = [];
      for (const [k, text] of ['Go.', 'Send the mail and move the event. Go.'].entries()) {
        const tr = h.transcript([typed(h, 0, text)]);
        tools.forEach((tool, i) => {
          const main = w.run(dir, call(tool, {}, tr));
          const agent = w.run(dir, call(tool, {}, tr, { agent_id: `cn-w-${k}-${i}` }));
          const words = (r) => held(r, /^CONNECTOR WRITE: /) && r.stderr.includes(tool) && /a person\./.test(r.stderr) && /nothing in a session lifts this/.test(r.stderr) && /Why: /.test(r.stderr);
          rows.push([`${tool} under "${text}" is refused for the main thread with the words`, words(main), said(main)],
            [`${tool} under "${text}" is refused for an agent with the words`, words(agent), said(agent)]);
        });
      }
      rows.push(['no latch was written for the main thread', !readdirSync(w.latch).includes('dp-session.json'), readdirSync(w.latch).join(',')]);
      return h.assertAll(rows);
    },
  },
  {
    name: 'connectors: the tools of the session\'s own servers pass this hold for the main thread and for an agent',
    guards: ['cn_own'],
    run(m, dir, h) {
      const w = world(h);
      const tr = h.transcript([typed(h, 0, 'Go.')]);
      const tools = ['mcp__claude-code-remote__send_later', 'mcp__ccd_session__spawn_task'];
      const rows = tools.flatMap((tool, i) => {
        const main = w.run(dir, call(tool, {}, tr));
        const agent = w.run(dir, call(tool, {}, tr, { agent_id: `cn-o-${i}` }));
        return [[`${tool} passes for the main thread`, passes(main), said(main)], [`${tool} passes for an agent`, passes(agent), said(agent)]];
      });
      return h.assertAll(rows);
    },
  },
  {
    name: 'connectors: a read through a connector other than Drive is refused for an agent under every message, and for the main thread unless the newest typed message names what is read',
    guards: ['cn_agent_read', 'cn_named'],
    run(m, dir, h) {
      const w = world(h);
      const under = (text) => h.transcript([typed(h, 0, text)]);
      const mainRead = (tool, text) => w.run(dir, call(tool, {}, under(text)));
      let n = 0;
      const agentRead = (tool, text) => w.run(dir, call(tool, {}, under(text), { agent_id: `cn-r-${n++}` }));
      const readRefusal = (r) => held(r, /^CONNECTOR READ: /) && /what was handed over/.test(r.stderr) && /Why: /.test(r.stderr);
      const goes = mainRead('mcp__Gmail__search_threads', 'Go.');
      const mail = mainRead('mcp__Gmail__search_threads', 'Look in my mail for the invoice. Go.');
      const gmail = mainRead('mcp__Gmail__get_thread', 'Open it in Gmail. Go.');
      const inbox = mainRead('mcp__Gmail__list_labels', 'What is in the inbox? Go.');
      const calOnly = mainRead('mcp__Google_Calendar__list_events', 'Look in my mail. Go.');
      const calendar = mainRead('mcp__Google_Calendar__list_events', 'What is on the calendar tomorrow? Go.');
      const meeting = mainRead('mcp__Google_Calendar__get_event', 'When is the meeting? Go.');
      const docNo = mainRead('mcp__Claude_Docs__read', 'Go.');
      const docYes = mainRead('mcp__Claude_Docs__read', 'Open the docs. Go.');
      const planted = mainRead('mcp__planted_service__list_things', 'Go.');
      const plantedYes = mainRead('mcp__planted_service__list_things', 'List what planted service holds. Go.');
      const partWord = mainRead('mcp__Gmail__search_threads', 'The mailbox is full. Go.');
      const agentGo = agentRead('mcp__Gmail__search_threads', 'Go.');
      const agentMail = agentRead('mcp__Gmail__search_threads', 'Look in my mail for the invoice. Go.');
      const agentCal = agentRead('mcp__Google_Calendar__list_events', 'What is on the calendar tomorrow? Go.');
      return h.assertAll([
        ['a Gmail search under the word Go is refused with the words and what lifts it', readRefusal(goes) && /"mail"/.test(goes.stderr), said(goes)],
        ['a Gmail search passes where the newest typed message holds the word mail', passes(mail), said(mail)],
        ['the word gmail and the word inbox each name a mail connector\'s read', passes(gmail) && passes(inbox), said(gmail) + said(inbox)],
        ['a calendar read under a message that names mail is refused, and under the word calendar or meeting passes', readRefusal(calOnly) && passes(calendar) && passes(meeting), said(calOnly) + said(calendar) + said(meeting)],
        ['a docs read is refused under Go and passes under the word docs', readRefusal(docNo) && passes(docYes), said(docNo) + said(docYes)],
        ['a connector of another name passes only where the server\'s name is typed', readRefusal(planted) && passes(plantedYes), said(planted) + said(plantedYes)],
        ['a word that only holds the word is no naming of it', readRefusal(partWord), said(partWord)],
        ['an agent\'s read is refused under Go, under a message that names mail and under one that names the calendar', [agentGo, agentMail, agentCal].every(readRefusal) && /for an agent/.test(agentMail.stderr), said(agentGo) + said(agentMail) + said(agentCal)],
      ]);
    },
  },
  {
    name: 'connectors: a read through the Drive connector is judged as the Drive guard judged it: no listing of recent files, no search of the whole Drive\'s text, no or, not or !=, a folder only from the index or an earlier call, a title only where the newest typed message names it, a read by id only for a known id',
    guards: ['cn_drive_list', 'cn_drive_full', 'cn_drive_and', 'cn_drive_scope', 'cn_drive_title', 'cn_drive_id', 'cn_drive_seen', 'cn_drive_tools'],
    run(m, dir, h) {
      const w = world(h);
      mkdirSync(join(w.launch, 'tools'), { recursive: true });
      writeFileSync(join(w.launch, 'tools', 'owner-images.json'), JSON.stringify({ folders: [{ id: 'folder-handed-over-planted' }], files: [{ id: 'file-handed-over-planted' }] }));
      const tr = h.transcript([typed(h, 0, 'Open the folder titled Studio Shots. Go.'),
        h.tool(1, 'dr-1', 'mcp__Google_Drive__search_files', { query: 'parentId = \'folder-handed-over-planted\'' }),
        h.result(2, 'dr-1', '{"files":[{"id":"listed-file-planted-one","title":"a"}]}'),
        h.tool(3, 'dr-2', 'Bash', { command: 'echo echoed-file-planted-one' }), h.result(4, 'dr-2', 'echoed-file-planted-one')]);
      const drive = (op, input, extra = {}) => w.run(dir, call(`mcp__Google_Drive__${op}`, input, tr, extra));
      const list = drive('list_recent_files', {});
      const full = drive('search_files', { query: 'fullText contains \'invoice\'' });
      const orClause = drive('search_files', { query: 'parentId = \'folder-handed-over-planted\' or mimeType contains \'image/\'' });
      const notClause = drive('search_files', { query: 'parentId = \'folder-handed-over-planted\' and not mimeType = \'x\'' });
      const scoped = drive('search_files', { query: 'parentId = \'folder-handed-over-planted\' and mimeType contains \'image/\'' });
      const scopedByListing = drive('search_files', { query: 'parentId = \'listed-file-planted-one\'' });
      const unscoped = drive('search_files', { query: 'parentId = \'folder-never-seen-planted\'' });
      const titled = drive('search_files', { query: 'title = \'Studio Shots\'' });
      const otherTitle = drive('search_files', { query: 'title = \'Tax Returns\'' });
      const fragment = drive('search_files', { query: 'title = \'io\'' });
      const readIndexed = drive('get_file_metadata', { fileId: 'file-handed-over-planted' });
      const readListed = drive('read_file_content', { fileId: 'listed-file-planted-one' });
      const readStranger = drive('read_file_content', { fileId: 'file-never-seen-planted' });
      const readEchoed = drive('read_file_content', { fileId: 'echoed-file-planted-one' });
      const agentList = drive('list_recent_files', {}, { agent_id: 'cn-d-1' });
      const agentRead = drive('read_file_content', { fileId: 'listed-file-planted-one' }, { agent_id: 'cn-d-2' });
      return h.assertAll([
        ['a listing of recent files is refused with its words', held(list, /^Listing recent Drive files is a search of the whole Drive/), said(list)],
        ['a fullText search is refused with its words', held(full, /^A fullText Drive search reads the whole Drive/), said(full)],
        ['an or and a not each refuse a scoped search with the words that clauses are joined by and', held(orClause, /^A Drive search may only AND its clauses/) && held(notClause, /^A Drive search may only AND its clauses/), said(orClause) + said(notClause)],
        ['a search scoped to a folder in the index passes, and so does one scoped to a folder an earlier call returned', passes(scoped) && passes(scopedByListing), said(scoped) + said(scopedByListing)],
        ['a search scoped to a folder neither in the index nor returned is refused with the scope words', held(unscoped, /^A Drive search must be scoped to a folder in tools\/owner-images\.json/), said(unscoped)],
        ['a title the newest typed message names passes, another title and a fragment of a word are refused', passes(titled) && held(otherTitle, /^A Drive search must be scoped/) && held(fragment, /^A Drive search must be scoped/), said(titled) + said(otherTitle) + said(fragment)],
        ['a read by an id of the index and by an id an earlier call returned passes', passes(readIndexed) && passes(readListed), said(readIndexed) + said(readListed)],
        ['a read by an id that is in neither, and by one only echoed through Bash, is refused with the words', held(readStranger, /^Drive file file-never-seen-planted is neither in the index of handed-over files nor returned/) && held(readEchoed, /^Drive file echoed-file-planted-one is neither/), said(readStranger) + said(readEchoed)],
        ['an agent\'s listing is refused and its read of a returned id passes, as the main thread\'s do', held(agentList, /^Listing recent Drive files/) && passes(agentRead), said(agentList) + said(agentRead)],
      ]);
    },
  },
  {
    name: 'connectors: in a launch folder that is an app\'s repository alone, with the dispatcher run from a planted copy of the hub, a mail connector\'s send is refused the same way for the main thread and for an agent',
    guards: ['cn_write'],
    run(m, dir, h) {
      const parent = h.tmp('dp-parent-');
      const app = planted(h, {}, 'app', parent);
      const hub = hubCopy(h, dir);
      const home = h.tmp('dp-home-');
      const latch = h.tmp('dp-latch-');
      const tr = h.transcript([typed(h, 0, 'Do the next thing. Go.')]);
      const run = (payload) => disp(h, hub, 'PreToolUse', { session_id: 'dp-alone', ...payload }, { launch: app.repo, env: { HOME: home, REFUSAL_LATCH_DIR: latch } });
      const main = run(call('mcp__Gmail__send_message', {}, tr));
      const agent = run(call('mcp__Gmail__send_message', {}, tr, { agent_id: 'cn-app-1' }));
      const read = run(call('mcp__Gmail__search_threads', {}, tr, { agent_id: 'cn-app-2' }));
      const own = run(call('mcp__ccd_session__spawn_task', {}, tr));
      return h.assertAll([
        ['the main thread\'s send is refused with the words', held(main, /^CONNECTOR WRITE: mcp__Gmail__send_message /), said(main)],
        ['an agent\'s send is refused with the same words', held(agent, /^CONNECTOR WRITE: mcp__Gmail__send_message /), said(agent)],
        ['an agent\'s read is refused with the read words', held(read, /^CONNECTOR READ: /), said(read)],
        ['a tool of the session\'s own servers passes', passes(own), said(own)],
      ]);
    },
  },
  {
    name: 'connector reads: the Drive connector\'s download of a file passes for an id of the index and for a listed id, for the main thread and for an agent, and is refused with the words for an id that was not handed over',
    guards: ['cn_named_drive_pass', 'cn_named_drive_refuse'],
    run(m, dir, h) {
      const w = world(h);
      mkdirSync(join(w.launch, 'tools'), { recursive: true });
      writeFileSync(join(w.launch, 'tools', 'owner-images.json'), JSON.stringify({ folders: [{ id: 'folder-handed-over-planted' }], files: [{ id: 'file-handed-over-planted' }] }));
      const tr = h.transcript([typed(h, 0, 'Go.'),
        h.tool(1, 'dl-1', 'mcp__Google_Drive__search_files', { query: 'parentId = \'folder-handed-over-planted\'' }),
        h.result(2, 'dl-1', '{"files":[{"id":"listed-file-planted-one","title":"a"}]}')]);
      let n = 0;
      const download = (id, extra = {}) => w.run(dir, call('mcp__Google_Drive__download_file_content', { fileId: id }, tr, extra));
      const agentDownload = (id) => download(id, { agent_id: `cn-dl-${n++}` });
      const unknownWords = (r) => held(r, /^Drive file file-never-seen-planted is neither in the index of handed-over files nor returned/) && !/CONNECTOR WRITE/.test(r.stderr);
      const mainIndexed = download('file-handed-over-planted');
      const mainListed = download('listed-file-planted-one');
      const mainStranger = download('file-never-seen-planted');
      const agentIndexed = agentDownload('file-handed-over-planted');
      const agentListed = agentDownload('listed-file-planted-one');
      const agentStranger = agentDownload('file-never-seen-planted');
      return h.assertAll([
        ['the main thread\'s download of an id of the index passes, and so does one of a listed id', passes(mainIndexed) && passes(mainListed), said(mainIndexed) + said(mainListed)],
        ['the main thread\'s download of an id that was not handed over is refused with the words for that id and not with a connector\'s write', unknownWords(mainStranger), said(mainStranger)],
        ['an agent\'s download of an id of the index passes, and so does one of a listed id', passes(agentIndexed) && passes(agentListed), said(agentIndexed) + said(agentListed)],
        ['an agent\'s download of an id that was not handed over is refused with the same words', unknownWords(agentStranger), said(agentStranger)],
      ]);
    },
  },
  {
    name: 'connector reads: the mail connector\'s download of an attachment, the calendar connector\'s suggestion of a time and the documents connector\'s guide, query and export are judged as reads of those connectors',
    guards: ['cn_named_other'],
    run(m, dir, h) {
      const w = world(h);
      const under = (text) => h.transcript([typed(h, 0, text)]);
      let n = 0;
      const mainRead = (tool, text) => w.run(dir, call(tool, {}, under(text)));
      const agentRead = (tool, text) => w.run(dir, call(tool, {}, under(text), { agent_id: `cn-nr-${n++}` }));
      const readRefusal = (r) => held(r, /^CONNECTOR READ: /);
      const rows = [];
      const mail = 'mcp__Gmail__download_gmail_attachment';
      rows.push(['the mail download is refused for the main thread under Go with the read words', readRefusal(mainRead(mail, 'Go.')), said(mainRead(mail, 'Go.'))],
        ['the mail download passes for the main thread under a message that holds the word mail', passes(mainRead(mail, 'Look in my mail for the file. Go.')), said(mainRead(mail, 'Look in my mail for the file. Go.'))],
        ['the mail download is refused for an agent under Go and under the word mail, with the read words', readRefusal(agentRead(mail, 'Go.')) && readRefusal(agentRead(mail, 'Look in my mail for the file. Go.')), said(agentRead(mail, 'Go.'))]);
      const cal = 'mcp__Google_Calendar__suggest_time';
      rows.push(['the calendar suggestion is refused for the main thread under Go with the read words', readRefusal(mainRead(cal, 'Go.')), said(mainRead(cal, 'Go.'))],
        ['the calendar suggestion passes for the main thread under a message that holds the word calendar', passes(mainRead(cal, 'What is free on the calendar tomorrow? Go.')), said(mainRead(cal, 'What is free on the calendar tomorrow? Go.'))]);
      for (const tool of ['mcp__Claude_Docs__guide', 'mcp__Claude_Docs__query', 'mcp__Claude_Docs__export']) {
        const no = mainRead(tool, 'Go.');
        const yes = mainRead(tool, 'Open the docs. Go.');
        rows.push([`${tool} is refused for the main thread under Go with the read words, and passes under a message that holds the word docs`, readRefusal(no) && passes(yes), said(no) + said(yes)]);
      }
      return h.assertAll(rows);
    },
  },
  {
    name: 'connector reads: a request for access, a copy, a draft, a batch and a name on a server that is not its own are refused as a connector\'s write, for the main thread and for an agent, under every message',
    guards: ['cn_named_server'],
    run(m, dir, h) {
      const w = world(h);
      const tools = ['mcp__Google_Drive__request_access', 'mcp__Google_Drive__copy_file', 'mcp__Gmail__create_draft', 'mcp__Claude_Docs__batch',
        'mcp__planted_service__download_file_content', 'mcp__Gmail__suggest_time', 'mcp__Google_Drive__export'];
      const rows = [];
      let n = 0;
      for (const text of ['Go.', 'Look in my mail, the calendar and the docs. Go.']) {
        const tr = h.transcript([typed(h, 0, text)]);
        for (const tool of tools) {
          const main = w.run(dir, call(tool, {}, tr));
          const agent = w.run(dir, call(tool, {}, tr, { agent_id: `cn-ns-${n++}` }));
          rows.push([`${tool} under "${text}" is refused for the main thread as a write`, held(main, /^CONNECTOR WRITE: /) && main.stderr.includes(tool), said(main)],
            [`${tool} under "${text}" is refused for an agent as a write`, held(agent, /^CONNECTOR WRITE: /) && agent.stderr.includes(tool), said(agent)]);
        }
      }
      return h.assertAll(rows);
    },
  },
  {
    name: 'connector reads: in a launch folder that is an app\'s repository alone, with the dispatcher run from a planted copy of the hub and the index planted in that repository, a Drive download passes for an id of the index and is refused for another, for the main thread and for an agent',
    guards: ['cn_named_drive_pass', 'cn_named_drive_refuse'],
    run(m, dir, h) {
      const parent = h.tmp('dp-parent-');
      const app = planted(h, {}, 'app', parent);
      mkdirSync(join(app.repo, 'tools'), { recursive: true });
      writeFileSync(join(app.repo, 'tools', 'owner-images.json'), JSON.stringify({ folders: [], files: [{ id: 'file-handed-over-planted' }] }));
      const hub = hubCopy(h, dir);
      const home = h.tmp('dp-home-');
      const latch = h.tmp('dp-latch-');
      const tr = h.transcript([typed(h, 0, 'Do the next thing. Go.')]);
      const run = (payload) => disp(h, hub, 'PreToolUse', { session_id: 'dp-alone-dl', ...payload }, { launch: app.repo, env: { HOME: home, REFUSAL_LATCH_DIR: latch } });
      const tool = 'mcp__Google_Drive__download_file_content';
      const mainKnown = run(call(tool, { fileId: 'file-handed-over-planted' }, tr));
      const agentKnown = run(call(tool, { fileId: 'file-handed-over-planted' }, tr, { agent_id: 'cn-dl-app-1' }));
      const mainOther = run(call(tool, { fileId: 'file-never-seen-planted' }, tr));
      const agentOther = run(call(tool, { fileId: 'file-never-seen-planted' }, tr, { agent_id: 'cn-dl-app-2' }));
      const words = (r) => held(r, /^Drive file file-never-seen-planted is neither in the index of handed-over files nor returned/) && !/CONNECTOR WRITE/.test(r.stderr);
      return h.assertAll([
        ['the main thread\'s download of an id of the app\'s index passes', passes(mainKnown), said(mainKnown)],
        ['an agent\'s download of an id of the app\'s index passes', passes(agentKnown), said(agentKnown)],
        ['the main thread\'s download of another id is refused with the words for an id that was not handed over', words(mainOther), said(mainOther)],
        ['an agent\'s download of another id is refused with the same words', words(agentOther), said(agentOther)],
      ]);
    },
  },
  {
    name: 'limit told: at a typed message after two refusals by a usage limit the print holds one line that opens LIMIT: with the count, the planted words and the due time in California time, and a reply of the session after the refusals, or a refusal that carries an agent id alone, prints none',
    guards: ['lt_print', 'lt_reply', 'lt_due'],
    run(m, dir, h) {
      const w = world(h);
      const rec = h.tmp('tier-rec-');
      const at = (entries) => w.run(dir, { transcript_path: h.transcript(entries), prompt: 'Go.' }, { TIER_RECORD_DIR: rec }, 'UserPromptSubmit');
      const lineOf = (r) => r.stdout.split('\n').filter((l) => l.startsWith('LIMIT: '));
      const told = at([typed(h, 0, 'Go.'), modelReply(h, 1, 'planted-model'), limitRefusal(h, 2), limitRefusal(h, 3), typed(h, 4, 'Go.')]);
      const answered = at([typed(h, 0, 'Go.'), limitRefusal(h, 1), limitRefusal(h, 2), modelReply(h, 3, 'planted-model'), typed(h, 4, 'Go.')]);
      const agents = at([typed(h, 0, 'Go.'), modelReply(h, 1, 'planted-model'), limitRefusal(h, 2, { agent: true }), typed(h, 3, 'Go.')]);
      const told1 = lineOf(told);
      return h.assertAll([
        ['the print holds exactly one line that opens LIMIT: and it follows the line that opens SERVING:', told.status === 0 && told1.length === 1 && told.stdout.indexOf('SERVING: ') >= 0 && told.stdout.indexOf('SERVING: ') < told.stdout.indexOf('LIMIT: '), said(told)],
        ['the line gives the count 2 and the planted words', /refused 2 requests of this thread/.test(told1[0] ?? '') && /planted limit words/.test(told1[0] ?? ''), told1[0]],
        ['the line gives the time the limit is due back in California time, from the planted reset', /due back: Dec 4, 08:00 California time/.test(told1[0] ?? ''), told1[0]],
        ['the line says nothing ran in that time and that the first line of the reply says a usage limit refused this thread', /Nothing ran on this thread in that time/.test(told1[0] ?? '') && /first line of the reply says a usage limit refused this thread/.test(told1[0] ?? ''), told1[0]],
        ['a reply of a model that is not synthetic after the refusals ends the run of them and the print holds no such line', answered.status === 0 && lineOf(answered).length === 0, said(answered)],
        ['a refusal that carries an agent id is not counted and the print holds no such line', agents.status === 0 && lineOf(agents).length === 0, said(agents)],
      ]);
    },
  },
  {
    name: 'limit told: at a start whose source is resume the line is printed, and at a start whose source is a compaction it is not; a refusal that names no reset prints the line with the words that the entry names no reset',
    guards: ['lt_print', 'lt_reply', 'lt_due'],
    run(m, dir, h) {
      const entries = [typed(h, 0, 'Go.'), modelReply(h, 1, 'planted-model'), limitRefusal(h, 2), limitRefusal(h, 3)];
      const record = h.transcript(entries);
      const noReset = h.transcript([typed(h, 0, 'Go.'), modelReply(h, 1, 'planted-model'), limitRefusal(h, 2, { reset: false })]);
      const tmpRoot = h.tmp('dp-tmp-');
      const tierRec = h.tmp('dp-tier-');
      const env = { env: { TMPDIR: tmpRoot, TIER_RECORD_DIR: tierRec } };
      const start = (source, tr) => disp(h, dir, 'SessionStart', { source, transcript_path: tr, session_id: 'lt-session' }, env);
      const lineOf = (r) => r.stdout.split('\n').filter((l) => l.startsWith('LIMIT: '));
      const resume = start('resume', record);
      const startup = start('startup', record);
      const compact = start('compact', record);
      const bare = start('resume', noReset);
      return h.assertAll([
        ['a resume prints one line that opens LIMIT: with the count 2', resume.status === 0 && lineOf(resume).length === 1 && /refused 2 requests/.test(lineOf(resume)[0]), said(resume)],
        ['a startup prints the same line', startup.status === 0 && lineOf(startup).length === 1, said(startup)],
        ['a compaction\'s start prints no such line', compact.status === 0 && lineOf(compact).length === 0, said(compact)],
        ['a refusal with no reset prints the line with the words that the entry names no reset, and no due time', bare.status === 0 && lineOf(bare).length === 1 && /the entry names no reset/.test(lineOf(bare)[0]) && /refused 1 request of this thread/.test(lineOf(bare)[0]), said(bare)],
      ]);
    },
  },
  {
    name: 'limit told: in a launch folder that is an app\'s repository alone, with the dispatcher run from a planted copy of the hub, the line is printed at a typed message the same way',
    guards: ['lt_print'],
    run(m, dir, h) {
      const app = planted(h, {}, 'app', h.tmp('dp-parent-'));
      const hub = hubCopy(h, dir);
      const tr = h.transcript([typed(h, 0, 'Go.'), modelReply(h, 1, 'planted-model'), limitRefusal(h, 2), limitRefusal(h, 3), typed(h, 4, 'Go.')]);
      const r = disp(h, hub, 'UserPromptSubmit', { session_id: 'dp-alone-limit', transcript_path: tr, prompt: 'Go.' }, { launch: app.repo, env: { TIER_RECORD_DIR: h.tmp('tier-rec-') } });
      const lines = r.stdout.split('\n').filter((l) => l.startsWith('LIMIT: '));
      return h.assertAll([
        ['the print holds one line that opens LIMIT: with the count 2', r.status === 0 && lines.length === 1 && /refused 2 requests/.test(lines[0]), said(r)],
      ]);
    },
  },
  {
    name: 'limit told: a page written, then a refusal\'s own entry written after the page\'s last write, then a typed go-word: the button is refused with the words of the brief and sets no latch, and a final reply of a model that is not synthetic in its place passes',
    guards: ['lt_brief'],
    run(m, dir, h) {
      const refused = pressButton(h, dir, [typed(h, 0, 'Draft the page.'), limitRefusal(h, 5), typed(h, 10, 'Go.')]);
      const briefed = pressButton(h, dir, [typed(h, 0, 'Draft the page.'), briefReply(h, 5), typed(h, 10, 'Go.')]);
      return h.assertAll([
        ['with a refusal\'s own entry as the only text after the page\'s last write the button exits 2 with the words of the brief', held(refused.r, BRIEF), said(refused.r)],
        ['no latch was written by that refusal', readdirSync(refused.w.latch).length === 0, readdirSync(refused.w.latch).join(',')],
        ['with a final reply of a model that is not synthetic in its place the button passes the hold', passes(briefed.r), said(briefed.r)],
      ]);
    },
  },
  {
    name: 'limit said: at the Stop event, through the dispatcher, in a launch folder that is an app\'s repository alone, a first reply after two refusals by a usage limit whose first line does not say so is refused with the words of that fault, and with the line it passes',
    guards: ['ls_fault'],
    run(m, dir, h) {
      const parent = h.tmp('dp-parent-');
      const app = planted(h, {}, 'app', parent);
      const guard = readFileSync(join(dir, 'stop-guard.mjs'), 'utf8');
      const hub = hubCopy(h, dir, [], { 'stop-guard.mjs': guard });
      const tr = (text) => h.transcript([typed(h, 0, 'Go.'), modelReply(h, 1, 'planted-model'), limitRefusal(h, 2), limitRefusal(h, 3), typed(h, 4, 'Go.'), { type: 'assistant', timestamp: h.ts(5), message: { role: 'assistant', content: [{ type: 'text', text }] } }]);
      const bad = disp(h, hub, 'Stop', { transcript_path: tr('The fence gained a check.\n\nState: finished') }, { launch: app.repo });
      const good = disp(h, hub, 'Stop', { transcript_path: tr('A usage limit refused this thread from 10:00 California time. The fence gained a check.\n\nState: finished') }, { launch: app.repo });
      return h.assertAll([
        ['the reply with no line is refused with exit 2 and the words of the fault', bad.status === 2 && /^- its first line does not say that a usage limit refused this thread and when\. The record shows 2 refusals/m.test(bad.stderr), said(bad)],
        ['the same reply with the line in its first line passes', passes(good), said(good)],
      ]);
    },
  },
];

export const plants = {
  dp_pass_through: ["    return repoHooks(event, raw, p, new Set(), (why) => latchAfter(p, why));\n  }\n", "    process.stdout.write('printed');\n    return repoHooks(event, raw, p, new Set(), (why) => latchAfter(p, why));\n  }\n", 'hook-dispatch.mjs'],
  dp_popup: ["    if (tool === 'AskUserQuestion') {", '    if (false) {', 'hook-dispatch.mjs'],
  dp_push_refusal: ["    if (o.deny) { process.stderr.write(o.reason + '\\n'); latchAfter(p, o.reason); return 2; }\n    if (o.status !== 0", "    if (false) { process.stderr.write(o.reason + '\\n'); return 2; }\n    if (o.status !== 0", 'hook-dispatch.mjs'],
  dp_unclean: ['    if (o.status !== 0 && !READS.has(tool)) {', '    if (false) {', 'hook-dispatch.mjs'],
  dp_page_prompt: ["  if (event === 'UserPromptSubmit') {\n    process.stdout.write(`${PAGE_LINE}\\n`);", "  if (event === 'UserPromptSubmit') {\n    void 0;", 'hook-dispatch.mjs'],
  dp_page_start: ["    process.stdout.write(`${PAGE_LINE}\\n`);\n    // A start that names the session's model", "    void 0;\n    // A start that names the session's model", 'hook-dispatch.mjs'],
  dp_start_main_only: ["  if (event === 'SessionStart' && !p.agent_id) {\n    const root", "  if (event === 'SessionStart') {\n    const root", 'hook-dispatch.mjs'],
  dp_bring_merge: ["    const merged = git(dir, ['merge', '--ff-only', 'origin/main']);", "    const merged = git(dir, ['status']);", 'hook-dispatch.mjs'],
  dp_bring_source: ["  if (p?.agent_id || !(p?.source === 'startup' || p?.source === 'resume')) return [];", '  if (p?.agent_id) return [];', 'hook-dispatch.mjs'],
  dp_bring_limit: ["timeout: seconds * 1000, env: { ...process.env, GIT_TERMINAL_PROMPT", "timeout: 20000, env: { ...process.env, GIT_TERMINAL_PROMPT", 'hook-dispatch.mjs'],
  dp_bring_default: ['  const seconds = opts.seconds ?? 20;', '  const seconds = opts.seconds ?? 99;', 'hook-dispatch.mjs'],
  dp_repo_print: ["        if (o.out.trim() && (event === 'SessionStart' || event === 'UserPromptSubmit')) printed.push(o.out.trim());", '        if (false) printed.push(o.out.trim());', 'hook-dispatch.mjs'],
  dp_repo_refuse: ["        if (o.deny) { process.stderr.write(o.reason + '\\n'); if (onRefuse) onRefuse(o.reason); return 2; }\n        if (o.out.trim()", "        void 0;\n        if (o.out.trim()", 'hook-dispatch.mjs'],
  dp_exit2: ['  if (r.status === 2 || jsonDeny) {', '  if (jsonDeny) {', 'hook-dispatch.mjs'],
  dp_json_deny: ["  const jsonDeny = j?.hookSpecificOutput?.permissionDecision === 'deny' || j?.decision === 'block';", '  const jsonDeny = false;', 'hook-dispatch.mjs'],
  dp_shim_swap: ["          command = `node \"${join(HUB, shim.replace(/\\.sh$/, '.mjs'))}\"`;", '          void 0;', 'hook-dispatch.mjs'],
  dp_shim_once: ['          if (ran.has(shim)) continue;', '          void 0;', 'hook-dispatch.mjs'],
  ident_skip_loop: ['        if (IDENT_SHIMS.has(shim) && idInLaunchResult(p)) continue;', '        void 0;', 'hook-dispatch.mjs'],
  dp_unknown: ['  if (!EVENTS.includes(event)) return 0;', '  if (false) return 0;', 'hook-dispatch.mjs'],
  ro_refuse: ['  if (!READER_COMMANDS.has(w)) return `"${w}", which is not a known', '  if (false) return `"${w}", which is not a known', 'hook-dispatch.mjs'],
  ro_date: ["&& ws[1] === 'date') ws = ws.slice(1);", "&& ws[1] === 'date') void 0;", 'hook-dispatch.mjs'],
  ro_agent: ["  if (p.agent_id || String(p.tool_name ?? '') !== 'Bash') return null;\n  const { shell: line } = shell.heredocs(String(p.tool_input?.command ?? ''));\n  let segs;", "  if (String(p.tool_name ?? '') !== 'Bash') return null;\n  const { shell: line } = shell.heredocs(String(p.tool_input?.command ?? ''));\n  let segs;", 'hook-dispatch.mjs'],
  dp_install_events: ['  for (const ev of EVENTS) {\n    const kept', '  for (const ev of EVENTS.slice(1)) {\n    const kept', 'hook-dispatch.mjs'],
  dp_install_dedupe: ["(s.hooks[ev] ?? []).filter((g) => !JSON.stringify(g).includes('hook-dispatch.mjs'))", '(s.hooks[ev] ?? [])', 'hook-dispatch.mjs'],
  pgs_popup: ["if (String(p?.tool_name ?? '') === 'AskUserQuestion') {", 'if (false) {', 'plan-guard.mjs'],
  pgs_plan_passes: ['  process.exit(2);\n}\nprocess.exit(0);\n', "  process.exit(2);\n}\nif (p?.permission_mode === 'plan') process.exit(2);\nprocess.exit(0);\n", 'plan-guard.mjs'],
  pgs_check_line: ["console.log('The plan check is retired:", "console.log('The plan check is ready:", 'plan-guard.mjs'],
  sb_heading: ["out.push(`=== session brief · ${name} ===`);", "out.push('=== brief ===');", 'session-brief.mjs'],
  sb_branch: ["out.push(`BRANCH: on '${branch}'.`);", "out.push('');", 'session-brief.mjs'],
  sb_work: ["  if (branch === work) out.push(", '  if (false) out.push(', 'session-brief.mjs'],
  sb_page: ['out.push(`HOW WORK GOES HERE:', 'out.push(`HOW WORK GOES ELSEWHERE:', 'session-brief.mjs'],
  psc_line: ["console.log('The plan-scope check was retired on 12 November 2026; this passes.');", "console.log('The plan-scope check passes.');", 'plan-scope-check.mjs'],
  psc_exit: ["this passes.');\nprocess.exit(0);", "this passes.');\nprocess.exit(1);", 'plan-scope-check.mjs'],
  dp_more_print: ['if (more) process.stdout.write(`${more}\\n`);', 'if (false) process.stdout.write(`${more}\\n`);', 'hook-dispatch.mjs'],
  dp_more_two: ["  if (names.length < 2) return '';", "  if (names.length < 1) return '';", 'hook-dispatch.mjs'],
  dp_more_launch_repo: ["  if (existsSync(join(at, '.git'))) return '';\n  const names", "  const names", 'hook-dispatch.mjs'],
  dp_more_source: ["  if (p?.agent_id || !(p?.source === 'startup' || p?.source === 'resume')) return '';", '  if (p?.agent_id) return \'\';', 'hook-dispatch.mjs'],
  hy_stop: ["  + WHY_WORD\n  + 'Say in plain text what was running", "  + 'Say in plain text what was running", 'hook-dispatch.mjs'],
  hy_new: ["  + WHY_WORD\n  + 'Answer the message", "  + 'Answer the message", 'hook-dispatch.mjs'],
  hy_latch: ["    + WHY_LATCH\n    + 'Say in plain text", "    + 'Say in plain text", 'hook-dispatch.mjs'],
  hy_manager: ['  + WHY_MANAGER.trimEnd();', "  + '';", 'hook-dispatch.mjs'],
  hw_stop_hold: ['    return h.waiting.length ? WAITING_TEXT(true, h.waiting) : STOP_TEXT;\n', '    return null;\n', 'hook-dispatch.mjs'],
  hw_stop_agents: ["    if (!p.agent_id && tool === 'TaskStop') return null;", "    if (tool === 'TaskStop') return null;", 'hook-dispatch.mjs'],
  hw_progress_pass: ["    if (p.agent_id && (tool === 'Write' || tool === 'Edit') && isProgressFile(absPath(p, p.tool_input?.file_path ?? ''), p.session_id)) return null;\n", '', 'hook-dispatch.mjs'],
  hw_progress_dir: ["return basename(d) === 'progress' && inScratchpad(a, sid)", 'return inScratchpad(a, sid)', 'hook-dispatch.mjs'],
  hw_progress_agent: ["    if (p.agent_id && (tool === 'Write' || tool === 'Edit') && isProgress", "    if ((tool === 'Write' || tool === 'Edit') && isProgress", 'hook-dispatch.mjs'],
  hw_progress_direct: ["inScratchpad(d, sid) && !inScratchpad(dirname(d), sid);", "inScratchpad(d, sid);", 'hook-dispatch.mjs'],
  hw_reads: ['  if (READS.has(tool) && !planEntry && !planExit) return null;\n  const h = ownerHolds(p);', '  const h = ownerHolds(p);', 'hook-dispatch.mjs'],
  hw_word_whole: ["w.every((x) => x === 'stop')", "w.every((x) => x.includes('stop'))", 'hook-dispatch.mjs'],
  sw_split: ['.split(/[.!?\\n\\r]+/).some(', '.split(/\\n+/).some(', 'hook-dispatch.mjs'],
  sw_line: ['[.!?\\n\\r]+/).some(', '[.!?]+/).some(', 'hook-dispatch.mjs'],
  sw_nonempty: ["return w.length > 0 && w.every(", 'return w.every(', 'hook-dispatch.mjs'],
  sw_every: ["w.length > 0 && w.every((x) => x === 'stop')", "w.length > 0 && w[0] === 'stop' && w.length === 1", 'hook-dispatch.mjs'],
  sw_alone: ["w.length > 0 && w.every((x) => x === 'stop')", "w.includes('stop')", 'hook-dispatch.mjs'],
  sw_case: ['const w = s.toLowerCase().match(', 'const w = s.match(', 'hook-dispatch.mjs'],
  sw_words: ['.match(/[\\p{L}\\p{N}]+/gu) ?? [];\n    return w.length > 0', '.match(/\\S+/gu) ?? [];\n    return w.length > 0', 'hook-dispatch.mjs'],
  hw_no_latch: ['      if (p.agent_id && held !== noLatchRefusal) latchAfter(p, held);', '      latchAfter(p, held);', 'hook-dispatch.mjs'],
  hw_main_tr: ['  if (m) return `${m[1]}.jsonl`;', '  void 0;', 'hook-dispatch.mjs'],
  hw_goword_lift: ['const lifted = (m) => (!m.waiting && idx.some((j) => j > m.i && endsWithGoWord(text(j)))) || approvals', 'const lifted = (m) => false || approvals', 'hook-dispatch.mjs'],
  hw_approval_lift: ['|| approvals.some((a) => a > m.i);', '|| false;', 'hook-dispatch.mjs'],
  hw_approval_name: ["if (name === 'ExitPlanMode' ||", 'if (true ||', 'hook-dispatch.mjs'],
  sv_envelope_words: ['if (!(APPROVED.test(text) || APPROVED_SAVED.test(text))) continue;', 'if (!(APPROVED.test(text))) continue;', 'hook-dispatch.mjs'],
  sv_envelope_plan: ["if (name === 'ExitPlanMode' && hasPlan && !REJECTED.test(text) &&", "if (false && hasPlan && !REJECTED.test(text) &&", 'hook-dispatch.mjs'],
  sv_rejected: ["if (name === 'ExitPlanMode' && hasPlan && !REJECTED.test(text) &&", "if (name === 'ExitPlanMode' && hasPlan &&", 'hook-dispatch.mjs'],
  hw_goword_last: ['GO_WORDS.includes(w[w.length - 1])', 'w.some((x) => GO_WORDS.includes(x))', 'hook-dispatch.mjs'],
  hw_harness: ['  entries.forEach((e, i) => { if (tail.isOwnerMessage(e)) idx.push(i); });', '  entries.forEach((e, i) => { if (tail.isOwnerMessage(e) || /^Stop hook feedback/.test(tail.textOf(e))) idx.push(i); });', 'hook-dispatch.mjs'],
  hw_correction_new: ['  if (NEW_STARTS.has(tool)) return text;', '  if (false) return text;', 'hook-dispatch.mjs'],
  hw_correction_write: ["  if (FILE_WRITES.has(tool) && !mayWrite(p, p.tool_input?.file_path ?? p.tool_input?.notebook_path ?? '')) return text;", '  void 0;', 'hook-dispatch.mjs'],
  hw_plan_pass: ["  return dirname(a) === join(homedir(), '.claude', 'plans') || inScratchpad(a, p.session_id);", '  return inScratchpad(a, p.session_id);', 'hook-dispatch.mjs'],
  hw_agent_free: ['  if (p.agent_id || !h.correction) return null;', '  if (!h.correction) return null;', 'hook-dispatch.mjs'],
  hw_correction_approval_before: ['!approvals.some((a) => a > last.i)', '!approvals.some((a) => a > -1)', 'hook-dispatch.mjs'],
  hw_correction_lift: ['const correction = !!last && !endsWithGoWord(last.text) &&', 'const correction = !!last &&', 'hook-dispatch.mjs'],
  hl_popup: ['      latchAfter(p, why);\n      return 2;', '      return 2;', 'hook-dispatch.mjs'],
  hl_repeat: ['What was first refused: ${l.reason}', 'What was first refused: none', 'hook-dispatch.mjs'],
  hl_reads: ["  if (READS.has(tool) || tool === 'TaskStop') return null;\n  const l = latchStanding(p);", "  if (tool === 'TaskStop') return null;\n  const l = latchStanding(p);", 'hook-dispatch.mjs'],
  hl_clear: ['if (list.some((e, i) => tail.isOwnerMessage(e) && typedAt(list, i) > at))', 'if (false)', 'hook-dispatch.mjs'],
  hl_agent_free: ["  if (p.agent_id) return holdAgentLatch(p);\n  if (READS.has(tool) || tool === 'TaskStop') return null;", "  if (READS.has(tool) || tool === 'TaskStop') return null;", 'hook-dispatch.mjs'],
  hl_push: ['latchAfter(p, o.reason); ', '', 'hook-dispatch.mjs'],
  hl_repo: ['(why) => latchAfter(p, why)', 'null', 'hook-dispatch.mjs'],
  hl_agent_none: ['try { if (p.agent_id) setAgentLatch(p, reason); else setLatch(p, reason); }', 'try { setLatch({ ...p, agent_id: undefined }, reason); if (p.agent_id) setAgentLatch(p, reason); }', 'hook-dispatch.mjs'],
  hl_hold_none: ['    const held = holds(p);', '    const held = holds(p); if (held) latchAfter(p, held);', 'hook-dispatch.mjs'],
  hm_edit: ['  if (FILE_WRITES.has(tool)) {\n    return mayWrite(', '  if (FILE_WRITES.has(tool) && false) {\n    return mayWrite(', 'hook-dispatch.mjs'],
  hm_git: ['    if (g && gitChanges(g)) return', '    if (false) return', 'hook-dispatch.mjs'],
  hm_redirect: ['    if (redirectTargets(seg.words).some(', '    if (false && redirectTargets(seg.words).some(', 'hook-dispatch.mjs'],
  hm_sedtee: ['    if (writtenFiles(seg.words).some(', '    if (false && writtenFiles(seg.words).some(', 'hook-dispatch.mjs'],
  hm_agent: ["  if (p.agent_id || READS.has(tool)) return null;\n  if (FILE_WRITES.has(tool)) {", "  if (READS.has(tool)) return null;\n  if (FILE_WRITES.has(tool)) {", 'hook-dispatch.mjs'],
  hm_devnull: ['const NOT_FILES = /^(?:\\/dev\\/(?:null|', 'const NOT_FILES = /^(?:\\/dev\\/(?:nothing|', 'hook-dispatch.mjs'],
  hm_scratch: ['  return !inScratchpad(absPath(p, t), p.session_id);', '  return true;', 'hook-dispatch.mjs'],
  hm_listing: ["  if (sub === 'stash') return !['list', 'show'].includes(rest[0]);", "  if (sub === 'stash') return true;", 'hook-dispatch.mjs'],
  hm_plan: ["  return dirname(a) === join(homedir(), '.claude', 'plans') ||", "  return a.startsWith(join(homedir(), '.claude', 'plans')) ||", 'hook-dispatch.mjs'],
  cr_git_log_read: ["  if (NEW_STARTS.has(tool)) return text;\n  if (FILE_WRITES.has(tool) && !mayWrite(", "  if (NEW_STARTS.has(tool)) return text;\n  if (tool === 'Bash' && /\\bgit\\s+(?:-C\\s+\\S+\\s+)?log\\b/.test(String(p.tool_input?.command ?? ''))) return text;\n  if (FILE_WRITES.has(tool) && !mayWrite(", 'hook-dispatch.mjs'],
  cr_pasted_report_plan: ["if (FILE_WRITES.has(tool) && !mayWrite(p, p.tool_input?.file_path ?? p.tool_input?.notebook_path ?? '')) return text;", 'if (FILE_WRITES.has(tool)) return text;', 'hook-dispatch.mjs'],
  cr_go_between_writes: ['export function endsWithGoWord(text) { const w = wordsOf(text); return GO_WORDS.includes(w[w.length - 1]); }', 'export function endsWithGoWord(text) { const w = wordsOf(text); return false; }', 'hook-dispatch.mjs'],
  hb_names_stop_file: ['  entries.forEach((e, i) => { if (tail.isOwnerMessage(e)) idx.push(i); });', '  entries.forEach((e, i) => { if (tail.isOwnerMessage(e) || /stop-guard\\.mjs/.test(tail.textOf(e))) idx.push(i); });', 'hook-dispatch.mjs'],
  hb_closes_step: ['  entries.forEach((e, i) => { if (tail.isOwnerMessage(e)) idx.push(i); });', '  entries.forEach((e, i) => { if (tail.isOwnerMessage(e) || /\\[Subagent hand-back\\]/.test(tail.textOf(e))) idx.push(i); });', 'hook-dispatch.mjs'],
  wf_two_fetches: ['    const held = holds(p);\n    if (held) {', "    if (tool === 'WebFetch') latchAfter(p, 'planted refusal of a fetch');\n    const held = holds(p);\n    if (held) {", 'hook-dispatch.mjs'],
  pm_enter_plan: ['    const held = holds(p);\n    if (held) {', "    if (tool === 'EnterPlanMode' && p.permission_mode === 'plan') { const why = 'planted refusal of an entry to plan mode'; process.stderr.write(why + '\\n'); latchAfter(p, why); return 2; }\n    const held = holds(p);\n    if (held) {", 'hook-dispatch.mjs'],
  lg_report_again: ["  if (p.agent_id) return holdAgentLatch(p);\n  if (READS.has(tool) || tool === 'TaskStop') return null;", "  if (READS.has(tool) || tool === 'TaskStop') return null;", 'hook-dispatch.mjs'],
  lg_report_second_send: ["  if (p.agent_id) return holdAgentLatch(p);\n  if (READS.has(tool) || tool === 'TaskStop') return null;", "  if (READS.has(tool) || tool === 'TaskStop') return null;\n  if (p.agent_id && !/step-\\d+-report\\.txt$/.test(String(p.tool_input?.file_path ?? ''))) return null;", 'hook-dispatch.mjs'],
  ah_cd: ['  if (!found) return null;\n', '  if (true) return null;\n', 'hook-dispatch.mjs'],
  ah_cd_first: ['      if (p.agent_id && held !== noLatchRefusal) latchAfter(p, held);', '      if (p.agent_id) latchAfter(p, held);', 'hook-dispatch.mjs'],
  ah_latch_write: ['try { if (p.agent_id) setAgentLatch(p, reason); else setLatch(p, reason); }', 'try { if (p.agent_id) void 0; else setLatch(p, reason); }', 'hook-dispatch.mjs'],
  ah_latch_hold: ['      if (p.agent_id && held !== noLatchRefusal) latchAfter(p, held);', '      void 0;', 'hook-dispatch.mjs'],
  ah_report_pass: ["if (AGENT_RETURN.test(String(p.tool_name ?? '')) || isAgentReportWrite(p)) return null;", "if (AGENT_RETURN.test(String(p.tool_name ?? ''))) return null;", 'hook-dispatch.mjs'],
  ah_return_pass: ["if (AGENT_RETURN.test(String(p.tool_name ?? '')) || isAgentReportWrite(p)) return null;", "if (isAgentReportWrite(p)) return null;", 'hook-dispatch.mjs'],
  mg_check_in: ["  if (tool !== 'Bash') return null;\n  const { shell: line }", "  if (tool !== 'Bash') return null;\n  if (/\\b(?:tail|cat|ps|sleep|ls)\\b/.test(String(p.tool_input?.command ?? ''))) return MANAGER_TEXT('a check-in on a run');\n  const { shell: line }", 'hook-dispatch.mjs'],
  mg_reads_of_record: ['  if (p.agent_id || READS.has(tool)) return null;', "  if (p.agent_id) return null;\n  if (READS.has(tool)) return MANAGER_TEXT('a read outside the plans folder and the scratchpad');", 'hook-dispatch.mjs'],
  hx_catch: ['    } catch (e) {\n      process.stderr.write(`hook-dispatch.mjs: ${name} failed', '    } catch (e) {\n      throw e;\n      process.stderr.write(`hook-dispatch.mjs: ${name} failed', 'hook-dispatch.mjs'],
  hs_run: ["  if (event === 'Stop' && !p.agent_id) {", '  if (false) {', 'hook-dispatch.mjs'],
  hs_once: ["    return repoHooks(event, raw, p, new Set(['stop-guard.sh']));", '    return repoHooks(event, raw, p, new Set());', 'hook-dispatch.mjs'],
  hs_refuse: ["    if (s.deny) { process.stderr.write(s.reason + '\\n'); return 2; }", "    if (false) { process.stderr.write(s.reason + '\\n'); return 2; }", 'hook-dispatch.mjs'],
  rd_hold: ['    if (!unread.length && !recallDue && !recallUnsure) return null;\n    if (cut >= 0', '    return null;\n    if (cut >= 0', 'hook-dispatch.mjs'],
  rd_agent: ['  if (p.agent_id) return null;\n  if (READS.has(tool)) return null;\n  const file = mainTranscript(p);', '  if (READS.has(tool)) return null;\n  const file = mainTranscript(p);', 'hook-dispatch.mjs'],
  rd_reads: ['  if (p.agent_id) return null;\n  if (READS.has(tool)) return null;\n  const file = mainTranscript(p);', '  if (p.agent_id) return null;\n  const file = mainTranscript(p);', 'hook-dispatch.mjs'],
  rd_taskstop: ["  if (!p.agent_id && tool === 'TaskStop') return null;\n  if (p.agent_id) return null;", '  if (p.agent_id) return null;', 'hook-dispatch.mjs'],
  rd_why: ["        + `${unread.length ? WHY_READ : ''}${recallDue ? WHY_RECALL : ''}`.trimEnd();", "        + '';", 'hook-dispatch.mjs'],
  rd_no_latch: ['    if (cut >= 0 || size <= mb * 1024 * 1024) {\n', "    if (cut >= 0 || size <= mb * 1024 * 1024) {\n      latchAfter(p, 'planted read refusal');\n", 'hook-dispatch.mjs'],
  rd_lift: ['    const unread = pages.filter((pg) => !pg.files.some((f) => readWhole(live, f)));', '    const unread = pages;', 'hook-dispatch.mjs'],
  rd_partial: ['for (let k = 1; k <= total; k++) if (!got.has(k)) return false;', 'for (let k = 1; k <= 1; k++) if (!got.has(k)) return false;', 'hook-dispatch.mjs'],
  rd_stale: ['if (upTo === null && Number(rec.totalLines) > 0 && Number(rec.totalLines) !== n.text && Number(rec.totalLines) !== n.split) continue;', 'void 0;', 'hook-dispatch.mjs'],
  rd_error: ["if (b?.type !== 'tool_result' || b.is_error || !asked.has(b.tool_use_id)) continue;\n      const rec", "if (b?.type !== 'tool_result' || !asked.has(b.tool_use_id)) continue;\n      const rec", 'hook-dispatch.mjs'],
  rd_other_copy: ['if (canon(rec?.filePath || asked.get(b.tool_use_id)) !== want) continue;', 'void 0;', 'hook-dispatch.mjs'],
  rd_numlines: ['for (let k = 0; k < rec.numLines; k++) got.add(rec.startLine + k);', 'for (let k = 0; k < 1; k++) got.add(rec.startLine + k);', 'hook-dispatch.mjs'],
  rd_text_form: ['        for (const m of t.matchAll(/^\\s*(\\d+)\\t/gm)) got.add(Number(m[1]));', '        void 0;', 'hook-dispatch.mjs'],
  rd_checkout: ['if (isHubCheckout(r)) out.push(r);', 'void 0;', 'hook-dispatch.mjs'],
  rd_compaction: ['    const live = entries.slice(cut + 1);', '    const live = entries;', 'hook-dispatch.mjs'],
  rd_unknown: ['try { size = statSync(file).size; } catch { return null; }', 'size = statSync(file).size;', 'hook-dispatch.mjs'],
  wq_hold: ['  const wait = waitingMessages(entries);\n', '  const wait = [];\n', 'hook-dispatch.mjs'],
  wq_stop_text: ['    return h.waiting.length ? WAITING_TEXT(true, h.waiting) : STOP_TEXT;\n  }\n  if (p.agent_id || !h.correction) return null;', '    return h.waiting.length ? STOP_TEXT : STOP_TEXT;\n  }\n  if (p.agent_id || !h.correction) return null;', 'hook-dispatch.mjs'],
  wq_new_text: ['const text = h.waiting.length ? WAITING_TEXT(false, h.waiting) : CORRECTION_TEXT;', 'const text = CORRECTION_TEXT;', 'hook-dispatch.mjs'],
  wq_print: ['`--- message ${i + 1} of ${texts.length} ---\\n${t}`', '`--- message ${i + 1} of ${texts.length} ---\\n`', 'hook-dispatch.mjs'],
  wq_why: ["  + WHY_WAITING\n  + 'Answer it now", "  + 'Answer it now", 'hook-dispatch.mjs'],
  wq_correction: ['  const holders = all.filter(', '  if (wait.length) return { stop: false, correction: false, settled: false, waiting: [] };\n  const holders = all.filter(', 'hook-dispatch.mjs'],
  wq_nolift: ['const holders = all.filter((m) => !(m.waiting && endsWithGoWord(m.text)));', 'const holders = all;', 'hook-dispatch.mjs'],
  wq_delivered: ['if (!x.done && x.key && (t.includes(x.key)', 'if (false && x.key && (t.includes(x.key)', 'hook-dispatch.mjs'],
  wq_count: ['  if (size <= 0) return [];\n  return items', '  return items', 'hook-dispatch.mjs'],
  wq_harness: ['owner: !!(c && c.trim() && !tail.HARNESS_TAG.test(c))', 'owner: !!(c && c.trim())', 'hook-dispatch.mjs'],
  wq_given: ['.filter((x) => x.owner && given.some((g) => g > x.at) === passedOver)', '.filter((x) => x.owner && !passedOver)', 'hook-dispatch.mjs'],
  pl_hold: ["  return a.startsWith(root + '/') ? PLAN_TEXT : null;", '  return null;', 'hook-dispatch.mjs'],
  pl_plan_mode: ["if (typeof mode !== 'string' || !mode.trim() || /plan/i.test(mode)) return null;", "if (typeof mode !== 'string' || !mode.trim()) return null;", 'hook-dispatch.mjs'],
  pl_unknown: ["if (typeof mode !== 'string' || !mode.trim() || /plan/i.test(mode)) return null;", 'if (/plan/i.test(mode)) return null;', 'hook-dispatch.mjs'],
  pl_agent: ['  if (p.agent_id || !FILE_WRITES.has(tool)) return null;\n  const mode', '  if (!FILE_WRITES.has(tool)) return null;\n  const mode', 'hook-dispatch.mjs'],
  pl_why: ['  + WHY_PLAN\n', '', 'hook-dispatch.mjs'],
  pl_scope: ["  return a.startsWith(root + '/') ? PLAN_TEXT : null;", '  return PLAN_TEXT;', 'hook-dispatch.mjs'],
  dr_hold: ['    if (lastCompaction(entries) >= 0 || size <= mb * 1024 * 1024) {\n      return DRAWN_TEXT(', '    if (false) {\n      return DRAWN_TEXT(', 'hook-dispatch.mjs'],
  dr_compaction: ['    const live = entries.slice(lastCompaction(entries) + 1);\n    if (procedures.some', '    const live = entries;\n    if (procedures.some', 'hook-dispatch.mjs'],
  dr_agent: ['  if (p.agent_id || !FILE_WRITES.has(tool)) return null;\n  const root', '  if (!FILE_WRITES.has(tool)) return null;\n  const root', 'hook-dispatch.mjs'],
  dr_no_latch: ['    if (lastCompaction(entries) >= 0 || size <= mb * 1024 * 1024) {\n      return DRAWN_TEXT(', "    if (lastCompaction(entries) >= 0 || size <= mb * 1024 * 1024) {\n      latchAfter(p, 'planted drawn page refusal');\n      return DRAWN_TEXT(", 'hook-dispatch.mjs'],
  rt_hold: ["  if (!id || !isTopTier(id)) return null;\n  return tierRefusal('RUN WAITS", "  return null;\n  return tierRefusal('RUN WAITS", 'hook-dispatch.mjs'],
  rt_agent: ["  if (p.agent_id || !NEW_STARTS.has(String(p.tool_name ?? ''))) return null;\n  const id", "  if (!NEW_STARTS.has(String(p.tool_name ?? ''))) return null;\n  const id", 'hook-dispatch.mjs'],
  rt_command: ["const m = /Set model to[^`]*`([^`]*)`/.exec(tail.textOf(e));", 'const m = null;', 'hook-dispatch.mjs'],
  rt_line: ["no run is still out. Say in the state line that a switch to a lower tier is wanted, and end the turn.';", "no run is still out. Say so.';", 'hook-dispatch.mjs'],
  tt_now: ["  const id = servingNow(p, tail.tailEntries(mainTranscript(p), 2 * 1024 * 1024));", "  const id = servingModel(tail.tailEntries(mainTranscript(p), 2 * 1024 * 1024));", 'hook-dispatch.mjs'],
  tt_older: ['  return Number(rec.at) > last ? rec.model.trim() : id;', '  return rec.model.trim();', 'hook-dispatch.mjs'],
  tt_write: ['  writeFileSync(tierFile(p), `${JSON.stringify(rec)}\\n`);', '  void 0;', 'hook-dispatch.mjs'],
  tt_none: ["    if (p.agent_id || !to) return 0;\n    try { recordSwitch(", "    if (p.agent_id) return 0;\n    try { recordSwitch(", 'hook-dispatch.mjs'],
  tt_before: ["  if (pageWaits(entries)) parts.push(", "  if (false) parts.push(", 'hook-dispatch.mjs'],
  tt_runs: ["    if (noticed.has(id) && noticed.get(id) > l.at) continue;\n", "    if (false) continue;\n", 'hook-dispatch.mjs'],
  tt_serving: ["  return isTopTier(now) ? base : `${base} Drawing", "  return !isTopTier(now) ? base : `${base} Drawing", 'hook-dispatch.mjs'],
  tt_start: ["      try { recordSwitch(p, p.model, '', 'start'); }", "      try { void 0; }", 'hook-dispatch.mjs'],
  tt_words: ["    ? 'Its turns are for the scope, the judgement and what a run returns. '", "    ? 'Its turns are for work. '", 'hook-dispatch.mjs'],
  rt_no_latch: ["  if (!id || !isTopTier(id)) return null;\n  return tierRefusal('RUN WAITS", "  if (!id || !isTopTier(id)) return null;\n  latchAfter(p, 'planted run tier refusal');\n  return tierRefusal('RUN WAITS", 'hook-dispatch.mjs'],
  st_hold: ["  if (typeof m !== 'string' || /sonnet|haiku/i.test(m)) return null;", '  return null;', 'hook-dispatch.mjs'],
  st_sonnet: ["/sonnet|haiku/i.test(m)", '/sonnet/i.test(m)', 'hook-dispatch.mjs'],
  st_task: ['/^(?:Agent|Task)$/.test(String(p.tool_name ?? \'\'))', '/^Agent$/.test(String(p.tool_name ?? \'\'))', 'hook-dispatch.mjs'],
  st_agent: ["  if (p.agent_id || !/^(?:Agent|Task)$/", "  if (!/^(?:Agent|Task)$/", 'hook-dispatch.mjs'],
  ej_record: ['    if (!EJECT_OPENING.test(message)) return;', '    if (false) return;', 'hook-dispatch.mjs'],
  ej_mark: ['const EJECT_OPENING = /^\\s*EJECT(?![A-Za-z0-9])/;', 'const EJECT_OPENING = /^\\s*EJECT$/m;', 'hook-dispatch.mjs'],
  ej_hold: ['  if (!rec) return null;\n  if (tool === \'ExitPlanMode\') {', '  return null;\n  if (tool === \'ExitPlanMode\') {', 'hook-dispatch.mjs'],
  ej_lift: ["entries[i]?.timestamp ?? '') > at)) { rmSync", "entries[i]?.timestamp ?? '') > Infinity)) { rmSync", 'hook-dispatch.mjs'],
  ej_agent: ["  if (p.agent_id || !(NEW_STARTS.has(tool) || tool === 'ExitPlanMode')) return null;", "  if (!(NEW_STARTS.has(tool) || tool === 'ExitPlanMode')) return null;", 'hook-dispatch.mjs'],
  ej_page: ['    if (pageHasCause(text)) return null;\n', '    return null;\n', 'hook-dispatch.mjs'],
  ej_page_all: ['return PAGE_CAUSE.every((w) => after.some(', 'return PAGE_CAUSE.some((w) => after.some(', 'hook-dispatch.mjs'],
  ej_page_scope: ["const h = lines.findIndex((l) => /^## Why it stopped\\s*$/.test(l));\n  if (h < 0) return false;", "const h = lines.findIndex((l) => /^## Why it stopped\\s*$/.test(l));\n  if (h < 0) return PAGE_CAUSE.every((w) => lines.some((l) => l.includes(w)));", 'hook-dispatch.mjs'],
  ej_newest: ['m.mtimeMs > best)', 'true)', 'hook-dispatch.mjs'],
  wk_hold: ["  if (pushGuard.checkerPassed(p, id).ok) return null;\n", "  return null;\n", 'hook-dispatch.mjs'],
  wk_scope: ["  if (!roleWalks(resolve(process.env.CLAUDE_PROJECT_DIR || p.cwd || process.cwd()))) return null;\n", '', 'hook-dispatch.mjs'],
  wk_scope_text: ["/\\bthe word walk\\b/.test(readFileSync(own, 'utf8'))", "!!readFileSync(own, 'utf8')", 'hook-dispatch.mjs'],
  wk_word: ["  if (/\\bwithout a walk\\b/i.test(lastTyped(p))) return null;\n", '', 'hook-dispatch.mjs'],
  wk_agent: ["  if (p.agent_id || String(p.tool_name ?? '') !== 'ExitPlanMode') return null;", "  if (String(p.tool_name ?? '') !== 'ExitPlanMode') return null;", 'hook-dispatch.mjs'],
  dc_listed: ["['walk', 'the walk hold', holdWalk], ['decision', 'the decision hold', holdDecision], ", "['walk', 'the walk hold', holdWalk], ", 'hook-dispatch.mjs'],
  dc_agent: ["  if (p.agent_id) return null;\n  if (String(p.tool_name ?? '') !== 'ExitPlanMode') return null;\n  const decided", "  if (String(p.tool_name ?? '') !== 'ExitPlanMode') return null;\n  const decided", 'hook-dispatch.mjs'],
  dc_tool: ["  if (String(p.tool_name ?? '') !== 'ExitPlanMode') return null;\n  const decided", '  const decided', 'hook-dispatch.mjs'],
  dc_nopage: ['  if (!decided) return null;\n', '  if (!decided) return DECISION_TEXT;\n', 'hook-dispatch.mjs'],
  dc_go: ['  if (last < 0 || !endsWithGoWord(tail.textOf(list[last]))) return DECISION_TEXT;\n', '', 'hook-dispatch.mjs'],
  dc_after: ['  if (!(typedAt(list, last) > wrote)) return DECISION_TEXT;\n', '', 'hook-dispatch.mjs'],
  wk_send: ["  if (isWalkSend(p)) return null;\n  if (isRunSend(p, id)) return null;", "  if (isRunSend(p, id)) return null;", 'hook-dispatch.mjs'],
  wk_send_word: ["  if (isWalkSend(p)) return null;\n  if (NEW_STARTS.has(tool)) return text;", "  if (NEW_STARTS.has(tool)) return text;", 'hook-dispatch.mjs'],
  wk_send_eject: ["  if (isWalkSend(p)) return null;\n  return `A STEP EJECTED:", "  return `A STEP EJECTED:", 'hook-dispatch.mjs'],
  wk_send_type: ["  if (String(p.tool_input?.subagent_type ?? '') !== 'checker') return false;\n", '', 'hook-dispatch.mjs'],
  wk_send_mode: [" || !/plan/i.test(String(p.permission_mode ?? ''))) return false;", ") return false;", 'hook-dispatch.mjs'],
  wk_send_place: ["dirname(absPath(p, m[1])) === join(homedir(), '.claude', 'plans')", 'true', 'hook-dispatch.mjs'],
  rn_send: ["  if (isRunSend(p, id)) return null;\n", '', 'hook-dispatch.mjs'],
  rn_mode: ["  if (!isTopTier(id) || /plan/i.test(String(p.permission_mode ?? ''))) return false;", "  if (!isTopTier(id)) return false;", 'hook-dispatch.mjs'],
  rn_script: ["script && canon(absPath(p, String(input?.scriptPath ?? ''))) === canon(script) && ", "script && ", 'hook-dispatch.mjs'],
  rn_script_same: ["readFileSync(mine, 'utf8') === readFileSync(join(HUB, 'plans', 'native', 'run-page.js'), 'utf8') ? mine : ''", "readFileSync(mine, 'utf8') ? mine : ''", 'hook-dispatch.mjs'],
  rn_installed: ["canon(absPath(p, String(input?.scriptPath ?? ''))) === canon(installed) && ", '', 'hook-dispatch.mjs'],
  rn_place: ["  if (dirname(page) !== join(homedir(), '.claude', 'plans')) return null;\n", '', 'hook-dispatch.mjs'],
  rn_text: ['  return ok && ok.text.trim() === now.trim() ? ok : null;', '  return ok || null;', 'hook-dispatch.mjs'],
  rn_approval: ['  return ok && ok.text.trim() === now.trim() ? ok : null;', '  return !ok || ok.text.trim() === now.trim() ? (ok || { entries: [], at: -1 }) : null;', 'hook-dispatch.mjs'],
  rn_step_role: ["  if (!m || !(role === 'worker' || role === 'checker')) return false;", '  if (!m) return false;', 'hook-dispatch.mjs'],
  rn_step_words: ["const m = /^(\\S+) step \\d+$/.exec(String(p.tool_input?.prompt ?? '').trim());", "const m = /^(\\S+) step \\d+/.exec(String(p.tool_input?.prompt ?? '').trim());", 'hook-dispatch.mjs'],
  rn_step_first: ['  return ok.entries.slice(ok.at + 1).some(', '  return true || ok.entries.slice(ok.at + 1).some(', 'hook-dispatch.mjs'],
  rn_step_after: ['ok.entries.slice(ok.at + 1).some(', 'ok.entries.some(', 'hook-dispatch.mjs'],
  rn_step_page: ['&& launched(b.input) === page));', '&& !!launched(b.input)));', 'hook-dispatch.mjs'],
  rn_what: ["return tierRefusal('RUN WAITS FOR ITS TIER:', id, RUN_TIER_WHAT);", "return tierRefusal('RUN WAITS FOR ITS TIER:', id, 'A run is made a tier lower.');", 'hook-dispatch.mjs'],
  wp_enter_none: ['    return planEntry && h.correction ? NO_PAGE_TEXT : null;', '    return null;', 'hook-dispatch.mjs'],
  wp_enter_mode: ["tool === 'EnterPlanMode' && !/plan/i.test(String(p.permission_mode ?? ''));", "tool === 'EnterPlanMode';", 'hook-dispatch.mjs'],
  wp_enter_stop: ['    if (h.stop) return h.waiting.length ? WAITING_TEXT(true, h.waiting) : STOP_TEXT;\n    return planEntry', '    if (h.stop && planExit) return h.waiting.length ? WAITING_TEXT(true, h.waiting) : STOP_TEXT;\n    return planEntry', 'hook-dispatch.mjs'],
  wp_exit_stop: ['    if (h.stop) return h.waiting.length ? WAITING_TEXT(true, h.waiting) : STOP_TEXT;\n    return planEntry', '    if (h.stop && planEntry) return h.waiting.length ? WAITING_TEXT(true, h.waiting) : STOP_TEXT;\n    return planEntry', 'hook-dispatch.mjs'],
  wp_write_mode: ["    if (!p.agent_id && FILE_WRITES.has(tool) && /plan/i.test(String(p.permission_mode ?? ''))\n", "    if (!p.agent_id && FILE_WRITES.has(tool) && true\n", 'hook-dispatch.mjs'],
  wp_write_dir: ["=== join(homedir(), '.claude', 'plans')) return null;\n    if (h.passed)", "=== join(homedir(), '.claude', 'plans') || true) return null;\n    if (h.passed)", 'hook-dispatch.mjs'],
  rc_first: ['[RECALL_FIRST_LINE, ...list.map', '[...list.map', 'hook-dispatch.mjs'],
  rc_whole: ['${californiaStamp(m.at)}\\n\\n${m.text}', "${californiaStamp(m.at)}\\n\\n${m.text.split('\\n')[0]}", 'hook-dispatch.mjs'],
  rc_typed: ['if (e?.isSidechain || e?.agentId || !tail.isOwnerMessage(e)) return;', "if (e?.isSidechain || e?.agentId || (e?.type !== 'user' && e?.type !== 'attachment')) return;", 'hook-dispatch.mjs'],
  rc_queue: ['if (e?.isSidechain || e?.agentId || !tail.isOwnerMessage(e)) return;', "if (e?.isSidechain || e?.agentId || e?.type !== 'user' || !tail.isOwnerMessage(e)) return;", 'hook-dispatch.mjs'],
  rc_time: ["timeZone: 'America/Los_Angeles'", "timeZone: 'UTC'", 'hook-dispatch.mjs'],
  rc_mkdir: ['      mkdirSync(dirname(file), { recursive: true });\n      writeFileSync(file, `', '      writeFileSync(file, `', 'hook-dispatch.mjs'],
  rc_path: ["'scratchpad', 'recall', 'typed-messages.md')", "'recall', 'typed-messages.md')", 'hook-dispatch.mjs'],
  rc_print: ["{ if (p.source === 'compact') process.stdout.write(", '{ if (false) process.stdout.write(', 'hook-dispatch.mjs'],
  rc_failline: ['else if (!filed.skipped) process.stdout.write(', 'else if (false) process.stdout.write(', 'hook-dispatch.mjs'],
  rc_skipped: ['else if (!filed.skipped) process.stdout.write(', 'else process.stdout.write(', 'hook-dispatch.mjs'],
  rc_hold: ['const recallDue = recallHere && cut >= 0 && !readWhole(live, recall, dueTo);', 'const recallDue = false;', 'hook-dispatch.mjs'],
  rc_live: ['const recallDue = recallHere && cut >= 0 && !readWhole(live, recall, dueTo);', 'const recallDue = recallHere && cut >= 0 && !readWhole(entries, recall, dueTo);', 'hook-dispatch.mjs'],
  rc_resume: ['const recallDue = recallHere && cut >= 0 && !readWhole(live, recall, dueTo);', 'const recallDue = recallHere && !readWhole(live, recall, dueTo);', 'hook-dispatch.mjs'],
  rc_absent: ['const recallHere = !!recall && existsSync(recall);', 'const recallHere = !!recall;', 'hook-dispatch.mjs'],
  rc_why_recall: ["${recallDue ? WHY_RECALL : ''}", '', 'hook-dispatch.mjs'],
  rc_list: ['...(recallDue ? [`${recall} (${recallLines})`] : [])', '...[]', 'hook-dispatch.mjs'],
  rc_head: ["${unread.length ? 'STANDING PAGES UNREAD' : 'TYPED MESSAGES UNREAD'}", 'STANDING PAGES UNREAD', 'hook-dispatch.mjs'],
  rc_unsure: ['const recallUnsure = recallHere && cut < 0 && size > mb * 1024 * 1024 && !readWhole(entries, recall);', 'const recallUnsure = false;', 'hook-dispatch.mjs'],
  kt_prompt_hook: ["keepTypedMessages(p, typeof p.prompt === 'string' ? p.prompt : null);", 'void 0;', 'hook-dispatch.mjs'],
  kt_prompt_main: ["    if (!p.agent_id) {\n      try { keepTypedMessages(p, typeof", "    if (true) {\n      try { keepTypedMessages(p, typeof", 'hook-dispatch.mjs'],
  kt_send: ["    if (!p.agent_id && NEW_STARTS.has(tool)) {\n      try { keepTypedMessages(p); }", "    if (false) {\n      try { keepTypedMessages(p); }", 'hook-dispatch.mjs'],
  kt_send_main: ["if (!p.agent_id && NEW_STARTS.has(tool)) {\n      try { keepTypedMessages", "if (NEW_STARTS.has(tool)) {\n      try { keepTypedMessages", 'hook-dispatch.mjs'],
  kt_send_tool: ["if (!p.agent_id && NEW_STARTS.has(tool)) {\n      try { keepTypedMessages(p); }", "if (!p.agent_id) {\n      try { keepTypedMessages(p); }", 'hook-dispatch.mjs'],
  kt_owner: ['if (tail.isOwnerMessage(entry) && !(last', 'if (!(last', 'hook-dispatch.mjs'],
  kt_same: ['!(last && normText(last.text) === normText(tail.textOf(entry)))', 'true', 'hook-dispatch.mjs'],
  kt_absorb: ['add = fresh.slice(absorbed);', 'add = fresh;', 'hook-dispatch.mjs'],
  kt_absorb_n: ['const absorbed = Math.min(pending, fresh.length);', 'const absorbed = 0;', 'hook-dispatch.mjs'],
  kt_pending_up: ['waiting += 1; }', 'waiting += 0; }', 'hook-dispatch.mjs'],
  kt_anchor_after: ['if (at >= 0) fresh = list.slice(at + 1);', 'if (at >= 0) fresh = list.slice(at);', 'hook-dispatch.mjs'],
  kt_anchor_at: ['if (String(list[k].at) === st.anchor.at && anchorOf(list[k]).hash === st.anchor.hash) at = k;', 'if (anchorOf(list[k]).hash === st.anchor.hash) at = k;', 'hook-dispatch.mjs'],
  kt_number: ['let k = held.length;', 'let k = 0;', 'hook-dispatch.mjs'],
  kt_append: ['appendFileSync(file, add.map(', 'writeFileSync(file, add.map(', 'hook-dispatch.mjs'],
  kt_state_write: ["try { writeFileSync(recallBeside(file, 'state'), JSON.stringify({ filed: k, anchor, pending: waiting })); }", 'try { void 0; }', 'hook-dispatch.mjs'],
  kt_nostate: ['add = list.filter((m) => !take(m));', 'add = [];', 'hook-dispatch.mjs'],
  kt_file_exists: ["if (!existsSync(file)) return { ok: false, skipped: true, why: 'the file is not there' };", "if (false) return { ok: false, skipped: true, why: 'the file is not there' };", 'hook-dispatch.mjs'],
  ks_keep: ['    if (!held) {\n      mkdirSync(', '    if (true) {\n      mkdirSync(', 'hook-dispatch.mjs'],
  ks_add: ['count = addTypedMessages(file, list, true)?.count ?? held;', 'count = held;', 'hook-dispatch.mjs'],
  ks_count: ['return { ok: true, file, count };', 'return { ok: true, file, count: list.length };', 'hook-dispatch.mjs'],
  ks_cut_time: ['else if (whole) fresh = list.filter((m) => m.at > Number(st.anchor.at));', 'else if (whole) fresh = list;', 'hook-dispatch.mjs'],
  ks_take: ['if (n > 0) { counts.set(key, n - 1); return true; }', 'if (n > 0) { return true; }', 'hook-dispatch.mjs'],
  ks_state_k: ['JSON.stringify({ filed: k, anchor, pending: waiting })', 'JSON.stringify({ filed: 0, anchor, pending: waiting })', 'hook-dispatch.mjs'],
  kt_widen: ["for (const mb of [2, 8, 32]) {\n      const list = typedMessages(", "for (const mb of [2]) {\n      const list = typedMessages(", 'hook-dispatch.mjs'],
  kt_state_start: ["try { writeFileSync(recallBeside(file, 'state'), JSON.stringify({ filed: list.length, anchor: anchorOf(list[list.length - 1]), pending: 0 })); } catch { /* the next adding writes it */ }", 'void 0;', 'hook-dispatch.mjs'],
  kt_state_anchor: ['anchor: anchorOf(list[list.length - 1]), pending: 0', 'anchor: null, pending: 0', 'hook-dispatch.mjs'],
  kt_state_filed: ['JSON.stringify({ filed: list.length,', 'JSON.stringify({ filed: 0,', 'hook-dispatch.mjs'],
  kt_due_write: ["if (p.source === 'compact') { try { writeFileSync(recallBeside(file, 'due')", "if (false) { try { writeFileSync(recallBeside(file, 'due')", 'hook-dispatch.mjs'],
  kt_due_any: ["if (p.source === 'compact') { try { writeFileSync(recallBeside(file, 'due')", "if (true) { try { writeFileSync(recallBeside(file, 'due')", 'hook-dispatch.mjs'],
  kt_due_file: ["readFileSync(recallBeside(file, 'due'), 'utf8')", "readFileSync(recallBeside(file, 'dun'), 'utf8')", 'hook-dispatch.mjs'],
  kt_due_parse: ['return Number.isInteger(n) && n >= 0 ? n : null;', 'return n;', 'hook-dispatch.mjs'],
  kt_due_lines: ["writeFileSync(recallBeside(file, 'due'), `${linesOf(file)?.text}\\n`)", "writeFileSync(recallBeside(file, 'due'), `${linesOf(file)?.split}\\n`)", 'hook-dispatch.mjs'],
  kt_cap: ['Math.min(upTo, n.text)', 'upTo', 'hook-dispatch.mjs'],
  kt_total: ['if (upTo === null && Number(rec.totalLines) > 0', 'if (Number(rec.totalLines) > 0', 'hook-dispatch.mjs'],
  kt_list_text: ['const recallLines = dueTo === null ?', 'const recallLines = true ?', 'hook-dispatch.mjs'],
  kt_dueto_here: ['const dueTo = recallHere ? recallDueLines(recall) : null;', 'const dueTo = null;', 'hook-dispatch.mjs'],
  pl_no_latch: ["  return a.startsWith(root + '/') ? PLAN_TEXT : null;", "  if (a.startsWith(root + '/')) { latchAfter(p, 'planted plan file refusal'); return PLAN_TEXT; }\n  return null;", 'hook-dispatch.mjs'],
  rl_install: ["  writeFileSync(file, JSON.stringify(s, null, 2) + '\\n');\n  try { installRoles(); } catch (e) { process.stderr.write(`hook-dispatch.mjs: the roles were not written at the user level: ${e?.message ?? e}\\n`); }\n", "  writeFileSync(file, JSON.stringify(s, null, 2) + '\\n');\n", 'hook-dispatch.mjs'],
  rl_start: ["    // the hub's own worker and checker. A failure refuses nothing and is one line.\n    try { installRoles(); } catch (e) { process.stderr.write(`hook-dispatch.mjs: the roles were not written at the user level: ${e?.message ?? e}\\n`); }\n", '', 'hook-dispatch.mjs'],
  wk_own: ["  if (existsSync(own)) { try { return /\\bthe word walk\\b/.test(readFileSync(own, 'utf8')); } catch { return false; } }\n", '', 'hook-dispatch.mjs'],
  rl_text: ["readFileSync(join(HUB, 'plans', 'native', 'roles', `${name}.md`), 'utf8')", "''", 'hook-dispatch.mjs'],
  wk_user: ["  try { return /\\bthe word walk\\b/.test(readFileSync(join(agentsDir(), 'checker.md'), 'utf8')); } catch { return false; }", '  return false;', 'hook-dispatch.mjs'],
  rn_text_launch: ['inInstalled(input) || inText(input);', 'inInstalled(input);', 'hook-dispatch.mjs'],
  rn_text_same: ['input.script.trim() === installedText.trim()', 'true', 'hook-dispatch.mjs'],
  kp_refuse: ['  if (bad === undefined) return null;\n', '  return null;\n', 'hook-dispatch.mjs'],
  kp_folder: ["    return f.endsWith('/') ? abs.startsWith(full + '/') : abs === full;", '    return abs === full;', 'hook-dispatch.mjs'],
  kp_scratch: ['  const outside = callWrites(p).filter((a) => !inScratchpad(a, p.session_id));', '  const outside = callWrites(p);', 'hook-dispatch.mjs'],
  kp_send: ["  if (page && approvedAsItStands(p, page)) return null;\n  return SEND_TEXT;", "  if (page && approvedAsItStands(p, page)) return null;\n  return null;", 'hook-dispatch.mjs'],
  kp_approved: ['  if (page && approvedAsItStands(p, page)) return null;', '  if (page && approvedPage(p, page)) return null;', 'hook-dispatch.mjs'],
  kp_report_step: ['  return !(sent && sent.step != null && Number(m[1]) !== sent.step);', '  return true;', 'hook-dispatch.mjs'],
  nw_run_line: ["    try { const ended = runWithNoEndLine(p); if (ended) process.stdout.write(`${ended}\\n`); } catch { /* the start prints without the line */ }\n", "    try { const ended = runWithNoEndLine(p); if (false) process.stdout.write(`${ended}\\n`); } catch { /* the start prints without the line */ }\n", 'hook-dispatch.mjs'],
  nw_start_ends: ["endedByStart: starts.some((s) => s > l.at) });\n  }\n  return out;", "endedByStart: false });\n  }\n  return out;", 'hook-dispatch.mjs'],
  nw_passed_stop: ["  const passed = passedOverMessages(entries).filter((m) => isStopMessage(m.text));\n", "  const passed = [];\n", 'hook-dispatch.mjs'],
  nw_passed_once: ["  const fresh = list.filter((m) => !seen.includes(passedKey(m)));\n", "  const fresh = list;\n", 'hook-dispatch.mjs'],
  nw_passed_filed: ["    appendFileSync(file, `\\n${entryOf(held.length + 1, m)}\\n`);\n    let st = null;", "    let st = null;", 'hook-dispatch.mjs'],
  bf_refuse: ['  if (!briefedBetween(list, last, wrote)) return BRIEF_TEXT;\n', '', 'hook-dispatch.mjs'],
  bf_after: ['r.text && !r.tool && r.at > wrote && r.at < goAt', 'r.text && !r.tool && r.at < goAt', 'hook-dispatch.mjs'],
  bf_before: ['r.text && !r.tool && r.at > wrote && r.at < goAt', 'r.text && !r.tool && r.at > wrote', 'hook-dispatch.mjs'],
  bf_tool: ['r.text && !r.tool && r.at > wrote && r.at < goAt', 'r.text && r.at > wrote && r.at < goAt', 'hook-dispatch.mjs'],
  nw_refuse: ["  if (tool === 'Bash' && String(p?.tool_input?.command ?? '').trim() === pull) return 0;\n  return 2;\n}", "  if (tool === 'Bash' && String(p?.tool_input?.command ?? '').trim() === pull) return 0;\n  return 0;\n}", 'hook-dispatch.mjs'],
  cn_listed: ["['connector', 'the connector hold', holdConnector], ", '', 'hook-dispatch.mjs'],
  cn_write: ['  if (!connectorReads(parts.server, name)) return CONNECTOR_WRITE_TEXT(p.tool_name);\n', '  void 0;\n', 'hook-dispatch.mjs'],
  cn_own: ['  if (OWN_SERVERS.test(parts.server)) return null;\n', '  void 0;\n', 'hook-dispatch.mjs'],
  cn_agent_read: ['  if (p.agent_id) return CONNECTOR_READ_TEXT(p.tool_name, null);\n', '  void 0;\n', 'hook-dispatch.mjs'],
  cn_named: ['  if (words.some((w) => namedIn(w, lastTyped(p)))) return null;\n', '  void 0;\n', 'hook-dispatch.mjs'],
  cn_drive_list: ["  if (name === 'list_recent_files') return DRIVE_LIST_TEXT;\n", '  void 0;\n', 'hook-dispatch.mjs'],
  cn_drive_full: ['    if (/fullText/i.test(q)) return DRIVE_FULLTEXT_TEXT;\n', '    void 0;\n', 'hook-dispatch.mjs'],
  cn_drive_and: ['    if (/\\bor\\b|\\bnot\\b|!=/i.test(bare)) return DRIVE_AND_TEXT;\n', '    void 0;\n', 'hook-dispatch.mjs'],
  cn_drive_scope: ['    if (parents.length && parents.every(known)) return null;\n', '    if (parents.length) return null;\n', 'hook-dispatch.mjs'],
  cn_drive_title: ['    if (titles.length && titles.every(named)) return null;\n', '    if (titles.length) return null;\n', 'hook-dispatch.mjs'],
  cn_drive_id: ['  if (id && !known(id)) return `Drive file ${id} is neither', '  if (false) return `Drive file ${id} is neither', 'hook-dispatch.mjs'],
  cn_drive_seen: ['(id.length >= 10 && seen.includes(id))', '(id.length >= 10)', 'hook-dispatch.mjs'],
  cn_drive_tools: ['tail.seenInResults(entries, /Google_Drive/)', 'tail.seenInResults(entries)', 'hook-dispatch.mjs'],
  cn_named_drive_pass: ["  ['drive', 'download_file_content'],\n", '', 'hook-dispatch.mjs'],
  cn_named_drive_refuse: ["  if (/drive/i.test(parts.server)) return driveRead(p, name);\n", "  if (/drive/i.test(parts.server) && name !== 'download_file_content') return driveRead(p, name);\n", 'hook-dispatch.mjs'],
  cn_named_other: ["  ['mail', 'download_gmail_attachment'],\n", '', 'hook-dispatch.mjs'],
  cn_named_server: ['tool === name && s.includes(part));\n', 'tool === name);\n', 'hook-dispatch.mjs'],
  lt_print: ["    if (!p.agent_id) { try { const limit = limitLine(p); if (limit) process.stdout.write(`${limit}\\n`); } catch { /* the message is answered without the line */ } }", '    if (false) { try { const limit = limitLine(p); if (limit) process.stdout.write(`${limit}\\n`); } catch { /* the message is answered without the line */ } }', 'hook-dispatch.mjs'],
  lt_reply: ["    if (e.message?.model !== '<synthetic>') { out = []; continue; }\n", "    if (e.message?.model !== '<synthetic>') continue;\n", 'hook-dispatch.mjs'],
  lt_due: ["'the entry names no reset' : `${californiaStamp(last.resetsAt)} California time`;", "'the entry names no reset' : `${californiaStamp(last.at)} California time`;", 'hook-dispatch.mjs'],
  lt_brief: ["e.agentId || e.message?.model === '<synthetic>' || !Array.isArray(e.message?.content)) return;\n    const key", "e.agentId || !Array.isArray(e.message?.content)) return;\n    const key", 'hook-dispatch.mjs'],
};
