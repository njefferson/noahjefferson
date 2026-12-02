#!/usr/bin/env node
/**
 * THE STOP GUARD: HOLD 4, THE REPLY.
 *
 * Runs at the Stop event with the event's payload on standard input (session_id, transcript_path, stop_hook_active, and agent_id where the
 * stop is an agent's). It acts on the main thread only: with an agent_id, or with no transcript it can read, it exits 0. It reads the last
 * assistant message of the transcript (the text the owner will see) and refuses it, exit 2 with the reason on the error output, when the
 * reply:
 *   a. names a feeling of the owner's;
 *   b. promises conduct for a later turn;
 *   c. asks the owner for a go-word on its open line;
 *   d. does not end with a state line: its last line outside fenced blocks that is not empty must open with State: and then say
 *      finished, paused or running;
 *   e. has a state line that does not tell the tier: the line must name, as a whole word, the family (fable, mythos, opus, sonnet or
 *      haiku) of the model that wrote the reply, read from the reply's own record, and say either that no switch is wanted or that a
 *      switch to another named tier is wanted. It is not judged where the record names no model or the last line is not a state line;
 *   f. is made while a run of this thread is out with no wake set for it: a launch whose result holds `launched in background. Task ID: `
 *      with no later notice of its end and no later start of source startup or resume (a restart ended it, lesson 440), and no call of a
 *      tool that schedules a later message (a tool whose name ends send_later, create_trigger, ScheduleWakeup or CronCreate) after the
 *      launch. An agent the main thread sent is no run for this fault, because its own notice brings the thread back. A state line that
 *      says no wake can be set here lifts it, as the call does. The launches are read by `launchesWithNoWake` below, written to give the
 *      count that `runsOut` of hook-dispatch.mjs gives on a record that holds no agent's launch.
 * No count sets the length of a reply: what is said is what the reader needs to see, and the guard judges only the faults above.
 * What stands inside a fenced code block is set aside for all of them.
 * Every fault of one reply is listed in one refusal, and the refusal never prints or quotes a message of the owner's. A turn that ended in
 * a tool call, or in no text, has nothing to judge and passes. It can never loop: after two refusals in one chain of stops (the Stop-hook
 * refusals the transcript shows since the newest tool call) it passes with one line saying so. Any error inside it exits 0.
 *
 * Patterns a, b and c are lifted from the stop guard of commit 4ea3157 (FEELING and EMOTION, PROMISE, GO_VERB, GO_OBJECT, GO_ASK,
 * STOPPING_HERE, GATE_HOLD and goInstruction), as narrow as they were there.
 *
 * Other repositories still call this file by this path from their own Stop hooks, so the path stays.
 */
import { readFileSync } from 'node:fs';
import { tailEntries, textOf, isOwnerMessage } from './transcript-tail.mjs';

const WHY = 'Why: the reader wants the end result, not what was done or how, and must be able to tell at once whether the work is finished, paused on something, or still running. A feeling is not the session\'s to name, a promise is words about a later turn, and a go-word is for the one who types it to give.';
const STATE_LINE = /^State:\s*(?:finished|paused|running)\b/i;
const CHAIN_LIMIT = 2;

