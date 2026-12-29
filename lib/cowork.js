// The agent that writes your flight plan. It lives in Sarvam Cowork, where agents are made without code, and answers over the same address as
// Sarvam's Managed Agents (https://docs.sarvam.ai/managed-agents), only without their X-Panja-Origin header. What it was told is in agents/flight-plan.md.
//
// One conversation for each plan, and it is deleted as soon as the answer is here. The agent never learns who asked, and it does not remember anybody.
import crypto from 'node:crypto';
import { SarvamError } from './sarvam.js';
import { MOVES, about, between, heavy, plain, possible, smaller, sound } from '../public/js/moves.js';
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
/** The names of the places. Whoever is going to the gym should not read that this is good for a workout at home. */
const NAMED = { home: /\bat home\b|\bliving room\b|घर|বাড়ি|বাড়ি|ঘর|ઘર|ਘਰ|ଘର|ఇంట|ಮನೆ|வீட்|വീട്/i, gym: /\bgym\b|जिम|জিম|જિમ|ਜਿਮ|ਜਿੰਮ|ଜିମ|జిమ్|ಜಿಮ್|ஜிம்|ജിം|ജിമ്മ/i };
/** The one sentence the agent may say to you. A bad one is left out, and the plan stands without it. */
export function fair(why, lang, where) {
  const s = String(why ?? '').replace(/\s*[–—]\s*/g, ', ').replace(/\s+/g, ' ').replace(/^["“]|["”]$/g, '').trim();
  return usable(s, lang, 28, 180) && !Object.keys(NAMED).some((x) => where && x !== where && NAMED[x].test(s)) && !s.includes('!') && !DOCTOR.test(s) && !NUMBERS.test(s) && !inTrouble(s) && !maybeTrouble(s) ? s : '';
}

/** How many moves: in all, and between the first and the last. The second pair is for the time after a workout that did not happen. */
const MANY = { 10: [['four or five', 'two or three'], ['three or four', 'one or two']], 20: [['six', 'four'], ['five', 'three']], 40: [['eight or nine', 'six or seven'], ['six or seven', 'four or five']] };
const DAY = { legs: 'leg day', push: 'chest day', pull: 'back day' }, TURN = { legs: 'the legs have just had their turn, so now it is mostly for the arms and the back', push: 'the chest has just had its turn, so now it is mostly for the legs and the back', pull: 'the back has just had its turn, so now it is mostly for the legs and the chest' }, SO_MANY = ['', 'one', 'two', 'three', 'four', 'five'];
/** What the agent gets to see. moves: only those that are possible there and not hard on anything that hurts. What nobody knows is left out, or the agent talks about that.
 *  last: what they ticked the last time, see next in moves.js. Who meets the same move again sees that they are getting stronger. focus: legs, push or pull, when they have picked that day.
 *  spent: the same, when the last workout was all about it, only a day or two before. gone: the moves of the plan that they have just seen, when they want another one.
 *  our_rule says what our code has decided already. Without it the agent looks for the reason why nothing in the list is hard on a knee, adds up seconds, and needs half a minute. */
export const brief = ({ when, where, minutes, easy, said, before, language, last = [], focus, spent, gone }) => {
  const may = possible({ where, easy, last, gone }), known = last.map(([id]) => id).filter((id) => between(id) && may.includes(id)), less = smaller(before), [all, middle] = MANY[minutes][+less];
  const day = focus ? may.filter((id) => MOVES[id].for === focus).length : 9, many = about(minutes, before), some = SO_MANY[Math.min(day, many)];
  const spared = focus && day < many && easy.length; // a leg day with a knee that hurts. Then the sentence must not say that the legs lead
  const rule = [
    'This wins wherever your instructions say something else.',
    `Our code has already done points 1 to 3 of them: every move in the list is possible there${easy.length ? `, and what is hard on the ${easy.join(' and the ')} is gone from it` : ''}.${said ? ' Only if "said" names another part that hurts, leave out what is not_with it.' : ''}`,
    `Choose ${all} moves in all: a warm one first, a calm one last, ${middle} in between${less ? ', fewer than usual on purpose, because the last workout did not happen' : ''}.`,
    focus && some ? `It is their ${DAY[focus]}, ${spared ? `but most of what is good for ${focus} is hard on the ${easy.join(' or the ')}, so only` : 'so'} ${some} of those in between are for ${focus}, and the others are for something else.${spared ? ` why says so in a kind way: this time there is less for ${focus}, because the ${easy.join(' and the ')} hurts.` : ''}` : `${said ? `If "said" speaks of a leg day, a chest day or a back day, ${some} of those in between are for legs, push or pull. Otherwise they` : 'They'} are for as many different things as the list has.`,
    spent && `Their last workout was a ${DAY[spent]}, only a day or two before this one. So at most one of those in between is for ${spent}, and why says that in a kind way: ${TURN[spent]}.`,
    where === 'outside' && minutes > 10 ? 'One of them is a long one.' : '',
    where === 'gym' ? `They have come to a gym, so at least ${SO_MANY[heavy(minutes, before)]} of those in between ${minutes > 10 ? 'have' : 'has'} with_weight.` : '',
    known.length ? (less ? 'Take as many of them from done_last_time as fit, because what they know already is the easiest to come back to.' : 'One or two of them come from done_last_time if they fit, so that this person sees themselves getting stronger.') : '',
    'Write 2 rounds and the usual count everywhere, our code changes the numbers and checks the time.',
    'why: write it yourself, directly in the language, without any tool. It only says what this plan is good for. No numbers, no names of moves, no place, and not the words today, tonight or tomorrow, because they read it on the day before as well. Leg day, chest day, back day, workout and plan stay English words in every language, written in its letters.',
    'Nothing here is a trap, and every choice that keeps to this is a good one. Think in five short lines at most, then answer.',
  ];
  return JSON.stringify({
    our_rule: rule.filter(Boolean).join(' '), when, where, minutes, ...(said && { said }), ...(easy.length && { hurts: easy }), ...(known.length && { done_last_time: known }), ...(before.length && { before }), language,
    moves: may.map((id) => { const m = MOVES[id]; return { id, name: m.name, for: m.for, counted_in: m.unit === 's' ? 'seconds' : 'times', usual: m.usual, ...(m.each && { each_side: true }), ...(m.kg && { with_weight: true }), ...(m.most > 400 && { long: true }), ...(said && { not_with: m.not }) }; }),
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
    if (moves) return { moves, why: fair(got.why, lang, wish.where), by: 'Cowork' };
    console.error('cowork wrote no plan:', JSON.stringify(got)?.slice(0, 200));
  } catch (e) { console.error('cowork', e.detail || e.message); }
  return { moves: own };
}
