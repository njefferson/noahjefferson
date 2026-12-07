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
 *      count that `runsOut` of hook-dispatch.mjs gives on a record that holds no agent's launch;
 *   g. is the first reply after a compaction and does not say so: the record holds a compaction (a system entry of the subtype
 *      compact_boundary, or a compaction summary) since the final reply before this one that this guard did not refuse, or since its start,
 *      and the reply's first line holds no word opening `compact` and a time of day. The refusal gives the line to use, `Compacted at`, the
 *      time of the compaction's entry in California time, and `California time.`. It is asked once for each compaction, and a follow-up that
 *      carries the line lifts it. A compaction whose entry carries no readable time is not judged;
 *   p. is the first reply after a run of refusals by a usage limit and does not say so: the record holds, between the reply before this one
 *      (as `replyBefore` gives it) and this reply, one or more entries of the type assistant of the main thread whose model reads `<synthetic>`
 *      and whose `apiError` reads `usage_limit_reached`, and the reply's first line holds no word `limit` and a time of day. The refusal gives
 *      the line to use, `A usage limit refused this thread from`, the day and time of the first refusal in California time, `California time,
 *      and it was due back at`, the day and time from `resetsAt` of the newest, and a full stop; where the newest names no reset the line ends
 *      with a full stop after `California time`. One first line may hold this and the compaction's line of g. Where p is judged the first line
 *      is set aside from i, as g's line is. It is asked once for each run of refusals, and a reply that carries the line lifts it. An entry
 *      of an agent or of a sidechain is not counted, and a refusal entry with no readable time is not judged. An entry whose model reads
 *      `<synthetic>` is the harness's own words and is no reply of the session for g or p;
 *   h. says what state a task, an agent, a branch, a push, a deploy, a file, a workflow, a run, a commit, a build, a release, a check, the
 *      working copy or a remote is in, in a turn whose record holds no result of a tool that is no error and no hook's refusal. The refusal
 *      names the sentence. A sentence that says `I think` with an offer to run the check passes, and so does a question or a condition;
 *   i. gives a time of day, outside the compaction line of g, where no Bash call of the turn ran the command `date` and no result of a tool in
 *      the turn holds that same time. A read of the clock lifts it;
 *   j. hands its reader a step a session can do, or sends its reader to a setting, a menu, a script, a permission rule or an install, but for
 *      a paragraph that holds a word of need, which is the form of a need and passes;
 *   k. says the work waits on its reader, or that its reader owes something, or that nothing is open while its state line says paused. A
 *      sentence that denies a wait, with no, not, nothing or never in front of it, is not refused, and a state line that says what the pause
 *      is on (`State: paused on` something) lifts the wording of a wait;
 *   l. asks its reader what to work on next (`Send the next thing you want built`, `what should I build next`). Taking the next piece of
 *      the route from the list lifts it;
 *   m. opens four paragraphs in a row with a bold lead-in, or has three or more paragraphs whose first line is only a bold phrase.
 *      Plain prose, or a plain list, lifts it;
 *   n. puts three or more hostnames on one line outside a fenced block, or two or more on one line inside one. One host to a line in one
 *      fenced block lifts it;
 *   o. carries the recommended marker on a numbered option of a list that does not open the reply: more than two non-blank lines stand above
 *      the first such list, or a second such list stands below it. Putting the choice first lifts it.
 * Faults g to o are the guards of the old stop guard that the rebuild of 12 November 2026 dropped, as narrow as they stood there (the
 * compaction notice, `CLAIM`, `HANDING` with `ADDRESSED` and `NEEDS_WORD`, `OWING`, `NEXT_WORK`, the bold lead-ins and headers, `HOSTNAME`
 * and `misplacedChoice`), and each runs on every final reply of the main thread.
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

// THE LAST CATCH, FAULTS g TO k, brought from the stop guard of commit 4ea3157 as narrow as they stood there. Each is judged on every final
// reply of the main thread, with fenced blocks set aside, and each is lifted by what its refusal names.

