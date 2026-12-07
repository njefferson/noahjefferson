// The cases and plants of stop-guard.mjs, hold 4 of the plan of 14 November. The shape is guard-cases/shape.mjs.
// The sentences for a feeling, a promise and a go-word are the ones the old stop guard's cases refused (commit 4ea3157).
import { join } from 'node:path';
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const words = (n) => Array.from({ length: n }, (_, i) => `w${i}`).join(' ');
const say = (text, extra = []) => ({ type: 'assistant', message: { role: 'assistant', content: [{ type: 'text', text }, ...extra] } });
const ask = { type: 'user', origin: { kind: 'human' }, message: { role: 'user', content: 'A plain message from the planted session.' } };
// The shape a live transcript records for a stop (measured 14 November 2026, no text copied): a harness user entry with isMeta, then a
// system entry of subtype stop_hook_summary whose hookErrors holds "[command hook N]: " and the refusing hook's error output.
const feedback = { type: 'user', isMeta: true, message: { role: 'user', content: 'Stop hook feedback: planted' } };
const summary = (errors) => ({ type: 'system', subtype: 'stop_hook_summary', hookCount: 3, hookErrors: errors, preventedContinuation: false, hookInfos: [{ command: 'command hook 1' }, { command: 'command hook 2' }] });
const ours = summary(['[command hook 2]: STOP REFUSED: this reply has 1 fault.\n- planted fault line']);
const theirs = summary(['[command hook 3]: There are 1 planted unpushed commits']);
const refusal = [feedback, ours];
// Runs the guard on a planted transcript; `entries` null means a path that holds nothing.
function run(h, dir, entries, payload = {}) {
  const path = entries ? h.transcript(entries) : join(h.tmp('sg-stop-'), 'absent.jsonl');
  return spawnSync('node', [join(dir, 'stop-guard.mjs')], { input: JSON.stringify({ session_id: 'planted-session', transcript_path: path, stop_hook_active: false, ...payload }), encoding: 'utf8', timeout: 30000 });
}
const reply = (h, dir, text) => run(h, dir, [ask, say(text)]);
const refused = (r, re) => r.status === 2 && re.test(r.stderr);
const STATE = 'State: finished';
const FABLE = 'claude-fable-planted';
const OPUS = 'claude-opus-planted';
// A launch of a background run as the record shows it: the call, then its result with the task id.
const launchResult = (id) => ({ type: 'user', message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: id, content: `Workflow launched in background. Task ID: ${id}. You will be notified.` }] } });
const launchOf = (id) => [say('Launching the run.', [{ type: 'tool_use', id, name: 'Workflow', input: { description: 'Run the planted steps' } }]), launchResult(id)];
// A call of a tool that schedules a later message, with its result.
const wakeOf = (id, tool = 'mcp__planted__send_later') => [say('Setting the wake.', [{ type: 'tool_use', id, name: tool, input: {} }]), { type: 'user', message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: id, content: 'Scheduled.' }] } }];
const noticeOf = (id) => ({ type: 'user', message: { role: 'user', content: `<task-notification>\n<task-id>${id}</task-id>\n<status>completed</status>\n</task-notification>` } });
// The entry a start of the session leaves in the record, by its source.
const startOf = (source) => ({ type: 'attachment', attachment: { type: 'hook_success', hookEvent: 'SessionStart', hookName: `SessionStart:${source}` } });
// A compaction as the record shows it: the boundary entry with its time, then the summary entry (2026-10-20 14:07 California time).
const boundary = { type: 'system', subtype: 'compact_boundary', timestamp: '2026-10-20T21:07:00Z' };
const compactSummary = { type: 'user', isCompactSummary: true, timestamp: '2026-10-20T21:07:01Z', message: { role: 'user', content: 'This session is being continued from a previous conversation. Summary: planted.' } };
// A read of a tool as the record shows it: the call of Bash, then its result, which is an error where the fourth value says so.
const readOf = (id, text, isError = false, command = 'git log') => [
  say('Reading.', [{ type: 'tool_use', id, name: 'Bash', input: { command } }]),
  { type: 'user', message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: id, content: text, ...(isError ? { is_error: true } : {}) }] } },
];
// A reply written by a model id, carried on the entry as given.
const replyBy = (h, dir, model, text) => run(h, dir, [ask, { type: 'assistant', message: { role: 'assistant', model, content: [{ type: 'text', text }] } }]);
// A refusal by a usage limit as the record shows it: an assistant entry with text, the model `<synthetic>`, `apiError` reading usage_limit_reached
// and the reset in seconds, computed from a date written out. `agent` gives it an agent id; `reset: false` leaves the reset out.
const LIMIT_AT = '2026-12-02T18:44:00Z';
const LIMIT_AT_LATER = '2026-12-02T19:30:00Z';
const LIMIT_LINE = 'A usage limit refused this thread from December 2, 10:44 California time, and it was due back at December 4, 08:00.';
const limitEntry = (stamp, o = {}) => ({
  type: 'assistant',
  timestamp: stamp,
  ...(o.agent ? { agentId: 'planted-agent' } : {}),
  message: { role: 'assistant', model: '<synthetic>', content: [{ type: 'text', text: 'planted limit words' }] },
  apiError: 'usage_limit_reached',
  apiErrorParams: { rate_limit_info: { status: 'rejected', ...(o.reset === false ? {} : { resetsAt: Date.parse('2026-12-04T16:00:00Z') / 1000 }), rateLimitType: 'five_hour' } },
});

