// The agent that writes your flight plan. It lives in Sarvam Cowork, where agents are made without code, and answers over the same address as
// Sarvam's Managed Agents (https://docs.sarvam.ai/managed-agents), only without their X-Panja-Origin header. What it was told is in agents/flight-plan.md.
//
// One conversation for each plan, and it is deleted as soon as the answer is here. The agent never learns who asked, and it does not remember anybody.
import crypto from 'node:crypto';
import { SarvamError } from './sarvam.js';
import { MOVES, allowed, plain, smaller, sound } from '../public/js/moves.js';
import { inTrouble, maybeTrouble } from '../public/js/care.js';
import { usable } from './reply.js';

const AT = 'https://chat.sarvamclaw.sarvam.ai';
const agent = () => process.env.SARVAM_COWORK_AGENT_ID, key = () => process.env.SARVAM_COWORK_KEY;
export const hired = () => Boolean(agent() && key());

const ask = (path, { method = 'POST', body, signal } = {}) => fetch(AT + path, {
  method, signal,
  headers: { Authorization: `Bearer ${key()}`, ...(body && { 'Content-Type': 'application/json' }) },
  ...(body && { body: JSON.stringify(body) }),
});

/** Nothing of it stays there. When that does not work, once more. We wait for it, because a server that has answered falls asleep. */
async function forget(id) {
  for (const tries of [1, 2]) {
    const r = await ask(`/v1/conversations/${id}`, { method: 'DELETE', signal: AbortSignal.timeout(2000) }).catch((e) => ({ status: e.name }));
    if (r.ok || r.status === 404) return;
    console.error(`cowork: a conversation is still there after ${tries}: ${r.status}`);
  }
}

/** One question, one answer. Everything the agent says, put together from its stream of small pieces. */
export async function agentSays(text, { timeout = 20_000 } = {}) {
  const signal = AbortSignal.timeout(timeout);
  const no = async (r, what) => new SarvamError(502, 'The agent did not answer', `cowork ${what} ${r.status}: ${(await r.text().catch(() => '')).slice(0, 300)}`);
  let id;
  try {
    const made = await ask('/v1/conversations', { body: { agentId: agent() }, signal });
    if (!made.ok) throw await no(made, 'conversation');
    ({ id } = await made.json());
    const res = await ask('/v1/responses', { body: { id, agentId: agent(), message: { id: crypto.randomUUID(), role: 'user', parts: [{ type: 'text', text }] } }, signal });
    if (!res.ok) throw await no(res, 'response');
    let out = '', rest = '';
    const letters = new TextDecoder();
    for await (const piece of res.body) {
      const lines = (rest + letters.decode(piece, { stream: true })).split('\n');
      rest = lines.pop();
      for (const line of lines) {
        if (!line.startsWith('data:')) continue; // ids, and a ping every few seconds
        const data = line.slice(5).trim();
        if (data === '[DONE]') continue;
        const e = JSON.parse(data);
        if (e.type === 'text-delta') out += e.delta;
        if (e.type === 'text-end' && object(out)) return out; // the rest is only the end of the conversation
        if (e.type === 'error') throw new SarvamError(502, 'The agent did not answer', `cowork: ${e.errorText || 'error'}`);
      }
    }
    return out;
  } catch (e) {
    throw e instanceof SarvamError ? e : new SarvamError(504, 'The agent took too long', `cowork: ${e.name} ${e.message}`);
  } finally {
    if (id) await forget(id);
  }
}

/** The first thing in curly brackets that is JSON. Some models put a fence or a friendly word around it. */
export function object(text) {
  const from = text.indexOf('{'), to = text.lastIndexOf('}');
  try { return JSON.parse(text.slice(from, to + 1)); } catch { return null; }
}