const FEELING = String.raw`(?:frustrat\w*|annoy\w*|angry|anger|upset|irritat\w*|disappoint\w*|exasperat\w*|fed up|furious|unhappy|impatien\w*|anxious|worried)`;
const EMOTION = [
  new RegExp(String.raw`\b(?:you(?:'re| are| were| must be| seem| sound)|you(?:'ve| have) (?:been|every right to be))\s+(?:\w+ly\s+)?(?:so\s+|very\s+|really\s+|quite\s+|rightly\s+|understandably\s+)?${FEELING}\b`, 'i'),
  new RegExp(String.raw`\byour\s+(?:evident\s+|obvious\s+|clear\s+|understandable\s+|growing\s+)?${FEELING}\b`, 'i'),
  new RegExp(String.raw`\bI\s+(?:can\s+)?(?:see|hear|understand|sense|appreciate|know|realize|realise)\s+(?:that\s+)?(?:you|how)\b[^.!?\n]{0,60}\b${FEELING}\b`, 'i'),
  new RegExp(String.raw`\bthe owner(?:'s|\s+is|\s+was|\s+feels|\s+felt|\s+seems|\s+seemed)\b[^.!?\n]{0,40}\b${FEELING}\b`, 'i'),
  /\bunderstandably\s+(?:upset|annoyed|frustrated|angry|cross)\b/i,
];
const PROMISE = [
  /\bfrom now on,?\s+(?:I|I'll|we|the session|sessions|every session|each session)\b/i,
  /\b(?:next time|in future|going forward)\b[^.!?\n]{0,30}\bI(?:'ll|\s+will|\s+shall)\b/i,
  /\bI\s+(?:promise|swear|guarantee|assure you|give you my word)\b/i,
  /\bI(?:'ll|\s+will|\s+shall)\s+(?:never|always|make sure|be (?:more )?careful|do better|try harder|remember to|keep (?:that|this) in mind|take more care)\b/i,
  /\b(?:this|that|it)\s+(?:will|won't|will not|shall not)\s+(?:happen|occur|be repeated|recur)\s+again\b/i,
  /\bI(?:'ll|\s+will)\s+not\s+(?:do|make|repeat) (?:that|this|it|the same mistake)\s+again\b/i,
  /\bI won't\s+(?:do|make|repeat) (?:that|this|it|the same mistake)\s+again\b/i,
];
const GO_VERB = String.raw`(?:say|send|press|type|write|give)`;
const GO_OBJECT = String.raw`(?:(?:me|us|back|with|the word|a|an|the|one|your|any)\s+){0,4}(?:go[- ]?word|go|okay|ok|continue|approved?|approval|yes)\b`;
const GO_ASK = [
  new RegExp(String.raw`(?:^|[:;,—]\s*|\s-\s)(?:(?:please|just|then|and|simply|now)\s+)*${GO_VERB}\s+${GO_OBJECT}`, 'i'),
  new RegExp(String.raw`\b(?:you|the owner)\s+(?:(?:can|may|could|should|must|will|just|then|please|only|simply|now)\s+|(?:need|have)\s+to\s+)*${GO_VERB}\s+${GO_OBJECT}`, 'i'),
];
const STOPPING_HERE = /^[#*_>\s-]*stopping here\b/i;
const GATE_HOLD = /\b(?:holds?|held|holding|refus\w+|blocks?|blocked)\b[^.!?\n]*\buntil\b[^.!?\n]*/gi;

const TIER_FAMILIES = ['fable', 'mythos', 'opus', 'sonnet', 'haiku'];

/** The family of a model id: the first of the known words the id holds, or the id itself. A missing, empty or synthetic id names no model. */
function modelFamily(id) {
  if (typeof id !== 'string' || !id.trim() || id === '<synthetic>') return null;
  const low = id.toLowerCase();
  return TIER_FAMILIES.find((f) => low.includes(f)) ?? id;
}

/** Whether a state line names the family as a whole word and says either that no switch is wanted or that a switch to another named tier is wanted. */
function tellsTier(line, family) {
  const escaped = family.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (!new RegExp(`(?<![\\w-])${escaped}(?![\\w-])`, 'i').test(line)) return false;
  if (/\bno switch is wanted\b/i.test(line)) return true;
  const named = /\bswitch to\s+(.+?)\s+is wanted\b/i.exec(line);
  if (!named) return false;
  return !named[1].toLowerCase().includes(family.toLowerCase());
}

/** The instruction to the owner on a reply's open line, if there is one (the old `goInstruction`). */
function asksGoWord(open) {
  if (STOPPING_HERE.test(open)) return false;
  for (const s of open.split(/(?<=[.!?])\s+/)) {
    const said = s.replace(GATE_HOLD, ' ').trim();
    for (const re of GO_ASK) if (re.exec(said)) return true;
  }
  return false;
}

// WHAT THE REAL TRANSCRIPT SHOWS (measured 14 November 2026 on a live session's own transcript). Each Stop event that ran hooks is
// recorded as a `system` entry of subtype `stop_hook_summary`, after the harness's `user` entry with isMeta whose text opens "Stop hook
// feedback", and before the assistant's next entry. Its `hookErrors` is a list of strings, one per hook that refused, each opening
// "[<command>]: " and carrying that hook's error output; a stop nothing refused has an empty list. `hookInfos` names the hooks only as
// "command hook N", so the refusals of another hook cannot be told from this guard's by it. They are told by the text: this guard counts a
// summary only when one of its hookErrors holds REFUSED_MARK, the opening of its own refusal. The harness does not write stop_hook_active
// into the transcript; it is read from the payload.
const REFUSED_MARK = 'STOP REFUSED: this reply has';

const WAKE_TOOL = /(?:send_later|create_trigger|ScheduleWakeup|CronCreate)$/;
const NO_WAKE_WORDS = /\bno wake can be set here\b/i;

/** The text of one tool result block, whether its content is a string or a list of text blocks. */
function resultText(b) {
  const c = b?.content;
  if (typeof c === 'string') return c;
  return Array.isArray(c) ? c.map((x) => (typeof x?.text === 'string' ? x.text : '')).join('\n') : '';
}

/**
 * The runs of this thread that are out with no wake set after their launch.
 * A run is a launch whose result holds `launched in background. Task ID: ` and an id; it has returned where a later user entry holds
 * `<task-notification>` and `<task-id>`, the id, `</task-id>`; a later entry of the type attachment whose attachment is of the type
 * `hook_success` with the hook event `SessionStart` and the hook name `SessionStart:startup` or `SessionStart:resume` ends it, because a
 * restart ends every process the session launched. A wake is a call of a tool whose name ends send_later, create_trigger, ScheduleWakeup
 * or CronCreate, made in or after the entry of the launch's call. An agent's launch is no run here.
 * @param {object[]} entries  the entries of the main thread's record, in file order.
 * @returns {number} how many runs are out with no wake after their launch, each counted once by its id.
 */
function launchesWithNoWake(entries) {
  const list = entries ?? [];
  const launched = new Map();
  const noticed = new Map();
  const callAt = new Map();
  const wakes = [];
  const starts = [];
  list.forEach((e, i) => {
    if (!e || e.isSidechain || e.agentId) return;
    if (e.type === 'assistant' && Array.isArray(e.message?.content)) {
      for (const b of e.message.content) {
        if (b?.type !== 'tool_use') continue;
        if (b.id) callAt.set(b.id, i);
        if (WAKE_TOOL.test(String(b.name ?? ''))) wakes.push(i);
      }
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
        const m = /launched in background\. Task ID: ([A-Za-z0-9_-]+)/.exec(resultText(b));
        if (m && !launched.has(m[1])) launched.set(m[1], { at: i, use: b.tool_use_id });
      }
    }
    const text = textOf(e);
    if (text.includes('<task-notification>')) for (const m of text.matchAll(/<task-id>([^<]*)<\/task-id>/g)) noticed.set(m[1].trim(), i);
  });
  let n = 0;
  for (const [id, l] of launched) {
    if (noticed.has(id) && noticed.get(id) > l.at) continue;
    if (starts.some((s) => s > l.at)) continue;
    const from = callAt.get(l.use) ?? l.at;
    if (wakes.some((w) => w >= from)) continue;
    n++;
  }
  return n;
}

/** This guard's refusals in the chain of stops the transcript shows: since the newest tool call or the owner's newest message; the refusal being made now is not yet written. */
function refusalsInChain(entries) {
  let n = 0;
  for (let i = entries.length - 1; i >= 0; i--) {
    const e = entries[i];
    if (e?.type === 'assistant' && Array.isArray(e.message?.content) && e.message.content.some((b) => b?.type === 'tool_use')) break;
    if (isOwnerMessage(e)) break;
    if (e?.type === 'system' && e.subtype === 'stop_hook_summary' && Array.isArray(e.hookErrors)
      && e.hookErrors.some((h) => typeof h === 'string' && h.includes(REFUSED_MARK))) n++;
  }
  return n;
}

try {
  const hook = JSON.parse(readFileSync(0, 'utf8'));
  if (hook.agent_id || !hook.transcript_path) process.exit(0);
  const entries = tailEntries(hook.transcript_path);
  const last = [...entries].reverse().find((e) => e?.type === 'assistant' && !e.isSidechain && !e.agentId);
  if (!last) process.exit(0);
  const content = last.message?.content;
  if (Array.isArray(content) && content.some((b) => b?.type === 'tool_use')) process.exit(0);
  const reply = textOf(last);
  if (!reply.trim()) process.exit(0);

  const held = refusalsInChain(entries);
  const prose = reply.replace(/```[\s\S]*?```/g, ' ');
  const faults = [];
  if (EMOTION.some((re) => re.test(prose))) faults.push('it names a feeling of the owner\'s. What a person feels is not the session\'s to say: answer what was asked and say what was done.');
  if (PROMISE.some((re) => re.test(prose))) faults.push('it promises conduct for a later turn. Say what was wrong and what was done, and stop there.');
  const open = prose.split('\n').map((l) => l.trim()).find(Boolean) ?? '';
  if (asksGoWord(open)) faults.push('it asks the owner for a go-word. A go-word is the owner\'s to give: end the turn and let the work that does not depend on it go on.');
  const lastLine = prose.split('\n').map((l) => l.trim()).filter(Boolean).pop() ?? '';
  if (!STATE_LINE.test(lastLine)) faults.push('its last line is not a state line. End the reply with one line that opens with State: and then says finished, paused or running, as State: finished, State: paused on what, or State: running what.');
  const modelId = last.message?.model;
  const family = modelFamily(modelId);
  if (family && STATE_LINE.test(lastLine) && !tellsTier(lastLine, family)) faults.push(`its state line does not tell the tier. This reply was written by ${family} (${modelId}). End the state line by naming that tier and saying either that no switch is wanted, or that a switch to a named tier is wanted and when. A line to use: State: finished. This thread is on ${family} and no switch is wanted.`);
  if (!(STATE_LINE.test(lastLine) && NO_WAKE_WORDS.test(lastLine))) {
    const out = launchesWithNoWake(tailEntries(hook.transcript_path, 32 * 1024 * 1024));
    if (out > 0) faults.push(`its run has no wake. ${out} run${out === 1 ? ' is' : 's are'} out with no wake set after ${out === 1 ? 'it' : 'them'}. Set one wake at the run's priced time, a scheduled message that names the run and says to read its reports, and do not remove it: where it fires after its run has returned, it is answered in one line. Where this session holds no tool that schedules a message, the state line says so with the words no wake can be set here, and that lifts this as the call does.`);
  }
  if (!faults.length) process.exit(0);

  // The cap holds whatever the payload says: stop_hook_active true with two of this guard's refusals in the chain is the case it is for,
  // and two refusals with the flag absent are let through as well, so the guard can never lock a session.
  if (held >= CHAIN_LIMIT) {
    process.stderr.write(`STOP PASSED: this chain of stops has already had ${held} refusals by this guard${hook.stop_hook_active ? ' (stop_hook_active is set)' : ''}, so this reply is let through unjudged.\n`);
    process.exit(0);
  }
  process.stderr.write(`${REFUSED_MARK} ${faults.length} fault${faults.length === 1 ? '' : 's'}.\n${faults.map((f) => `- ${f}`).join('\n')}\n${WHY}\n`);
  process.exit(2);
} catch {
  process.exit(0);
}