export const cases = [
  {
    name: 'stop guard: no count sets the length of a reply, so 400 words with no other fault pass, and a feeling named only inside a fenced block is not refused',
    guards: ['stop_fence_set_aside'],
    run(m, dir, h) {
      // The planted replies end with a state line, so a reply of any length that has no other fault passes.
      const long = reply(h, dir, `${words(400)}\n\n${STATE}`);
      const edge = reply(h, dir, `${words(151)}\n\n${STATE}`);
      const fenced = reply(h, dir, `${words(20)}\n\n\`\`\`\nYou are clearly annoyed about this.\n${words(400)}\n\`\`\`\n\n${STATE}`);
      return h.assertAll([
        ['400 words with a state line pass', long.status === 0, long.status + long.stderr],
        ['151 words with a state line pass, with no count named', edge.status === 0 && !/words, past/.test(edge.stderr), edge.status + edge.stderr],
        ['a feeling named only inside a fence is not refused', fenced.status === 0, fenced.status + fenced.stderr],
      ]);
    },
  },
  {
    name: 'stop guard: a reply naming a feeling of the owner is refused and a plain sentence near it passes',
    guards: ['stop_feeling'],
    run(m, dir, h) {
      const sentences = ['I understand your frustration with the status page. The list now reads from the notes file.', 'You are clearly annoyed about this, and the record shows why.', 'The owner is upset by the stale page.'];
      const bad = sentences.map((s) => reply(h, dir, s));
      const plain = reply(h, dir, `The list now reads from the notes file, and the status page shows it.\n\n${STATE}`);
      const quoted = reply(h, dir, `The refusal said:\n\n\`\`\`\nI understand your frustration.\n\`\`\`\nThat is all it said.\n\n${STATE}`);
      return h.assertAll([
        ['each feeling sentence is refused as a feeling', bad.every((r) => refused(r, /names a feeling of the owner/)), bad.map((r) => r.status + r.stderr).join(' | ')],
        ['a plain sentence passes', plain.status === 0, plain.status + plain.stderr],
        ['the same words inside a fence pass', quoted.status === 0, quoted.status + quoted.stderr],
      ]);
    },
  },
  {
    name: 'stop guard: a reply promising conduct for a later turn is refused and a plain sentence near it passes',
    guards: ['stop_promise'],
    run(m, dir, h) {
      const sentences = ['The fence refused the read. From now on I will read the record first.', 'This will not happen again.', 'I promise the record is read.'];
      const bad = sentences.map((s) => reply(h, dir, s));
      const plain = reply(h, dir, `The fence refused the read, and the record was read first this time.\n\n${STATE}`);
      return h.assertAll([
        ['each promise is refused as a promise', bad.every((r) => refused(r, /promises conduct for a later turn/)), bad.map((r) => r.status + r.stderr).join(' | ')],
        ['a plain sentence passes', plain.status === 0, plain.status + plain.stderr],
      ]);
    },
  },
  {
    name: 'stop guard: a reply whose open line asks for a go-word is refused and a sentence that only names one passes',
    guards: ['stop_go_word'],
    run(m, dir, h) {
      const bad = ['Say go to continue.', 'You can type go when the step should be sent.', 'Please give approval so the plan can run.', 'Send a go-word and the step goes.'].map((s) => reply(h, dir, s));
      const plain = ['The go-word is a thing the owner gives.', 'The review gate holds the next step until a message carries a go-word.', 'Stopping here, then paused; you say go and the gate sends the step.'].map((s) => reply(h, dir, `${s}\n\n${STATE}`));
      const later = reply(h, dir, `The page lists the open steps.\n\nSay go to continue.\n\n${STATE}`);
      return h.assertAll([
        ['each ask is refused as a go-word ask', bad.every((r) => refused(r, /asks the owner for a go-word/)), bad.map((r) => r.status + r.stderr).join(' | ')],
        ['sentences that only name a go-word pass', plain.every((r) => r.status === 0), plain.map((r) => r.status + r.stderr).join(' | ')],
        ['an ask on a later line is not the open line and passes', later.status === 0, later.status + later.stderr],
      ]);
    },
  },
  {
    name: 'stop guard: every fault of one reply is listed together in one refusal, and the refusal does not print the reply',
    guards: ['stop_feeling', 'stop_promise', 'stop_go_word'],
    run(m, dir, h) {
      const r = reply(h, dir, `Say go to continue. I understand your frustration. This will not happen again. ${words(160)}\n\n${STATE}`);
      return h.assertAll([
        ['exit 2', r.status === 2, r.status],
        ['all three faults are named, and no count of words', /feeling of the owner/.test(r.stderr) && /promises conduct/.test(r.stderr) && /go-word/.test(r.stderr) && !/words, past/.test(r.stderr), r.stderr],
        ['the refusal counts three faults', /^STOP REFUSED: this reply has 3 faults\./.test(r.stderr), r.stderr],
        ['the refusal does not quote the reply', !/frustration|w100/.test(r.stderr), r.stderr],
      ]);
    },
  },
  {
    name: 'stop guard: a reply with no state line is refused and the refusal names the state line and gives its three forms',
    guards: ['stop_state_line'],
    run(m, dir, h) {
      const r = reply(h, dir, 'The list now reads from the notes file.');
      return h.assertAll([
        ['a reply with no state line is refused', r.status === 2, r.status + r.stderr],
        ['the refusal names the state line fault and its three forms', /^- its last line is not a state line\. .*State: finished.*State: paused.*State: running/m.test(r.stderr), r.stderr],
        ['it is the only fault, counted as one', /^STOP REFUSED: this reply has 1 fault\./.test(r.stderr), r.stderr],
      ]);
    },
  },
  {
    name: 'stop guard: a reply whose last line is State: finished passes',
    guards: ['stop_state_finished'],
    run(m, dir, h) {
      const r = reply(h, dir, 'The list now reads from the notes file.\n\nState: finished');
      return h.assertAll([['State: finished as the last line passes', r.status === 0, r.status + r.stderr]]);
    },
  },
  {
    name: 'stop guard: a reply whose last line is State: paused on something passes',
    guards: ['stop_state_paused'],
    run(m, dir, h) {
      const r = reply(h, dir, 'The list needs a key only a person can make.\n\nState: paused on the key');
      return h.assertAll([['State: paused as the last line passes', r.status === 0, r.status + r.stderr]]);
    },
  },
  {
    name: 'stop guard: a reply whose last line is State: running something passes, with blank lines after it',
    guards: ['stop_state_running'],
    run(m, dir, h) {
      const r = reply(h, dir, 'The check was started.\n\nState: running the check\n\n\n');
      return h.assertAll([['State: running as the last non-empty line passes', r.status === 0, r.status + r.stderr]]);
    },
  },
  {
    name: 'stop guard: a state line that is not the last line is refused, and a word other than finished, paused or running does not make one',
    guards: ['stop_state_last_line', 'stop_state_line'],
    run(m, dir, h) {
      const early = reply(h, dir, 'State: finished\n\nOne more line after it.');
      const other = reply(h, dir, 'The list was changed.\n\nState: done');
      return h.assertAll([
        ['a state line followed by another line is refused as a state-line fault', refused(early, /last line is not a state line/), early.status + early.stderr],
        ['State with another word is refused', refused(other, /last line is not a state line/), other.status + other.stderr],
      ]);
    },
  },
  {
    name: 'stop guard: a state line inside a fenced block does not count, and one before a fenced block still does',
    guards: ['stop_state_fence_inside', 'stop_fence_set_aside'],
    run(m, dir, h) {
      const inside = reply(h, dir, 'The list was changed.\n\n```\nState: finished\n```');
      const before = reply(h, dir, 'The list was changed.\n\nState: finished\n\n```\nsome output\n```');
      return h.assertAll([
        ['a state line only inside a fence is refused', refused(inside, /last line is not a state line/), inside.status + inside.stderr],
        ['a state line with a fence after it passes', before.status === 0, before.status + before.stderr],
      ]);
    },
  },
  {
    name: 'stop guard: the count of faults is right when the missing state line stands beside another fault',
    guards: ['stop_state_line', 'stop_promise'],
    run(m, dir, h) {
      const two = reply(h, dir, 'This will not happen again.');
      const one = reply(h, dir, `This will not happen again.\n\n${STATE}`);
      return h.assertAll([
        ['two faults are counted and both named', /^STOP REFUSED: this reply has 2 faults\./.test(two.stderr) && /promises conduct/.test(two.stderr) && /not a state line/.test(two.stderr), two.status + two.stderr],
        ['with the state line given, one fault is counted and the state line is not named', /^STOP REFUSED: this reply has 1 fault\./.test(one.stderr) && !/state line/.test(one.stderr), one.status + one.stderr],
      ]);
    },
  },
  {
    name: 'tier told: a reply written by a fable id whose state line names Fable and says no switch is wanted passes',
    guards: [],
    run(m, dir, h) {
      const r = replyBy(h, dir, FABLE, 'The list now reads from the notes file.\n\nState: finished. This thread is on Fable and no switch is wanted.');
      return h.assertAll([['a state line naming the tier and no switch passes', r.status === 0, r.status + r.stderr]]);
    },
  },
  {
    name: 'tier told: a reply written by a fable id with the bare state line is refused, and the refusal names the fault and the family',
    guards: ['stop_tier_told'],
    run(m, dir, h) {
      const r = replyBy(h, dir, FABLE, 'The list now reads from the notes file.\n\nState: finished.');
      return h.assertAll([
        ['the bare state line is refused', r.status === 2, r.status + r.stderr],
        ['the refusal holds the fault and the family', /its state line does not tell the tier/.test(r.stderr) && /fable/i.test(r.stderr), r.stderr],
        ['the refusal gives a line to use', /State: finished\. This thread is on fable and no switch is wanted\./.test(r.stderr), r.stderr],
        ['it is the only fault', /^STOP REFUSED: this reply has 1 fault\./.test(r.stderr), r.stderr],
      ]);
    },
  },
  {
    name: 'tier told: a reply written by a fable id whose state line names only Opus is refused',
    guards: ['stop_tier_told'],
    run(m, dir, h) {
      const r = replyBy(h, dir, FABLE, 'The list now reads from the notes file.\n\nState: finished. This thread is on Opus and no switch is wanted.');
      return h.assertAll([['a state line naming another tier is refused', refused(r, /its state line does not tell the tier/), r.status + r.stderr]]);
    },
  },
  {
    name: 'tier told: a state line that wants a switch to another tier passes, and the same line from a reply written by that tier is refused',
    guards: ['stop_tier_told'],
    run(m, dir, h) {
      const line = 'State: paused. This thread is on Opus and a switch to Fable is wanted now.';
      const ok = replyBy(h, dir, OPUS, `A page is to be drawn.\n\n${line}`);
      const own = replyBy(h, dir, FABLE, `A page is to be drawn.\n\n${line}`);
      const none = replyBy(h, dir, OPUS, 'A page is to be drawn.\n\nState: paused. This thread is on Opus.');
      return h.assertAll([
        ['a switch to a named other tier passes', ok.status === 0, ok.status + ok.stderr],
        ['the same line from the fable id is refused', refused(own, /its state line does not tell the tier/), own.status + own.stderr],
        ['a line with the tier and neither no switch nor a switch to a tier is refused', refused(none, /its state line does not tell the tier/), none.status + none.stderr],
      ]);
    },
  },
  {
    name: 'tier told: a reply whose entry carries no model is not judged for the tier and is still refused for a missing state line',
    guards: [],
    run(m, dir, h) {
      const fine = reply(h, dir, 'The list was changed.\n\nState: finished.');
      const missing = reply(h, dir, 'The list was changed.');
      const empty = replyBy(h, dir, '', 'The list was changed.\n\nState: finished.');
      const synthetic = replyBy(h, dir, '<synthetic>', 'The list was changed.\n\nState: finished.');
      return h.assertAll([
        ['no model, a state line, passes', fine.status === 0, fine.status + fine.stderr],
        ['no model, no state line, is refused for the state line', refused(missing, /last line is not a state line/) && !/does not tell the tier/.test(missing.stderr), missing.status + missing.stderr],
        ['an empty id is not judged', empty.status === 0, empty.status + empty.stderr],
        ['a synthetic id is not judged', synthetic.status === 0, synthetic.status + synthetic.stderr],
      ]);
    },
  },
  {
    name: 'tier told: a reply with no state line written by a fable id is refused with one fault, the missing state line',
    guards: [],
    run(m, dir, h) {
      const r = replyBy(h, dir, FABLE, 'The list was changed.');
      return h.assertAll([
        ['refused', r.status === 2, r.status + r.stderr],
        ['one fault', /^STOP REFUSED: this reply has 1 fault\./.test(r.stderr), r.stderr],
        ['the fault is the missing state line and not the tier', /last line is not a state line/.test(r.stderr) && !/does not tell the tier/.test(r.stderr), r.stderr],
      ]);
    },
  },
  {
    name: 'stop guard: an agent\'s stop passes whatever its reply says',
    guards: ['stop_agent'],
    run(m, dir, h) {
      const r = run(h, dir, [ask, say(words(300))], { agent_id: 'planted-agent' });
      return h.assertAll([['an agent\'s stop passes', r.status === 0, r.status + r.stderr]]);
    },
  },
  {
    name: 'stop guard: a turn that ended with a tool call has nothing to judge and passes',
    guards: ['stop_tool_call'],
    run(m, dir, h) {
      const call = { type: 'tool_use', id: 'planted-call', name: 'ExitPlanMode', input: {} };
      const r = run(h, dir, [ask, say(words(300), [call])]);
      const bare = run(h, dir, [ask, { type: 'assistant', message: { role: 'assistant', content: [call] } }]);
      return h.assertAll([
        ['a long text ending in a tool call passes', r.status === 0, r.status + r.stderr],
        ['a tool call with no text passes', bare.status === 0, bare.status + bare.stderr],
      ]);
    },
  },
  {
    name: 'stop guard: it refuses at most twice in one chain of stops, and the third stop passes with one line saying so',
    guards: ['stop_chain_cap', 'stop_own_refusals', 'stop_chain_owner'],
    run(m, dir, h) {
      const first = run(h, dir, [ask, say(words(200))]);
      const second = run(h, dir, [ask, say(words(200)), ...refusal, say(words(200))], { stop_hook_active: true });
      const third = run(h, dir, [ask, say(words(200)), ...refusal, say(words(200)), ...refusal, say(words(200))], { stop_hook_active: true });
      const noFlag = run(h, dir, [ask, say(words(200)), ...refusal, say(words(200)), ...refusal, say(words(200))]);
      // Another hook's refusals are not this guard's: two of them in the chain leave this guard free to refuse.
      const others = run(h, dir, [ask, say(words(200)), feedback, theirs, say(words(200)), feedback, theirs, say(words(200))], { stop_hook_active: true });
      // Two refusals of an earlier turn, then the owner wrote again: a new chain.
      const newTurn = run(h, dir, [ask, say(words(200)), ...refusal, say(words(200)), ...refusal, ask, say(words(200))]);
      return h.assertAll([
        ['the first stop is refused', first.status === 2, first.status + first.stderr],
        ['the second stop is refused', second.status === 2, second.status + second.stderr],
        ['the third stop passes and says why in one line', third.status === 0 && /^STOP PASSED: .*\n$/.test(third.stderr), third.status + third.stderr],
        ['two refusals with stop_hook_active absent pass too', noFlag.status === 0, noFlag.status + noFlag.stderr],
        ['another hook\'s two refusals are not counted, so this guard still refuses', others.status === 2, others.status + others.stderr],
        ['an owner message starts a new chain', newTurn.status === 2, newTurn.status + newTurn.stderr],
      ]);
    },
  },
  {
    name: 'stop guard: every refusal ends with the Why sentence, in plain English',
    guards: ['stop_why'],
    run(m, dir, h) {
      const rs = ['The list was changed.', 'This will not happen again.', 'Say go to continue.', 'I understand your frustration.'].map((t) => reply(h, dir, t));
      const why = 'Why: the reader wants the end result, not what was done or how, and must be able to tell at once whether the work is finished, paused on something, or still running. A feeling is not the session\'s to name, a promise is words about a later turn, and a go-word is for the one who types it to give.';
      return h.assertAll([
        ['each refusal ends with the Why sentence as its last line', rs.every((r) => r.status === 2 && r.stderr.trimEnd().split('\n').pop() === why), rs.map((r) => r.stderr).join(' | ')],
      ]);
    },
  },
  {
    name: 'stop guard: a transcript that cannot be read passes, and so does input that is not a payload',
    guards: ['stop_unreadable'],
    run(m, dir, h) {
      const absent = run(h, dir, null);
      const junk = spawnSync('node', [join(dir, 'stop-guard.mjs')], { input: 'not json', encoding: 'utf8', timeout: 30000 });
      return h.assertAll([
        ['a missing transcript passes', absent.status === 0, absent.status + absent.stderr],
        ['input that is not JSON passes', junk.status === 0, junk.status + junk.stderr],
      ]);
    },
  },
  {
    name: 'stop guard shim: with the dispatcher wired in the user settings the shim runs nothing, so a refusal prints once; with none wired, or no settings file, it runs the guard and the refusal comes back',
    guards: ['stop_shim_stands_aside'],
    run(m, dir, h) {
      const root = h.tmp('sg-shim-');
      const proj = join(root, 'noahjefferson');
      mkdirSync(proj, { recursive: true });
      const log = join(root, 'runs.txt');
      writeFileSync(join(proj, 'stop-guard.mjs'), `import { appendFileSync } from 'node:fs';\nappendFileSync(${JSON.stringify(log)}, 'run\\n');\nprocess.stderr.write('planted shim refusal\\n');\nprocess.exit(2);\n`);
      const wired = join(root, 'wired.json');
      const bare = join(root, 'bare.json');
      writeFileSync(wired, JSON.stringify({ hooks: { Stop: [{ matcher: '', hooks: [{ type: 'command', command: 'node "/planted/hook-dispatch.mjs" Stop' }] }] } }));
      writeFileSync(bare, JSON.stringify({ hooks: {} }));
      const shim = existsSync(join(dir, '.claude', 'hooks', 'stop-guard.sh')) ? join(dir, '.claude', 'hooks', 'stop-guard.sh') : join(h.HERE, '.claude', 'hooks', 'stop-guard.sh');
      const runs = () => (existsSync(log) ? readFileSync(log, 'utf8').split('\n').filter(Boolean).length : 0);
      const go = (settings) => spawnSync('bash', [shim], { input: '{}', encoding: 'utf8', timeout: 30000, env: { ...process.env, CLAUDE_PROJECT_DIR: proj, HOOK_DISPATCH_SETTINGS_FILE: settings } });
      const stood = go(wired);
      const afterWired = runs();
      const alone = go(bare);
      const afterBare = runs();
      const missing = go(join(root, 'absent.json'));
      const afterMissing = runs();
      return h.assertAll([
        ['with the dispatcher wired the shim exits 0, prints nothing and runs the guard no time', stood.status === 0 && stood.stderr === '' && afterWired === 0, stood.status + stood.stderr + afterWired],
        ['with no dispatcher in the settings the shim runs the guard once and the refusal comes back', refused(alone, /planted shim refusal/) && afterBare - afterWired === 1, alone.status + alone.stderr + (afterBare - afterWired)],
        ['with no settings file the shim still runs the guard once', refused(missing, /planted shim refusal/) && afterMissing - afterBare === 1, missing.status + missing.stderr + (afterMissing - afterBare)],
      ]);
    },
  },
  {
    name: 'wake: a reply made while one run is out with no scheduling call after its launch is refused with the words, a call of a send_later tool after the launch lets it pass, and so do the words no wake can be set here in the state line',
    guards: ['wake_fault'],
    run(m, dir, h) {
      const end = 'The run is going.\n\nState: running the planted run.';
      const bare = run(h, dir, [ask, ...launchOf('run-one'), say(end)]);
      const woken = run(h, dir, [ask, ...launchOf('run-one'), ...wakeOf('wake-one'), say(end)]);
      const sameMessage = run(h, dir, [ask, say('Launching and waking.', [{ type: 'tool_use', id: 'run-one', name: 'Workflow', input: {} }, { type: 'tool_use', id: 'wake-two', name: 'mcp__planted__send_later', input: {} }]), launchResult('run-one'), say(end)]);
      const said = run(h, dir, [ask, ...launchOf('run-one'), say('The run is going.\n\nState: running the planted run, and no wake can be set here.')]);
      const other = run(h, dir, [ask, ...launchOf('run-one'), ...wakeOf('wake-three', 'CronCreate'), say(end)]);
      return h.assertAll([
        ['a reply with a launch and no scheduling call is refused with the words that open its run has no wake', refused(bare, /^- its run has no wake\. 1 run is out/m), bare.status + bare.stderr],
        ['the words say to set one wake at the priced time, that it is not removed, and what lifts it', /wake at the run's priced time/.test(bare.stderr) && /do not remove it/.test(bare.stderr) && /no wake can be set here/.test(bare.stderr), bare.stderr],
        ['it is the only fault', /^STOP REFUSED: this reply has 1 fault\./.test(bare.stderr), bare.stderr],
        ['a call of a send_later tool after the launch lets the reply pass', woken.status === 0, woken.status + woken.stderr],
        ['a scheduling call made with the launch in the same message lets it pass', sameMessage.status === 0, sameMessage.status + sameMessage.stderr],
        ['a CronCreate call after the launch lets it pass', other.status === 0, other.status + other.stderr],
        ['the words no wake can be set here in the state line let it pass', said.status === 0, said.status + said.stderr],
      ]);
    },
  },
  {
    name: 'wake: a scheduling call made only before the launch does not count and the reply is refused, and with the launch\'s notice in the record the fault is not judged',
    guards: ['wake_before'],
    run(m, dir, h) {
      const end = 'The run is going.\n\nState: running the planted run.';
      const before = run(h, dir, [ask, ...wakeOf('wake-early'), ...launchOf('run-one'), say(end)]);
      const back = run(h, dir, [ask, ...launchOf('run-one'), noticeOf('run-one'), say(end)]);
      const noticeFirst = run(h, dir, [ask, noticeOf('run-one'), ...launchOf('run-one'), say(end)]);
      return h.assertAll([
        ['a scheduling call before the launch is refused', refused(before, /its run has no wake\./), before.status + before.stderr],
        ['with the launch\'s notice after it the fault is not judged', back.status === 0, back.status + back.stderr],
        ['a notice that came before the launch ends nothing', refused(noticeFirst, /its run has no wake\./), noticeFirst.status + noticeFirst.stderr],
      ]);
    },
  },
  {
    name: 'wake: with the entry of a start whose hook name is SessionStart:resume after the launch a restart ended the run and the fault is not judged, a compaction ends none, and an agent\'s launch alone is no run for it',
    guards: ['wake_fault'],
    run(m, dir, h) {
      const end = 'The run is going.\n\nState: running the planted run.';
      const resumed = run(h, dir, [ask, ...launchOf('run-one'), startOf('resume'), say(end)]);
      const started = run(h, dir, [ask, ...launchOf('run-one'), startOf('startup'), say(end)]);
      const compacted = run(h, dir, [ask, ...launchOf('run-one'), startOf('compact'), say(end)]);
      const agent = run(h, dir, [ask, say('Sending an agent.', [{ type: 'tool_use', id: 'ag-call', name: 'Agent', input: {} }]), { type: 'user', message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: 'ag-call', content: 'Async agent launched. agentId: ag-planted (working in the background). You will be notified.' }] } }, say(end)]);
      return h.assertAll([
        ['a resume start after the launch ends the run: not judged', resumed.status === 0, resumed.status + resumed.stderr],
        ['a startup start after the launch ends the run: not judged', started.status === 0, started.status + started.stderr],
        ['a start whose source is a compaction ends none: refused', refused(compacted, /its run has no wake\./), compacted.status + compacted.stderr],
        ['an agent\'s launch alone is no run for this fault', agent.status === 0, agent.status + agent.stderr],
      ]);
    },
  },
  {
    name: 'wake: on four planted records, of no launch, of one launch with its notice, of one with none, and of one with none and a later start of source resume, the stop guard\'s own reading and runsOut give the same count',
    guards: ['wake_fault'],
    async run(m, dir, h) {
      const mod = await import(`${pathToFileURL(join(dir, 'hook-dispatch.mjs')).href}?v=${Math.random()}`);
      const end = say('The run is going.\n\nState: running the planted run.');
      const records = [[ask], [ask, ...launchOf('run-one'), noticeOf('run-one')], [ask, ...launchOf('run-one')], [ask, ...launchOf('run-one'), startOf('resume')]];
      const seen = records.map((rec) => {
        const r = run(h, dir, [...rec, end]);
        const n = /- its run has no wake\. (\d+) runs? (?:is|are) out/.exec(r.stderr);
        return { guard: r.status === 2 && n ? Number(n[1]) : 0, dispatcher: mod.runsOut(rec) };
      });
      return h.assertAll([
        ['the four counts of the dispatcher are 0, 0, 1 and 0', seen.map((s) => s.dispatcher).join(',') === '0,0,1,0', JSON.stringify(seen)],
        ['the stop guard gives the same four counts', seen.every((s) => s.guard === s.dispatcher), JSON.stringify(seen)],
      ]);
    },
  },
  {
    name: 'last catch a: the first reply after a compaction is refused for a first line that does not say so and when, with the line to use in California time, and passes with the line, with no compaction, and once the compaction was said',
    guards: ['last_catch_compaction', 'last_catch_refused_reply'],
    run(m, dir, h) {
      const plain = 'The list was changed.\n\nState: finished';
      const said = `Compacted at 14:07 California time. The list was changed.\n\n${STATE}`;
      const bare = run(h, dir, [ask, say('An earlier reply.\n\nState: finished'), boundary, compactSummary, ask, say(plain)]);
      const withLine = run(h, dir, [ask, say('An earlier reply.\n\nState: finished'), boundary, compactSummary, ask, say(said)]);
      const none = run(h, dir, [ask, say('An earlier reply.\n\nState: finished'), ask, say(plain)]);
      const noReplyBefore = run(h, dir, [ask, boundary, compactSummary, say(plain)]);
      const sayThenPlain = run(h, dir, [ask, boundary, compactSummary, say(said), ask, say(plain)]);
      const followUpBare = run(h, dir, [ask, boundary, compactSummary, say(plain), feedback, ours, say(plain)], { stop_hook_active: true });
      const followUpLine = run(h, dir, [ask, boundary, compactSummary, say(plain), feedback, ours, say(said)], { stop_hook_active: true });
      return h.assertAll([
        ['a reply with no line after a compaction is refused with the line to use', refused(bare, /^- its first line does not say that the session was compacted and when\./m) && /Compacted at 14:07 California time\./.test(bare.stderr), bare.status + bare.stderr],
        ['it is the only fault', /^STOP REFUSED: this reply has 1 fault\./.test(bare.stderr), bare.stderr],
        ['a first line with a word opening compact and a time passes', withLine.status === 0, withLine.status + withLine.stderr],
        ['no compaction in the record passes', none.status === 0, none.status + none.stderr],
        ['a compaction with no reply before it is judged from the start of the record', refused(noReplyBefore, /did not say|does not say that the session was compacted/), noReplyBefore.status + noReplyBefore.stderr],
        ['once the compaction was said the next reply is not asked again', sayThenPlain.status === 0, sayThenPlain.status + sayThenPlain.stderr],
        ['the follow-up of a refusal that does not carry the line is refused again', refused(followUpBare, /does not say that the session was compacted/), followUpBare.status + followUpBare.stderr],
        ['the follow-up that carries the line passes', followUpLine.status === 0, followUpLine.status + followUpLine.stderr],
      ]);
    },
  },
  {
    name: 'last catch a: a statement of state with no tool result in the turn is refused naming the sentence, and a read in the turn, a question, a condition, and I think with the check offered pass',
    guards: ['last_catch_claim', 'last_catch_read', 'last_catch_think', 'last_catch_error_read'],
    run(m, dir, h) {
      const claim = 'The planted agent has finished.';
      const bad = reply(h, dir, `${claim}\n\n${STATE}`);
      const afterRead = run(h, dir, [ask, ...readOf('read-one', 'planted output'), say(`${claim}\n\n${STATE}`)]);
      const errorOnly = run(h, dir, [ask, ...readOf('read-two', 'fatal: planted failure', true), say(`${claim}\n\n${STATE}`)]);
      const lastTurn = run(h, dir, [ask, ...readOf('read-three', 'planted output'), ask, say(`${claim}\n\n${STATE}`)]);
      const think = reply(h, dir, `I think the planted agent has finished. Shall I read its record to check?\n\n${STATE}`);
      const thinkAlone = reply(h, dir, `I think the planted agent has finished.\n\n${STATE}`);
      const question = reply(h, dir, `Has the planted workflow finished? Its log is the place to look.\n\n${STATE}`);
      const condition = reply(h, dir, `Once the push lands, the deploy follows it.\n\n${STATE}`);
      const fenced = reply(h, dir, `The list was changed.\n\n\`\`\`\n${claim}\n\`\`\`\n\n${STATE}`);
      const check = reply(h, dir, `The check is green.\n\n${STATE}`);
      return h.assertAll([
        ['a remembered state is refused and the sentence is named', refused(bad, /^- it says what state something is in, and no tool result came back this turn: "The planted agent has finished\."/m), bad.status + bad.stderr],
        ['it is the only fault', /^STOP REFUSED: this reply has 1 fault\./.test(bad.stderr), bad.stderr],
        ['a result of a tool in the turn lets it pass', afterRead.status === 0, afterRead.status + afterRead.stderr],
        ['a result that is an error read nothing, so it is refused', refused(errorOnly, /no tool result came back/), errorOnly.status + errorOnly.stderr],
        ['a read in an earlier turn does not count', refused(lastTurn, /no tool result came back/), lastTurn.status + lastTurn.stderr],
        ['I think with an offer to run the check passes', think.status === 0, think.status + think.stderr],
        ['I think with no offer is refused', refused(thinkAlone, /no tool result came back/), thinkAlone.status + thinkAlone.stderr],
        ['a question passes', question.status === 0, question.status + question.stderr],
        ['a condition passes', condition.status === 0, condition.status + condition.stderr],
        ['the same words inside a fenced block pass', fenced.status === 0, fenced.status + fenced.stderr],
        ['a check said to be green is a statement of state', refused(check, /no tool result came back/), check.status + check.stderr],
      ]);
    },
  },
  {
    name: 'last catch a: a time of day with no read of the clock in the turn is refused, and a call of date, a tool result that holds the same time, and the compaction line pass',
    guards: ['last_catch_clock', 'last_catch_clock_read', 'last_catch_compaction'],
    run(m, dir, h) {
      const text = `The page was drawn at 10:42.\n\n${STATE}`;
      const bad = reply(h, dir, text);
      const dated = run(h, dir, [ask, ...readOf('date-one', 'Wed Oct 21 10:42:11 PDT 2026', false, 'date'), say(text)]);
      const heldInResult = run(h, dir, [ask, ...readOf('read-one', 'built at 10:42 by the planted run'), say(text)]);
      const otherTime = run(h, dir, [ask, ...readOf('read-two', 'built at 09:15 by the planted run'), say(text)]);
      const failedDate = run(h, dir, [ask, ...readOf('date-two', 'date: planted failure', true, 'date'), say(text)]);
      const notDate = run(h, dir, [ask, ...readOf('read-three', 'planted output', false, 'git log --date=short'), say(text)]);
      const line = run(h, dir, [ask, say('An earlier reply.\n\nState: finished'), boundary, compactSummary, ask, say(`Compacted at 14:07 California time. The list was changed.\n\n${STATE}`)]);
      const noTime = reply(h, dir, `The list was changed in 3 steps, ratio 25:61.\n\n${STATE}`);
      return h.assertAll([
        ['a time with no read of the clock is refused with the time named', refused(bad, /^- it gives a time of day \(10:42\) with no read of the clock this turn\./m), bad.status + bad.stderr],
        ['it is the only fault', /^STOP REFUSED: this reply has 1 fault\./.test(bad.stderr), bad.stderr],
        ['a call of date in the turn lets it pass', dated.status === 0, dated.status + dated.stderr],
        ['a result of a tool in the turn that holds the same time lets it pass', heldInResult.status === 0, heldInResult.status + heldInResult.stderr],
        ['a result that holds another time is refused', refused(otherTime, /time of day \(10:42\)/), otherTime.status + otherTime.stderr],
        ['a call of date whose result was an error read nothing', refused(failedDate, /time of day/), failedDate.status + failedDate.stderr],
        ['a command that only names a date option is no read of the clock', refused(notDate, /time of day/), notDate.status + notDate.stderr],
        ['the compaction line is no time to be read', line.status === 0, line.status + line.stderr],
        ['digits that are no time of day pass', noTime.status === 0, noTime.status + noTime.stderr],
      ]);
    },
  },
  {
    name: 'last catch a: a reply that hands its reader a step or a setting is refused, and a paragraph in the form of a need, and a report that only names a setting, pass',
    guards: ['last_catch_handed', 'last_catch_need'],
    run(m, dir, h) {
      const bad = reply(h, dir, `Open the settings page and paste the key.\n\n${STATE}`);
      const script = reply(h, dir, `Please edit the setup script.\n\n${STATE}`);
      const need = reply(h, dir, `The planted key needs the reader: open the settings page and paste it.\n\n${STATE}`);
      const mention = reply(h, dir, `The settings page was rebuilt in the earlier round.\n\n${STATE}`);
      const second = reply(h, dir, `The list was changed.\n\nOpen the settings page and paste the key.\n\nThe key needs the reader.\n\n${STATE}`);
      return h.assertAll([
        ['a step handed over is refused and the phrase is named', refused(bad, /^- it hands its reader a step or sends its reader to a setting \("settings page"\)\./m), bad.status + bad.stderr],
        ['it is the only fault', /^STOP REFUSED: this reply has 1 fault\./.test(bad.stderr), bad.stderr],
        ['a setup script to edit is refused', refused(script, /hands its reader a step/), script.status + script.stderr],
        ['a paragraph with a word of need passes', need.status === 0, need.status + need.stderr],
        ['a report that only names a setting passes', mention.status === 0, mention.status + mention.stderr],
        ['a need in another paragraph does not excuse the step in this one', refused(second, /hands its reader a step/), second.status + second.stderr],
      ]);
    },
  },
  {
    name: 'last catch a: a reply that says the work waits on its reader, that its reader owes something, or that nothing is open while paused is refused, and a denied wait, a nothing owed and a pause named pass',
    guards: ['last_catch_owing', 'last_catch_denial', 'last_catch_pause_named'],
    run(m, dir, h) {
      const waits = reply(h, dir, `The planted work is waiting on you.\n\n${STATE}`);
      const owes = reply(h, dir, `You owe the planted answer.\n\n${STATE}`);
      const reason = reply(h, dir, `The run stopped because you did not answer.\n\n${STATE}`);
      const denied = reply(h, dir, `Nothing is waiting on you.\n\n${STATE}`);
      const noWork = reply(h, dir, `No work is waiting on you.\n\n${STATE}`);
      const never = reply(h, dir, `The work is never waiting on you.\n\n${STATE}`);
      const owesNothing = reply(h, dir, `You owe nothing here.\n\n${STATE}`);
      const named = reply(h, dir, 'The planted work is waiting on you.\n\nState: paused on the planted key');
      const emptyPause = reply(h, dir, 'The list was changed.\n\nOpen for you: nothing.\n\nState: paused on the planted key');
      const pendingNothing = reply(h, dir, 'The list was changed.\n\nState: paused, pending nothing');
      const plain = reply(h, dir, 'The list was changed.\n\nState: paused on the planted key');
      return h.assertAll([
        ['a work said to wait on its reader is refused', refused(waits, /^- it says the work waits on its reader or that its reader owes something \("waiting on you"\)\./m), waits.status + waits.stderr],
        ['it is the only fault', /^STOP REFUSED: this reply has 1 fault\./.test(waits.stderr), waits.stderr],
        ['an owed answer is refused', refused(owes, /its reader owes something/), owes.status + owes.stderr],
        ['a stop said to be because of the reader is refused', refused(reason, /its reader owes something/), reason.status + reason.stderr],
        ['nothing is waiting passes', denied.status === 0, denied.status + denied.stderr],
        ['no work is waiting passes', noWork.status === 0, noWork.status + noWork.stderr],
        ['never waiting passes', never.status === 0, never.status + never.stderr],
        ['you owe nothing passes', owesNothing.status === 0, owesNothing.status + owesNothing.stderr],
        ['a state line that names what the pause is on lifts the wording of a wait', named.status === 0, named.status + named.stderr],
        ['an open line that says nothing while paused is refused', refused(emptyPause, /^- it says nothing is open while its state line says paused\./m), emptyPause.status + emptyPause.stderr],
        ['a paused state pending nothing is refused', refused(pendingNothing, /nothing is open while its state line says paused/), pendingNothing.status + pendingNothing.stderr],
        ['a pause that names what it is on passes', plain.status === 0, plain.status + plain.stderr],
      ]);
    },
  },
  {
    name: 'last catch b: a reply that asks its reader for the next work is refused with the phrase named, and a reply that names the next piece itself, or holds the words inside a fenced block, passes',
    guards: ['last_catch_next'],
    run(m, dir, h) {
      const asksThing = reply(h, dir, `Send the next thing you want built and I will plan it.\n\n${STATE}`);
      const asksWhat = reply(h, dir, `What should I build next?\n\n${STATE}`);
      const named = reply(h, dir, `The ranked list names the next piece, and its first item is the integration.\n\n${STATE}`);
      const fenced = reply(h, dir, `The refusal said:\n\n\`\`\`\nSend the next thing you want built.\n\`\`\`\n\n${STATE}`);
      return h.assertAll([
        ['a request for the next thing is refused and the phrase is named', refused(asksThing, /^- it asks its reader what to work on next \("Send the next thing"\)\./m), asksThing.status + asksThing.stderr],
        ['it is the only fault', /^STOP REFUSED: this reply has 1 fault\./.test(asksThing.stderr), asksThing.stderr],
        ['a question of what to build next is refused', refused(asksWhat, /what to work on next/), asksWhat.status + asksWhat.stderr],
        ['a reply that names the next piece passes', named.status === 0, named.status + named.stderr],
        ['the same words inside a fenced block pass', fenced.status === 0, fenced.status + fenced.stderr],
      ]);
    },
  },
  {
    name: 'last catch b: four bold lead-ins in a row, or three bold headers, are refused, and three lead-ins, plain prose and the same shapes inside a fenced block pass',
    guards: ['last_catch_bold_run', 'last_catch_bold_headers'],
    run(m, dir, h) {
      const lead = ['**One.** a first claim about the fence.', '**Two.** a second claim about the guard.', '**Three.** a third claim about the suite.', '**Four.** a fourth claim about the plants.'];
      const head = ['**One**\nA first claim about the fence.', '**Two**\nA second claim about the guard.', '**Three**\nA third claim about the suite.'];
      const four = reply(h, dir, `${lead.join('\n\n')}\n\n${STATE}`);
      const three = reply(h, dir, `${lead.slice(0, 3).join('\n\n')}\n\n${STATE}`);
      const broken = reply(h, dir, `${lead[0]}\n\n${lead[1]}\n\nA plain paragraph between them.\n\n${lead[2]}\n\n${lead[3]}\n\n${STATE}`);
      const headers = reply(h, dir, `${head.join('\n\n')}\n\n${STATE}`);
      const twoHeaders = reply(h, dir, `${head.slice(0, 2).join('\n\n')}\n\n${STATE}`);
      const plain = reply(h, dir, `The fence gained a check, and the guard gained a test.\n\n${STATE}`);
      const fenced = reply(h, dir, `The sample:\n\n\`\`\`\n${lead.join('\n\n')}\n\`\`\`\n\n${STATE}`);
      return h.assertAll([
        ['four lead-ins in a row are refused with the count', refused(four, /^- it opens 4 paragraphs in a row with a bold lead-in\./m), four.status + four.stderr],
        ['it is the only fault', /^STOP REFUSED: this reply has 1 fault\./.test(four.stderr), four.stderr],
        ['three lead-ins pass', three.status === 0, three.status + three.stderr],
        ['a plain paragraph between breaks the run and the reply passes', broken.status === 0, broken.status + broken.stderr],
        ['three bold headers are refused with the count', refused(headers, /^- it is sectioned under 3 bold headers\./m), headers.status + headers.stderr],
        ['two bold headers pass', twoHeaders.status === 0, twoHeaders.status + twoHeaders.stderr],
        ['plain prose passes', plain.status === 0, plain.status + plain.stderr],
        ['the same shapes inside a fenced block pass', fenced.status === 0, fenced.status + fenced.stderr],
      ]);
    },
  },
  {
    name: 'last catch b: three hostnames on one prose line, or two on one line inside a fenced block, are refused, and one host to a line in one fenced block, two on a prose line and three file names pass',
    guards: ['last_catch_host', 'last_catch_host_fence'],
    run(m, dir, h) {
      const prose = reply(h, dir, `The three hosts are alpha.example.com, beta.example.org and gamma.example.net today.\n\n${STATE}`);
      const fencedTwo = reply(h, dir, `The pair:\n\n\`\`\`\nalpha.example.com beta.example.org\n\`\`\`\n\n${STATE}`);
      const fencedOne = reply(h, dir, `The three hosts, one to a line.\n\n\`\`\`\nalpha.example.com\nbeta.example.org\ngamma.example.net\n\`\`\`\n\n${STATE}`);
      const proseTwo = reply(h, dir, `The pair are alpha.example.com and beta.example.org today.\n\n${STATE}`);
      const files = reply(h, dir, `The edits touch stop-guard.mjs, reply-guard.mjs and report.mjs in the repository.\n\n${STATE}`);
      return h.assertAll([
        ['three hostnames in prose are refused with the count', refused(prose, /^- it puts 3 hostnames on one line of prose \(/m), prose.status + prose.stderr],
        ['it is the only fault', /^STOP REFUSED: this reply has 1 fault\./.test(prose.stderr), prose.stderr],
        ['two hostnames on a line inside a fenced block are refused', refused(fencedTwo, /^- it puts 2 hostnames on one line inside a fenced block \(/m), fencedTwo.status + fencedTwo.stderr],
        ['the refusal says one host to a line in one fenced block lifts it', /one host to a line in one fenced block/.test(prose.stderr), prose.stderr],
        ['one host to a line in one fenced block passes', fencedOne.status === 0, fencedOne.status + fencedOne.stderr],
        ['two hostnames on a prose line pass', proseTwo.status === 0, proseTwo.status + proseTwo.stderr],
        ['three file names pass', files.status === 0, files.status + files.stderr],
      ]);
    },
  },
  {
    name: 'last catch b: a recommended option that sits under other text, in a nested list or in a second list is refused, and a choice that opens the reply, a list with no marker and a reply with no choice pass',
    guards: ['last_catch_choice', 'last_catch_choice_once'],
    run(m, dir, h) {
      const choice = '1. (Recommended) Land the gates as they are built.\n2. Hold them for a second review.';
      const report = 'The first line says the list was changed.\nThe second line says the notes were changed.\nThe third line says the page was changed.';
      const state = 'State: paused on the answer to the choice above';
      const opens = reply(h, dir, `Open for you, one choice:\n${choice}\n\n${report}\n\n${state}`);
      const under = reply(h, dir, `${report}\n\nOpen for you:\n${choice}\n\n${state}`);
      const nested = reply(h, dir, `${report}\n\n1. Which comes first?\n   - Land now (recommended).\n   - Review first.\n\n${state}`);
      const twice = reply(h, dir, `Open for you:\n${choice}\n\n${report}\n\nThe same choice again:\n${choice}\n\n${state}`);
      const plainList = reply(h, dir, `${report}\n\nWhat changed:\n1. The list gained a line.\n2. The notes gained a line.\n\n${state}`);
      const none = reply(h, dir, `${report}\n\n${state}`);
      return h.assertAll([
        ['a choice that opens the reply passes', opens.status === 0, opens.status + opens.stderr],
        ['a choice under the report is refused with the option named', refused(under, /^- its choice is not the first thing in the reply \("1\. \(Recommended\) Land the gates/m), under.status + under.stderr],
        ['it is the only fault', /^STOP REFUSED: this reply has 1 fault\./.test(under.stderr), under.stderr],
        ['the refusal says putting the choice first lifts it', /Putting the choice first lifts this/.test(under.stderr), under.stderr],
        ['a marked option in a nested list below the report is refused', refused(nested, /choice is not the first thing/), nested.status + nested.stderr],
        ['a second marked list is refused', refused(twice, /choice is not the first thing/), twice.status + twice.stderr],
        ['a numbered list with no marker passes', plainList.status === 0, plainList.status + plainList.stderr],
        ['a reply with no choice passes', none.status === 0, none.status + none.stderr],
      ]);
    },
  },
  {
    name: 'limit said: a first reply after two refusals by a usage limit is refused where its first line does not hold the word limit and a time, with the line to use in California time from the first refusal and the newest reset, and passes where it does, with a time on a later line still refused',
    guards: ['ls_fault'],
    run(m, dir, h) {
      const earlier = say('An earlier reply.\n\nState: finished');
      const plain = 'The list was changed.\n\nState: finished';
      const said = `${LIMIT_LINE} The list was changed.\n\n${STATE}`;
      const bare = run(h, dir, [ask, earlier, limitEntry(LIMIT_AT), limitEntry(LIMIT_AT_LATER), ask, say(plain)]);
      const withLine = run(h, dir, [ask, earlier, limitEntry(LIMIT_AT), limitEntry(LIMIT_AT_LATER), ask, say(said)]);
      const none = run(h, dir, [ask, earlier, ask, say(plain)]);
      const laterTime = run(h, dir, [ask, earlier, limitEntry(LIMIT_AT), limitEntry(LIMIT_AT_LATER), ask, say(`${LIMIT_LINE}\n\nThe list was changed at 09:15.\n\n${STATE}`)]);
      const wordOnly = run(h, dir, [ask, earlier, limitEntry(LIMIT_AT), ask, say(`A usage limit refused this thread.\n\n${plain}`)]);
      return h.assertAll([
        ['a reply with no line after two refusals is refused with the words of the fault', refused(bare, /^- its first line does not say that a usage limit refused this thread and when\. The record shows 2 refusals by a usage limit/m), bare.status + bare.stderr],
        ['the refusal gives the line to use, with the first refusal and the newest reset in California time', bare.stderr.includes(`Open the reply with this line: ${LIMIT_LINE} A first line that holds the word limit and a time of day lifts this`), bare.stderr],
        ['it is the only fault', /^STOP REFUSED: this reply has 1 fault\./.test(bare.stderr), bare.stderr],
        ['a first line with the word limit and a time passes, and its times draw no refusal under the clock rule', withLine.status === 0, withLine.status + withLine.stderr],
        ['no refusal in the record passes', none.status === 0, none.status + none.stderr],
        ['a time of day on a later line is still refused under the clock rule', refused(laterTime, /time of day \(09:15\)/) && !/does not say that a usage limit/.test(laterTime.stderr), laterTime.status + laterTime.stderr],
        ['a first line with the word limit and no time is refused', refused(wordOnly, /does not say that a usage limit refused this thread/), wordOnly.status + wordOnly.stderr],
      ]);
    },
  },
  {
    name: 'limit said: a refusal entry that carries an agent id alone is not counted, and a refusal with no reset is counted with the line that ends after California time',
    guards: ['ls_agent', 'ls_fault'],
    run(m, dir, h) {
      const earlier = say('An earlier reply.\n\nState: finished');
      const plain = 'The list was changed.\n\nState: finished';
      const agentOnly = run(h, dir, [ask, earlier, limitEntry(LIMIT_AT, { agent: true }), ask, say(plain)]);
      const noReset = run(h, dir, [ask, earlier, limitEntry(LIMIT_AT, { reset: false }), ask, say(plain)]);
      const noResetSaid = run(h, dir, [ask, earlier, limitEntry(LIMIT_AT, { reset: false }), ask, say(`A usage limit refused this thread from December 2, 10:44 California time. The list was changed.\n\n${STATE}`)]);
      return h.assertAll([
        ['with an agent\'s refusal alone the fault is not judged', agentOnly.status === 0, agentOnly.status + agentOnly.stderr],
        ['a refusal with no reset is counted and refused', refused(noReset, /^- its first line does not say that a usage limit refused this thread and when\. The record shows 1 refusal by a usage limit/m), noReset.status + noReset.stderr],
        ['the line to use ends with a full stop after California time and names no due time', noReset.stderr.includes('this line: A usage limit refused this thread from December 2, 10:44 California time. A first line') && !/due back at/.test(noReset.stderr), noReset.stderr],
        ['that line passes', noResetSaid.status === 0, noResetSaid.status + noResetSaid.stderr],
      ]);
    },
  },
  {
    name: 'limit said: a compaction after the refusals, or before them, makes the first reply say both, and one first line that holds the word compacted, the word limit and a time passes both faults; an entry whose model reads synthetic is no reply before',
    guards: ['ls_synthetic', 'ls_fault'],
    run(m, dir, h) {
      const earlier = say('An earlier reply.\n\nState: finished');
      const plain = 'The list was changed.\n\nState: finished';
      const limitOnly = `${LIMIT_LINE} The list was changed.\n\n${STATE}`;
      const both = `Compacted at 14:07 California time. ${LIMIT_LINE} The list was changed.\n\n${STATE}`;
      const after = [ask, earlier, limitEntry(LIMIT_AT), limitEntry(LIMIT_AT_LATER), boundary, compactSummary, ask];
      const before = [ask, earlier, boundary, compactSummary, limitEntry(LIMIT_AT), limitEntry(LIMIT_AT_LATER), ask];
      const afterLimitOnly = run(h, dir, [...after, say(limitOnly)]);
      const afterBoth = run(h, dir, [...after, say(both)]);
      const beforeLimitOnly = run(h, dir, [...before, say(limitOnly)]);
      const beforeBoth = run(h, dir, [...before, say(both)]);
      const beforeBare = run(h, dir, [...before, say(plain)]);
      return h.assertAll([
        ['a compaction after the refusals and a first line with the limit and no compaction word is refused for the compaction', refused(afterLimitOnly, /does not say that the session was compacted/) && !/does not say that a usage limit/.test(afterLimitOnly.stderr), afterLimitOnly.status + afterLimitOnly.stderr],
        ['one first line that holds both passes both faults after the refusals', afterBoth.status === 0, afterBoth.status + afterBoth.stderr],
        ['a compaction before the refusals and a first line with the limit alone is refused for the compaction', refused(beforeLimitOnly, /does not say that the session was compacted/) && !/does not say that a usage limit/.test(beforeLimitOnly.stderr), beforeLimitOnly.status + beforeLimitOnly.stderr],
        ['one first line that holds both passes both faults before the refusals', beforeBoth.status === 0, beforeBoth.status + beforeBoth.stderr],
        ['a compaction before the refusals and a bare reply is refused for both faults', refused(beforeBare, /does not say that the session was compacted/) && /does not say that a usage limit/.test(beforeBare.stderr) && /^STOP REFUSED: this reply has 2 faults\./.test(beforeBare.stderr), beforeBare.status + beforeBare.stderr],
      ]);
    },
  },
  {
    name: 'limit said: a reply that this guard refused for the fault, followed by a reply that carries the line, passes, a follow-up without it is refused again, and a reply of a later turn with no line is not asked again',
    guards: ['ls_fault', 'last_catch_refused_reply'],
    run(m, dir, h) {
      const earlier = say('An earlier reply.\n\nState: finished');
      const plain = 'The list was changed.\n\nState: finished';
      const said = `${LIMIT_LINE} The list was changed.\n\n${STATE}`;
      const refusals = [limitEntry(LIMIT_AT), limitEntry(LIMIT_AT_LATER)];
      const followLine = run(h, dir, [ask, earlier, ...refusals, ask, say(plain), feedback, ours, say(said)], { stop_hook_active: true });
      const followBare = run(h, dir, [ask, earlier, ...refusals, ask, say(plain), feedback, ours, say(plain)], { stop_hook_active: true });
      const laterTurn = run(h, dir, [ask, earlier, ...refusals, ask, say(said), ask, say(plain)]);
      return h.assertAll([
        ['the follow-up that carries the line passes', followLine.status === 0, followLine.status + followLine.stderr],
        ['the follow-up that does not carry it is refused again', refused(followBare, /does not say that a usage limit refused this thread/), followBare.status + followBare.stderr],
        ['a reply of a later turn with no line is not asked again', laterTurn.status === 0, laterTurn.status + laterTurn.stderr],
      ]);
    },
  },
];

const lastCatchPlants = {
  last_catch_compaction: ['if (!said) faults.push(`its first line does not say that the session was compacted', 'if (false) faults.push(`its first line does not say that the session was compacted', 'stop-guard.mjs'],
  last_catch_refused_reply: ['if (isFinalReply(entries[i]) && !refusedAfter(i)) return i;', 'if (isFinalReply(entries[i])) return i;','stop-guard.mjs'],
  last_catch_claim: ['if (claimed) faults.push(`it says what state something is in', 'if (false) faults.push(`it says what state something is in', 'stop-guard.mjs'],
  last_catch_read: ['if (!inTurn.results.length) {', 'if (true) {', 'stop-guard.mjs'],
  last_catch_think: ['CLAIM.test(s) && !(THINK.test(s) && asksCheck));', 'CLAIM.test(s));', 'stop-guard.mjs'],
  last_catch_error_read: ["if (b?.type !== 'tool_result' || b.is_error) continue;\n      const text = resultText(b);", "if (b?.type !== 'tool_result') continue;\n      const text = resultText(b);", 'stop-guard.mjs'],
  last_catch_clock: ['if (unread) faults.push(`it gives a time of day', 'if (false) faults.push(`it gives a time of day', 'stop-guard.mjs'],
  last_catch_clock_read: ['if (times.length && !inTurn.clockRead) {', 'if (times.length) {', 'stop-guard.mjs'],
  last_catch_handed: ['if (handedPhrase) faults.push(`it hands its reader', 'if (false) faults.push(`it hands its reader', 'stop-guard.mjs'],
  last_catch_need: ['if (NEEDS_WORD.test(para)) continue;\n', '', 'stop-guard.mjs'],
  last_catch_owing: ['if (owedBy || emptyPause) faults.push(`', 'if (false) faults.push(`', 'stop-guard.mjs'],
  last_catch_denial: ['if (m && !DENIAL.test(s.slice(0, m.index))) return m[0];', 'if (m) return m[0];', 'stop-guard.mjs'],
  last_catch_pause_named: ['const owedBy = pauseNamed ? null : ', 'const owedBy = ', 'stop-guard.mjs'],
};

const lastCatchBPlants = {
  last_catch_next: ['if (nextAsked) faults.push(`it asks its reader', 'if (false) faults.push(`it asks its reader', 'stop-guard.mjs'],
  last_catch_bold_run: ['if (longestRun >= 4 || headers >= 3) faults.push(', 'if (headers >= 3) faults.push(', 'stop-guard.mjs'],
  last_catch_bold_headers: ['    if (header) headers++;\n', '', 'stop-guard.mjs'],
  last_catch_host: ['if (crowded) faults.push(`it puts', 'if (false) faults.push(`it puts', 'stop-guard.mjs'],
  last_catch_host_fence: ['if (n >= (inFence ? 2 : 3))', 'if (n >= 3)', 'stop-guard.mjs'],
  last_catch_choice: ['if (placed) faults.push(`its choice is not', 'if (false) faults.push(`its choice is not', 'stop-guard.mjs'],
  last_catch_choice_once: ['if (before <= OPEN_LINES && marked.length === 1) return null;', 'if (before <= OPEN_LINES) return null;', 'stop-guard.mjs'],
};

export const plants = {
  ...lastCatchPlants,
  ls_fault: ['if (!said) faults.push(`its first line does not say that a usage limit refused this thread', 'if (false) faults.push(`its first line does not say that a usage limit refused this thread', 'stop-guard.mjs'],
  ls_agent: ["e.type !== 'assistant' || !isMain(e) || !isSynthetic(e) || e.apiError", "e.type !== 'assistant' || !isSynthetic(e) || e.apiError", 'stop-guard.mjs'],
  ls_synthetic: ['isMain(e) && !isSynthetic(e) && !hasToolUse(e)', 'isMain(e) && !hasToolUse(e)', 'stop-guard.mjs'],
  ...lastCatchBPlants,
  wake_fault: ['if (out > 0) faults.push(`its run has no wake.', 'if (false) faults.push(`its run has no wake.', 'stop-guard.mjs'],
  wake_before: ['    if (wakes.some((w) => w >= from)) continue;\n', '    if (wakes.length) continue;\n', 'stop-guard.mjs'],
  stop_shim_stands_aside: ["if grep -qs 'hook-dispatch\\.mjs' \"$HOOK_SETTINGS\"; then exit 0; fi", 'if false; then exit 0; fi', '.claude/hooks/stop-guard.sh'],
  stop_fence_set_aside: ["const prose = reply.replace(/```[\\s\\S]*?```/g, ' ');", 'const prose = reply;', 'stop-guard.mjs'],
  stop_feeling: ['if (EMOTION.some((re) => re.test(prose)))', 'if (false)', 'stop-guard.mjs'],
  stop_promise: ['if (PROMISE.some((re) => re.test(prose)))', 'if (false)', 'stop-guard.mjs'],
  stop_go_word: ['if (asksGoWord(open))', 'if (false)', 'stop-guard.mjs'],
  stop_state_line: ['if (!STATE_LINE.test(lastLine))', 'if (false)', 'stop-guard.mjs'],
  stop_tier_told: ['if (family && STATE_LINE.test(lastLine) && !tellsTier(lastLine, family)) faults.push(`its state line does not tell the tier.', 'if (false) faults.push(`its state line does not tell the tier.', 'stop-guard.mjs'],
  stop_state_finished: ['(?:finished|', '(?:finishedx|', 'stop-guard.mjs'],
  stop_state_paused: ['|paused|', '|pausedx|', 'stop-guard.mjs'],
  stop_state_running: ['|running)\\b/i;', '|runningx)\\b/i;', 'stop-guard.mjs'],
  stop_state_last_line: ['.filter(Boolean).pop() ?? \'\';', '.filter(Boolean).shift() ?? \'\';', 'stop-guard.mjs'],
  stop_state_fence_inside: ["const lastLine = prose.split('\\n')", "const lastLine = reply.replace(/^```.*$/gm, '').split('\\n')", 'stop-guard.mjs'],
  stop_agent: ['hook.agent_id || ', '', 'stop-guard.mjs'],
  stop_tool_call: ['if (Array.isArray(content) && content.some(', 'if (false && content.some(', 'stop-guard.mjs'],
  stop_chain_cap: ['if (held >= CHAIN_LIMIT)', 'if (false)', 'stop-guard.mjs'],
  stop_why: ['}\\n${WHY}\\n`);', '}\\n`);', 'stop-guard.mjs'],
  stop_own_refusals: ["typeof h === 'string' && h.includes(REFUSED_MARK)", "typeof h === 'string'", 'stop-guard.mjs'],
  stop_chain_owner: ['    if (isOwnerMessage(e)) break;\n', '', 'stop-guard.mjs'],
  stop_unreadable: ['if (!last) process.exit(0);', 'if (!last) process.exit(2);', 'stop-guard.mjs'],
};
