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
// A reply written by a model id, carried on the entry as given.
const replyBy = (h, dir, model, text) => run(h, dir, [ask, { type: 'assistant', message: { role: 'assistant', model, content: [{ type: 'text', text }] } }]);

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
];

export const plants = {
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