/** A time of day in California, as two digits, a colon and two digits on the 24-hour clock. */
function californiaTime(ms) {
  return new Date(ms).toLocaleTimeString('en-GB', { timeZone: 'America/Los_Angeles', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
}

const isMain = (e) => e && !e.isSidechain && !e.agentId;
const hasToolUse = (e) => Array.isArray(e?.message?.content) && e.message.content.some((b) => b?.type === 'tool_use');
// An entry whose model reads `<synthetic>` is the harness's own words, as the text it writes at a usage limit's refusal: it is no reply of the session.
const isSynthetic = (e) => e?.message?.model === '<synthetic>';
const isFinalReply = (e) => e?.type === 'assistant' && isMain(e) && !isSynthetic(e) && !hasToolUse(e) && textOf(e).trim().length > 0;

/**
 * The index of the reply before the one at `at`: the newest earlier final reply of the main thread that this guard did not refuse, or -1 where
 * there is none. A reply that this guard refused does not count: the follow-up that answers the refusal is still the first. An entry of the
 * harness's own words (model `<synthetic>`) is no reply.
 */
function replyBefore(entries, at) {
  const refusedAfter = (i) => {
    for (let j = i + 1; j < at; j++) {
      const e = entries[j];
      if (e?.type === 'assistant' && isMain(e)) return false;
      if (e?.type === 'system' && e.subtype === 'stop_hook_summary' && Array.isArray(e.hookErrors)
        && e.hookErrors.some((h) => String(h).includes(REFUSED_MARK))) return true;
    }
    return false;
  };
  for (let i = at - 1; i >= 0; i--) if (isFinalReply(entries[i]) && !refusedAfter(i)) return i;
  return -1;
}

/**
 * The refusals by a usage limit that stand in the main thread's record between the reply before the one judged and that reply: each an entry
 * of the type assistant, of the main thread, whose model reads `<synthetic>` and whose `apiError` reads `usage_limit_reached`. The entry judged
 * is never counted, and an entry of an agent or of a sidechain is not.
 * @returns {{at: number, resetsAt: number|null}[]} each one's time in ms (NaN where the entry holds none) and its reset in ms, or null where it names none.
 */
function limitRefusalsSince(entries, lastEntry) {
  const at = entries.lastIndexOf(lastEntry);
  if (at < 0) return [];
  const out = [];
  for (let i = replyBefore(entries, at) + 1; i < at; i++) {
    const e = entries[i];
    if (!e || e.type !== 'assistant' || !isMain(e) || !isSynthetic(e) || e.apiError !== 'usage_limit_reached') continue;
    const reset = Number(e.apiErrorParams?.rate_limit_info?.resetsAt);
    out.push({ at: Date.parse(e.timestamp ?? ''), resetsAt: Number.isFinite(reset) && reset > 0 ? reset * 1000 : null });
  }
  return out;
}

/** A day and a time of day in California, as `December 4, 08:00`. */
function californiaDayTime(ms) {
  const day = new Date(ms).toLocaleDateString('en-US', { timeZone: 'America/Los_Angeles', month: 'long', day: 'numeric' });
  return `${day}, ${californiaTime(ms)}`;
}

/**
 * The time of the newest compaction the record shows since the reply before this one, or since its start where there is none.
 * A reply that this guard refused does not count as the reply before: the follow-up that answers the refusal is still the first.
 * A compaction is an entry of the type system and the subtype compact_boundary, or a user entry that is a compaction summary; the boundary is
 * preferred because it is the instant of the compaction.
 * @param {object[]} entries  the main thread's record, in file order.
 * @param {object} lastEntry  the reply being judged, an element of entries.
 * @returns {number|null} the instant in ms, or null where no compaction stands in range or its entry carries no readable time.
 */
function compactionSince(entries, lastEntry) {
  const at = entries.lastIndexOf(lastEntry);
  if (at < 0) return null;
  const from = replyBefore(entries, at);
  let boundary = null;
  let summary = null;
  for (let i = from + 1; i < at; i++) {
    const e = entries[i];
    if (!e || e.isSidechain) continue;
    if (e.type === 'system' && e.subtype === 'compact_boundary') boundary = e;
    else if (e.type === 'user' && e.isCompactSummary === true) summary = e;
  }
  const t = Date.parse((boundary ?? summary)?.timestamp ?? '');
  return Number.isFinite(t) ? t : null;
}

/** The index where this turn's prompt stands: the newest main-thread user entry that is no hook feedback, no compaction summary and no tool result. */
function turnStart(entries) {
  let start = -1;
  entries.forEach((e, i) => {
    if (e?.type !== 'user' || !isMain(e) || e.isMeta || e.isCompactSummary) return;
    const c = e.message?.content;
    if (Array.isArray(c) && c.some((b) => b?.type === 'tool_result')) return;
    start = i;
  });
  return start;
}

/**
 * What this turn read: the text of each result of a tool that came back after the turn's prompt, and the ids of the calls that read the clock.
 * A result that is an error, a refusal by a hook or a denial read nothing and counts for neither.
 * @param {object[]} entries  the main thread's record, in file order.
 * @returns {{results: string[], clockRead: boolean}}
 */
function readInTurn(entries) {
  const start = turnStart(entries);
  const dateCalls = new Set();
  const results = [];
  const okIds = new Set();
  for (let i = start + 1; i < entries.length; i++) {
    const e = entries[i];
    if (!isMain(e)) continue;
    if (e.type === 'assistant' && Array.isArray(e.message?.content)) {
      for (const b of e.message.content) {
        if (b?.type === 'tool_use' && b.name === 'Bash' && /(?:^|[\s;&|(`])date(?=$|[\s;&|)`])/.test(String(b.input?.command ?? ''))) dateCalls.add(b.id);
      }
      continue;
    }
    const c = e.message?.content;
    if (e.type !== 'user' || !Array.isArray(c) || e.toolDenialKind) continue;
    for (const b of c) {
      if (b?.type !== 'tool_result' || b.is_error) continue;
      const text = resultText(b);
      if (/^PreToolUse:\S+ hook error/.test(text)) continue;
      results.push(text);
      okIds.add(b.tool_use_id);
    }
  }
  return { results, clockRead: [...dateCalls].some((id) => okIds.has(id)) };
}

const CLAIM_SUBJECT = String.raw`(?:sub)?agents?|tasks?|branch(?:es)?|push(?:es)?|deploy(?:s|ments?)?|files?|workflows?|runs?|commits?|builds?|releases?|CI|pipelines?|worktrees?|working copy|remotes?|checks?`;
const CLAIM_STATE = String.raw`(?:(?:is|are|was|were|has been|have been|'s)\s+(?:still\s+|now\s+|not\s+|already\s+|all\s+)*`
  + String.raw`(?:running|finished|done|complete|completed|green|red|failing|failed|passing|passed|merged|pushed|deployed|live|landed|stopped|idle|ended|returned|`
  + String.raw`interrupted|refused|rejected|clean|dirty|committed|uncommitted|ahead|behind|up[ -]to[ -]date|stale|gone|deleted|removed|missing|empty|`
  + String.raw`in progress|queued|waiting|blocked|stuck|dead|alive|built|unchanged|modified|on (?:main|staging)|at [0-9a-f]{7,40})`
  + String.raw`|(?:has|have|had)\s+(?:not\s+|already\s+|just\s+|now\s+)*(?:completed|finished|ended|stopped|returned|landed|failed|passed|deployed|merged|started|moved|run|been (?:pushed|merged|deployed))`
  + String.raw`|(?:completed|finished|ended|stopped|returned|landed|failed|passed|succeeded|deployed|merged|crashed|died|hung)\b)`;
const CLAIM = new RegExp(String.raw`(?<!\b(?:when|if|once|until|unless|after|before|while|whether|so)\s+)`
  + String.raw`(?:\b(?:the|this|that|these|those|its|their|our|my)\s+|\b[\w.-]+'s\s+)(?:[\w./-]+\s+){0,3}?(?:${CLAIM_SUBJECT})\b`
  + String.raw`(?!\s+(?:that|which|who|whose|if|when)\b)[^.;!?]{0,40}?\b${CLAIM_STATE}`
  + String.raw`|\b(?:main|staging)\s+(?:is|was)\s+(?:now\s+)?(?:at [0-9a-f]{7,40}|green|red|deployed|live|ahead|behind|up[ -]to[ -]date)`, 'i');
const NOT_A_STATEMENT = /^\s*(?:[-*>#\d.)\s]*)(?:if|when|whenever|once|until|unless|while|after|before|so that|in case)\b|\?\s*$/i;
const THINK = /\bI think\b/i;
const ASKS_CHECK = /\b(?:shall|should|may|can) I (?:run|check|read|look|verify|confirm)\b[^?\n]*\?|\b(?:want|like) me to (?:run|check|read|look|verify|confirm)\b[^?\n]*\?/i;

const HANDING = [
  /\bsetup script\b/i,
  /\bsettings (?:page|screen|menu)\b/i,
  /\benvironment (?:settings|menu)\b/i,
  /\btitle bar\b/i,
  /\bpermission rule\b/i,
  /\b(?:go to|open|tap|click)\s+(?:the\s+|your\s+)?(?:settings|menu|environment)\b/i,
  /\byou(?:'ll| will)?\s+(?:need|have)\s+to\s+(?:install|configure|enable|set up|add)\b/i,
];
const ADDRESSED = /\b(?:you|your|please|go to|open|tap|click|edit|add|paste|set up|configure|enable|install)\b/i;
const NEEDS_WORD = /\bneed(?:s|ed)?\b|\bno more than\b|\brequires?\b/i;

const OWING = [
  /\bwaiting (?:on|for) you\b/i,
  /\byou owe\b(?!\s+(?:nothing|no\b))/i,
  /\b(?:I'?m|I am|we'?re) waiting\b/i,
  /\b(?:paused|stopped|held|blocked|stuck|stalled)\s+(?:because|since)\s+(?:of\s+)?(?:you|the owner)\b/i,
  /\bbecause\s+(?:you|the owner)\s+(?:have not|haven'?t|has not|hasn'?t|did not|didn'?t|not yet)\b/i,
  /\b(?:you|the owner)\s+(?:are|is)\s+the\s+reason\b/i,
];
const DENIAL = /\b(?:no|not|nothing|never|nobody)\b|n't\b/i;
const PAUSE_NAMED = /^State:\s*paused\s+(?:on|pending|for|until)\s+(?!nothing\b|none\b)\S/i;
const PAUSED_WITH_NOTHING = /^State:\s*paused\b[^\n]*(?:\bpending\s+(?:nothing|none)\b|\bnothing\s+(?:is\s+)?(?:open|pending)\b)/i;
const NOTHING_OPEN = /\bnothing\s+(?:is\s+|remains\s+)?(?:open|pending)\b|\bnone\s+(?:is\s+|are\s+)?(?:open|pending)\b|^[#*_>\s-]*open for you\b[^\n]*\b(?:nothing|none)\b/im;
const NEXT_WORK = [
  /\b(?:send|tell|give|name)\s+(?:me\s+)?(?:the\s+)?next\s+(?:thing|item|task|piece of work)\b/i,
  /\bwhat\s+(?:do you want|would you like|should I)\b[^.!?\n]{0,30}\b(?:build|work on|do|tackle|pick up)\s+next\b/i,
];
const HOST_LAST_LABELS = ['com', 'org', 'net', 'gov', 'edu', 'io', 'dev', 'uk', 'science', 'info'];
const HOSTNAME = new RegExp(`\\b(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\\.)+(?:${HOST_LAST_LABELS.join('|')})\\b`, 'g');
const MARKED = /\(\s*recommended\b[^)\n]*\)/i;
const NUMBERED = /^\s{0,3}\d{1,2}[.)]\s+\S/;
const OPEN_LINES = 2;

/** The numbered lists of a reply that carry the recommended marker: where each starts and its marked lines. A list runs through further items, indented lines and blank lines. */
function markedLists(lines) {
  const lists = [];
  let cur = null;
  lines.forEach((line, i) => {
    if (NUMBERED.test(line)) { if (!cur) { cur = { start: i, marked: [] }; lists.push(cur); } }
    else if (!(cur && (!line.trim() || /^\s+\S/.test(line)))) cur = null;
    if (cur && MARKED.test(line)) cur.marked.push(line.trim());
  });
  return lists.filter((l) => l.marked.length);
}

/** The marked option that is out of place and how many non-blank lines stand above its list, or null where the choice opens the reply. */
function misplacedChoice(text) {
  const lines = String(text).split('\n');
  const marked = markedLists(lines);
  if (!marked.length) return null;
  const before = lines.slice(0, marked[0].start).filter((l) => l.trim()).length;
  if (before <= OPEN_LINES && marked.length === 1) return null;
  const out = before <= OPEN_LINES ? marked[1] : marked[0];
  return { line: out.marked[0], before: lines.slice(0, out.start).filter((l) => l.trim()).length };
}

const sentencesOf = (text) => text.split(/(?<=[.!?])\s+|\n+/).map((x) => x.trim()).filter(Boolean);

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
  const lines = prose.split('\n').map((l) => l.trim()).filter(Boolean);
  const mainEntries = tailEntries(hook.transcript_path, 16 * 1024 * 1024);
  const lastMain = [...mainEntries].reverse().find((e) => e?.type === 'assistant' && !e.isSidechain && !e.agentId);

  // g. The first reply after a compaction says that one happened, and when.
  const compactedAt = lastMain ? compactionSince(mainEntries, lastMain) : null;
  if (compactedAt !== null) {
    const said = /\bcompact\w*/i.test(open) && /(?<![\d:])\d{1,2}:\d{2}(?![\d:])/.test(open);
    if (!said) faults.push(`its first line does not say that the session was compacted and when. The record shows a compaction since the reply before this one. Open the reply with this line: Compacted at ${californiaTime(compactedAt)} California time. A first line that holds a word opening compact and a time of day lifts this, and it is asked once for each compaction.`);
  }

  // p. The first reply after a run of refusals by a usage limit says so, and when the limit is due back.
  const refusedByLimit = lastMain ? limitRefusalsSince(mainEntries, lastMain) : [];
  const firstRefused = refusedByLimit.find((r) => Number.isFinite(r.at));
  let limitJudged = false;
  if (firstRefused) {
    limitJudged = true;
    const newest = refusedByLimit[refusedByLimit.length - 1];
    const dueBack = newest.resetsAt === null ? '' : `, and it was due back at ${californiaDayTime(newest.resetsAt)}`;
    const said = /\blimit\b/i.test(open) && /(?<![\d:])\d{1,2}:\d{2}(?![\d:])/.test(open);
    if (!said) faults.push(`its first line does not say that a usage limit refused this thread and when. The record shows ${refusedByLimit.length} refusal${refusedByLimit.length === 1 ? '' : 's'} by a usage limit since the reply before this one. Open the reply with this line: A usage limit refused this thread from ${californiaDayTime(firstRefused.at)} California time${dueBack}. A first line that holds the word limit and a time of day lifts this, and it is asked once for each run of refusals.`);
  }

  // h. A statement of state made with nothing read in the turn.
  const inTurn = readInTurn(mainEntries);
  if (!inTurn.results.length) {
    const asksCheck = ASKS_CHECK.test(prose);
    const claimed = sentencesOf(prose).find((s) => !NOT_A_STATEMENT.test(s) && CLAIM.test(s) && !(THINK.test(s) && asksCheck));
    if (claimed) faults.push(`it says what state something is in, and no tool result came back this turn: "${claimed.slice(0, 240)}". A statement of what state a task, an agent, a branch, a push, a deploy, a file, a workflow, a run, a commit, a build, a release, a check, the working copy or a remote is in is read in the turn it is made. A read in the turn lifts this, and so does the words I think in that sentence with an offer to run the check.`);
  }

  // i. A time of day written with no read of the clock in the turn.
  const compactLine = /\bcompact\w*/i.test(open) || limitJudged ? open : null;
  const timed = lines.filter((l) => l !== compactLine).join('\n');
  const times = [...timed.matchAll(/(?<![\d:.])(\d{1,2}):(\d{2})(?![\d:])/g)].filter((m) => Number(m[1]) < 24 && Number(m[2]) < 60);
  if (times.length && !inTurn.clockRead) {
    const unread = times.find((m) => !inTurn.results.some((t) => new RegExp(`(?<![\\d:])0?${Number(m[1])}:${m[2]}(?![\\d:])`).test(t)));
    if (unread) faults.push(`it gives a time of day (${unread[0]}) with no read of the clock this turn. A time is read from the clock in the turn it is given. Run the command date in the turn and give the time it printed; a result of a tool in the turn that holds the same time lifts this for that time.`);
  }

  // j. A step handed over, or a setting named, where a session can do the work.
  let handedPhrase = null;
  for (const para of prose.split(/\n\s*\n/)) {
    if (NEEDS_WORD.test(para)) continue;
    const s = sentencesOf(para).find((x) => ADDRESSED.test(x) && HANDING.some((re) => re.test(x)));
    if (s) { handedPhrase = (s.match(HANDING.find((re) => re.test(s))) ?? [''])[0]; break; }
  }
  if (handedPhrase) faults.push(`it hands its reader a step or sends its reader to a setting ("${handedPhrase}"). Never hand over a step a session can do, and never send the reader to a setting, a menu, a script, a permission rule or an install. Do the step, or put what only the reader can do as a need in its own paragraph with a word of need, which lifts this.`);

  // k. The work said to wait on its reader, or to owe something, or nothing said to be open while the state line says paused.
  const pauseNamed = PAUSE_NAMED.test(lastLine);
  const owedBy = pauseNamed ? null : sentencesOf(prose).map((s) => {
    for (const re of OWING) { const m = re.exec(s); if (m && !DENIAL.test(s.slice(0, m.index))) return m[0]; }
    return null;
  }).find(Boolean);
  const emptyPause = /^State:\s*paused\b/i.test(lastLine) && (PAUSED_WITH_NOTHING.test(lastLine) || NOTHING_OPEN.test(prose));
  if (owedBy || emptyPause) faults.push(`${owedBy ? `it says the work waits on its reader or that its reader owes something ("${owedBy}")` : 'it says nothing is open while its state line says paused'}. Name what is open instead, and a pause is a state with what lifts it. A state line that says what the pause is on, as State: paused on the key, lifts the wording of a wait. A sentence that denies a wait, with no, not, nothing or never in front of it, is not refused.`);

  // l. The next work asked for of the reader.
  const nextAsked = NEXT_WORK.map((re) => re.exec(prose)).find(Boolean);
  if (nextAsked) faults.push(`it asks its reader what to work on next ("${nextAsked[0].trim().slice(0, 80)}"). The ranked list names the next piece, so a question about it hands back what the record already answers. Taking the next piece of the route from the list lifts this.`);

  // m. Bold lead-ins on four paragraphs in a row, or three bold headers.
  let leadRun = 0;
  let longestRun = 0;
  let headers = 0;
  for (const para of prose.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)) {
    const header = /^\*\*[^*\n]{2,}\*\*:?[ \t]*$/.test(para.split('\n')[0]);
    const leadIn = !header && /^\*\*[^*\n]{2,}\*\*\s*\S/.test(para);
    if (header) headers++;
    if (leadIn) { leadRun++; if (leadRun > longestRun) longestRun = leadRun; } else leadRun = 0;
  }
  if (longestRun >= 4 || headers >= 3) faults.push(`it ${longestRun >= 4 ? `opens ${longestRun} paragraphs in a row with a bold lead-in` : `is sectioned under ${headers} bold headers`}. Emphasis on every paragraph is a shape that looks like content and is not. Plain prose, or a plain list, lifts this.`);

  // n. Hostnames crowded on one line. Fences are read here, since the count depends on which side of one a line stands.
  let crowded = null;
  let inFence = false;
  for (const line of reply.split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) { inFence = !inFence; continue; }
    const n = (line.match(HOSTNAME) ?? []).length;
    if (n >= (inFence ? 2 : 3)) { crowded = { n, inFence, line: line.trim().slice(0, 120) }; break; }
  }
  if (crowded) faults.push(`it puts ${crowded.n} hostnames on one line ${crowded.inFence ? 'inside a fenced block' : 'of prose'} ("${crowded.line}"). A host list is pasted one host to a line in one fenced block with nothing else on the line. Putting each host on its own line in one fenced block lifts this.`);

  // o. An open choice that is not the first thing in the reply.
  const placed = misplacedChoice(prose);
  if (placed) faults.push(`its choice is not the first thing in the reply ("${placed.line.slice(0, 120)}", with ${placed.before} non-blank lines above its list). A numbered list that carries the recommended marker opens the reply, with at most ${OPEN_LINES} lines above it, and there is one such list. Putting the choice first lifts this.`);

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