const NUMBERS = /\b(two|three|four|five|six|seven|eight|nine|ten|twenty|forty|\d+)\b(?=\W+(?:\w+\W+){0,2}(?:rounds?|moves?|minutes?|exercises?|sets?|times)\b)|\bin (ten|twenty|forty)\b/i; // they may be others by now
const DOCTOR = /\b(kg|kilos?|calor\w*|weight loss|lose weight|fat|diet|cure\w*|heal\w*|doctor|medic\w*|guarantee\w*|injur\w*)\b/i;
/** The one sentence the agent may say to you. A bad one is left out, and the plan stands without it. */
export function fair(why, lang) {
  const s = String(why ?? '').replace(/\s*[–—]\s*/g, ', ').replace(/\s+/g, ' ').replace(/^["“]|["”]$/g, '').trim();
  return usable(s, lang, 28, 180) && !s.includes('!') && !DOCTOR.test(s) && !NUMBERS.test(s) && !inTrouble(s) && !maybeTrouble(s) ? s : '';
}

const MIDDLE = { 10: ['two or three moves', 'one or two moves'], 20: ['four moves', 'three moves'], 40: ['six or seven moves', 'four or five moves'] }; // and so many when the last workout did not happen
const between = (id) => !['warm', 'calm'].includes(MOVES[id].for);
/** What the agent gets to see. moves: only those that are possible there and not hard on anything that hurts. What nobody knows is left out, or the agent talks about that.
 *  last: what they ticked the last time, see next in moves.js. Who meets the same move again sees that they are getting stronger.
 *  our_rule says what our code has decided already. Without it the agent looks for the reason why nothing in the list is hard on a knee, adds up seconds, and needs half a minute. */
export const brief = ({ when, where, minutes, easy, said, before, language, last = [] }) => {
  const known = last.map(([id]) => id).filter(between), less = smaller(before);
  const rule = [
    `Our code has already done points 1 to 3 of your instructions for this plan. ${easy.length ? `What is hard on the ${easy.join(' and the ')} is gone from the list, so every move in it is fine.` : 'Every move in the list is possible there.'}${said ? ' Only if "said" names another part that hurts, leave out what is not_with it.' : ''}`,
    `So you only choose: a warm move first, then ${MIDDLE[minutes][+less]} of different kinds${where === 'outside' && minutes > 10 ? ', one of them long,' : ''} and a calm move last.${less ? ' That is less on purpose, because the last one did not happen.' : ''}`,
    known.length ? 'Two of those in the middle come from done_last_time, unless they ask for something else, so that they see themselves getting stronger. The others are new.' : '',
    'Write two rounds and the usual count everywhere. Our code changes the numbers and checks the time afterwards, so do not calculate anything, and why names no numbers and no moves. It only says what this plan is good for today. Decide quickly.',
  ];
  return JSON.stringify({
    our_rule: rule.filter(Boolean).join(' '), when, where, minutes, ...(said && { said }), ...(easy.length && { hurts: easy }), ...(known.length && { done_last_time: known }), ...(before.length && { before }), language,
    moves: allowed(where, easy).map((id) => { const m = MOVES[id]; return { id, name: m.name, for: m.for, counted_in: m.unit === 's' ? 'seconds' : 'times', usual: m.usual, ...(m.each && { each_side: true }), ...(m.most > 400 && { long: true }), ...(said && { not_with: m.not }) }; }),
  });
};

/** A plan for you: written by the agent, checked by us. by is missing when it is only the plain one from the list. rest: nothing on the list is good for you today.
 *  live: may the agent be asked at all? */
export async function planned(wish, lang = 'en-IN', live = true) {
  const own = plain(wish);
  if (!own) return { rest: true };
  if (!live || !hired()) return { moves: own };
  try {
    const got = object(await agentSays(brief(wish)));
    if (Array.isArray(got?.moves) && !got.moves.length) return { rest: true };
    const moves = sound(got?.moves, wish);
    if (moves) return { moves, why: fair(got.why, lang), by: 'Cowork' };
    console.error('cowork wrote no plan:', JSON.stringify(got)?.slice(0, 200));
  } catch (e) { console.error('cowork', e.detail || e.message); }
  return { moves: own };
}
