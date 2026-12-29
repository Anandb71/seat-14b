// Everything that can stand in a flight plan. The agent that writes your plan chooses from this list and from nothing else, so a plan can be
// a bad fit but never a bad idea: beginner's moves, light weights that you choose yourself, nothing you could not stop in the middle of.
//   for   warm, legs, push, pull, core, heart or calm
//   at    where it can be done
//   unit  x: so many times. s: so many seconds. each: for every side. most: how many of them are still a good idea, when that is more than twice the usual
//   not   the parts of the body it is hard on. Whoever says that one of them hurts does not get this move
//   soft  the parts it is a little hard on. Then they only get it when there is nothing else of that kind
//   kg    a machine with weights on it, or a dumbbell. You choose how heavy, and the sheet remembers what you wrote down
//   seat  a machine that you sit in, and somebody else has set the seat before you
// The names and the how-tos in the other ten languages are in cast/tongues, under "moves".
const HOME = 'home', GYM = 'gym', OUT = 'outside', ALL = [HOME, GYM, OUT];

export const MOVES = {
  march: { for: 'warm', at: ALL, unit: 's', usual: 90, not: [], soft: ['knee'], name: 'March on the spot', how: 'Knees as high as is comfortable, and let the arms come along.' },
  circles: { for: 'warm', at: ALL, unit: 's', usual: 40, not: ['shoulder'], name: 'Arm circles', how: 'Small ones first, then bigger ones. Half of the time forwards, half backwards.' },
  stroll: { for: 'warm', at: [OUT, GYM], unit: 's', usual: 240, most: 480, not: ['ankle'], name: 'Easy walk', how: 'So slow that you could tell somebody a whole story.' },
  bike: { for: 'warm', at: [GYM], unit: 's', usual: 300, most: 600, not: ['knee'], name: 'Exercise bike, light', how: 'The lightest gear. You are only waking up your legs.' },

  chair: { for: 'legs', at: [HOME], unit: 'x', usual: 10, not: ['knee'], name: 'Up from a chair', how: 'Sit down slowly, then stand up without using your hands.' },
  squat: { for: 'legs', at: ALL, unit: 'x', usual: 10, not: ['knee', 'back'], name: 'Squats', how: 'Feet as wide as your shoulders. Sit back as if there were a chair, and only as low as it feels good.' },
  bridge: { for: 'legs', at: [HOME, GYM], unit: 'x', usual: 10, not: ['back'], name: 'Hip bridge', how: 'Lie on your back, feet on the floor. Lift your hips, hold for one breath, come down slowly.' },
  heels: { for: 'legs', at: ALL, unit: 'x', usual: 15, not: ['ankle'], name: 'Heel raises', how: 'One hand on the wall. Up on your toes, and take your time coming down.' },
  step: { for: 'legs', at: ALL, unit: 'x', each: true, usual: 8, not: ['knee', 'ankle'], name: 'Step ups', how: 'One solid step. Up, stand tall, down again. Then the other leg.' },
  press: { for: 'legs', at: [GYM], unit: 'x', kg: true, seat: true, usual: 12, not: ['knee', 'back'], name: 'Leg press, light', how: 'So light that you could do three more at the end. Do not lock your knees.' },
  goblet: { for: 'legs', at: [GYM], unit: 'x', kg: true, usual: 10, not: ['knee', 'back', 'wrist'], name: 'Squats with a dumbbell, light', how: 'Hold it in front of your chest with both hands. Sit back as if there were a chair.' },
  curl: { for: 'legs', at: [GYM], unit: 'x', kg: true, seat: true, usual: 12, not: ['knee'], name: 'Leg curl machine, light', how: 'Pull your heels towards you, and let them go back slowly.' },
  extend: { for: 'legs', at: [GYM], unit: 'x', kg: true, seat: true, usual: 12, not: ['knee'], name: 'Leg extension machine, light', how: 'Stretch your legs without a jerk, hold for one breath, and come down slowly.' },

  wall: { for: 'push', at: [HOME, OUT], unit: 'x', usual: 10, not: ['shoulder', 'wrist'], name: 'Push ups against a wall', how: 'Hands on the wall, one step back. Bend your arms, and push the building away.' },
  table: { for: 'push', at: ALL, unit: 'x', usual: 8, not: ['shoulder', 'wrist'], name: 'Push ups on a bench', how: 'Hands on a bench or a heavy table that cannot slide. Your body stays one straight line.' },
  chest: { for: 'push', at: [GYM], unit: 'x', kg: true, seat: true, usual: 12, not: ['shoulder', 'wrist'], name: 'Chest press machine, light', how: 'Breathe out while you push. The last one should still look easy.' },
  bench: { for: 'push', at: [GYM], unit: 'x', kg: true, usual: 10, not: ['shoulder', 'wrist'], name: 'Dumbbell bench press, light', how: 'Lie on the bench, a dumbbell in each hand. Push them up, and let them come down slowly.' },
  overhead: { for: 'push', at: [GYM], unit: 'x', kg: true, seat: true, usual: 10, not: ['shoulder', 'wrist', 'back'], name: 'Shoulder press machine, light', how: 'Sit tall and push up. Stop just before your elbows are straight.' },
  triceps: { for: 'push', at: [GYM], unit: 'x', kg: true, usual: 12, not: ['shoulder', 'wrist'], name: 'Triceps pushdown, light', how: 'Keep your elbows at your sides. Push the bar down, and let it come up slowly.' },
  punch: { for: 'heart', at: [HOME, GYM], unit: 's', usual: 40, not: ['shoulder', 'wrist'], name: 'Punches in the air', how: 'Loose fists, small steps. Nobody is hitting back.' },

  swim: { for: 'pull', at: [HOME, GYM], unit: 'x', each: true, usual: 8, not: ['back', 'shoulder'], name: 'Swimming on the floor', how: 'Lie on your belly. Lift one arm and the other leg a little, then change sides.' },
  row: { for: 'pull', at: [GYM], unit: 'x', kg: true, seat: true, usual: 12, not: ['back', 'shoulder'], name: 'Seated row, light', how: 'Sit tall and pull your elbows back, as if you wanted to put them into your back pockets.' },
  lat: { for: 'pull', at: [GYM], unit: 'x', kg: true, seat: true, usual: 10, not: ['shoulder'], name: 'Lat pulldown, light', how: 'Pull the bar down to your collarbone, in front of you, and let it go up slowly.' },
  onearm: { for: 'pull', at: [GYM], unit: 'x', each: true, kg: true, usual: 10, not: ['back', 'shoulder', 'wrist'], name: 'One arm row, light', how: 'One hand on a bench, back straight. Pull the dumbbell up to your hip, then change sides.' },
  biceps: { for: 'pull', at: [GYM], unit: 'x', kg: true, usual: 12, not: ['shoulder', 'wrist'], name: 'Biceps curls, light', how: 'Elbows at your sides. Up without any swing, and down slowly.' },

  plank: { for: 'core', at: [HOME, GYM], unit: 's', usual: 20, not: ['back', 'shoulder', 'knee'], name: 'Plank on your knees', how: 'On your elbows and knees, one straight line. Keep breathing, that is the trick.' },
  beetle: { for: 'core', at: [HOME, GYM], unit: 'x', each: true, usual: 6, not: ['back'], name: 'The beetle', how: 'On your back, arms and knees up. Lower one arm and the other leg slowly, then change sides.' },
  dog: { for: 'core', at: [HOME, GYM], unit: 'x', each: true, usual: 6, not: ['wrist', 'knee'], name: 'Arm and leg, on all fours', how: 'Stretch one arm forwards and the other leg back. Hold for one breath, then change sides.' },

  brisk: { for: 'heart', at: [OUT, GYM], unit: 's', usual: 600, most: 1500, not: ['ankle'], soft: ['knee'], name: 'Brisk walk', how: 'You can still talk, but you would not want to sing.' },
  jog: { for: 'heart', at: [OUT, GYM], unit: 's', usual: 300, most: 900, not: ['knee', 'back', 'ankle'], name: 'Easy jog', how: 'Slower than you think. Walk whenever you like, it still counts.' },
  stairs: { for: 'heart', at: [HOME, OUT], unit: 's', usual: 90, not: ['knee', 'ankle'], name: 'Up the stairs', how: 'Walk up at your own pace, one hand near the rail. Coming down is the break.' },
  dance: { for: 'heart', at: [HOME], unit: 's', usual: 180, most: 240, not: ['ankle', 'knee'], name: 'One song, dancing', how: 'Any song. Any dance. Curtains are allowed.' },

  calf: { for: 'calm', at: ALL, unit: 's', each: true, usual: 30, not: ['ankle'], name: 'Calf stretch', how: 'Hands on a wall, one leg behind you with the heel on the floor. Then the other one.' },
  door: { for: 'calm', at: [HOME, GYM], unit: 's', usual: 30, not: ['shoulder'], name: 'Open chest in a doorway', how: 'Forearms on the door frame, one small step forward, until it pulls a little.' },
  legsup: { for: 'calm', at: [HOME, GYM], unit: 's', usual: 90, not: [], name: 'Legs up', how: 'Lie down with your calves on a chair or a bench. Breathe as slowly as on the plane.' },
  slowdown: { for: 'calm', at: [OUT, GYM], unit: 's', usual: 180, not: [], name: 'Slow walk home', how: 'Get slower until your breath is quiet again.' },
};

/** Neither the first nor the last: what you have really come for. */
export const between = (id) => !['warm', 'calm'].includes(MOVES[id].for);

export const PLACES = [GYM, HOME, OUT];
export const LENGTHS = [10, 20, 40]; // minutes
/** Leg day, chest day, back day. Then most of the moves in the middle are for that, whoever has written the plan. One less after a workout that did not happen, because then the whole plan is smaller. */
export const DAYS = ['legs', 'push', 'pull'];
const ABOUT = { 10: 2, 20: 3, 40: 5 };
export const about = (minutes, before) => ABOUT[minutes] - (smaller(before) ? 1 : 0);
/** And in a gym at least so many of them have a weight. What needs none you can do at home. */
export const WEIGHTS = { 10: 1, 20: 2, 40: 4 };
/** The kinds of day that this place has moves for. Outside nobody finds a machine for their back. */
export const daysAt = (where, easy) => DAYS.filter((d) => allowed(where, easy).some((id) => MOVES[id].for === d));
export const PARTS = ['knee', 'back', 'shoulder', 'wrist', 'ankle'];
const ORDER = ['warm', 'heart', 'legs', 'push', 'pull', 'core', 'calm'];

const MOST = 4; // rounds
const most = (id) => MOVES[id].most || (MOVES[id].kg ? 15 : MOVES[id].usual * 2); // a long walk is still a walk, but thirty squats are not ten. After fifteen times on a machine it is the weight that wants to grow

/** Seconds that so many rounds of a move take: three for every time, fifty to catch your breath before the next round, and half a minute to get to the next move. */
export function takes([id, rounds, count]) {
  const m = MOVES[id], once = (m.unit === 's' ? count : count * 3) * (m.each ? 2 : 1);
  return rounds * once + (rounds - 1) * 50 + 30;
}
export const long = (list) => list.reduce((a, m) => a + takes(m), 0);

/** The moves somebody may get: possible at that place, and not hard on anything that hurts.
 *  Squats with a dumbbell are squats, so there is only one of the two: the one that you ticked the last time, otherwise the one with the weight. */
export function allowed(where, easy = [], last = []) {
  const all = Object.keys(MOVES).filter((id) => MOVES[id].at.includes(where) && !MOVES[id].not.some((p) => easy.includes(p)));
  const good = (id) => !MOVES[id].soft?.some((p) => easy.includes(p)), knows = (id) => last?.some((m) => m[0] === id);
  const twice = all.includes('goblet') && (knows('squat') && !knows('goblet') ? 'goblet' : 'squat');
  return all.filter((id) => id !== twice && (good(id) || !all.some((x) => MOVES[x].for === MOVES[id].for && good(x))));
}

const LONG_AGO = 14; // days. After that a move comes back the way it was
/** How often this time? A little more than when you last ticked it, however far the agent would like to jump. Null when you never have.
 *  last: [[id, rounds, count, how many days ago], ...], see lastTime in log.js. Nobody has to get better at warming up. missed: you did not go the last time. Then it is as much as before, and that is enough. */
export function next(id, last = [], missed = false) {
  const [, , count, days] = last.find((m) => m[0] === id) || [], { for: kind, unit, usual, most: far } = MOVES[id];
  if (!count || kind === 'warm' || kind === 'calm') return null;
  const step = missed || days > LONG_AGO ? 0 : far ? Math.max(30, usual / 10) : unit === 's' ? (usual < 60 ? 5 : 10) : 1;
  return Math.min(most(id), count + step);
}
/** The same from a browser that anybody can edit: only moves and numbers that a plan of ours could have had. */
export const ticked = (last) => (Array.isArray(last) ? last : []).filter((m) => Array.isArray(m) && Object.hasOwn(MOVES, m[0]) && m.slice(1, 4).every((n) => Number.isInteger(n) && n >= 0) && m[2] > 0 && m[2] <= most(m[0])).slice(0, Object.keys(MOVES).length).map((m) => m.slice(0, 4));

/** The same once more: a little more of what you have ticked, and what you left out as it was, inside the time that you have. What hurts by now is gone. But when the warm start goes with it, or all that the day
 *  was about, or half of the plan, then it is not the same any more. Null, and you get a new one. */
export function repeat(list, { where, minutes, focus, easy = [], last = [] }) {
  const all = ticked(list).map(([id, rounds, count]) => [id, Math.min(MOST, Math.max(1, rounds)), count]), out = all.filter(([id]) => MOVES[id].at.includes(where) && !MOVES[id].not.some((p) => easy.includes(p))).map(([id, rounds, count]) => [id, rounds, next(id, last) ?? count]);
  const has = (l, k) => l.some(([id]) => MOVES[id].for === k), gone = (k) => has(all, k) && !has(out, k);
  if (gone('warm') || gone(focus) || long(out) < long(all) / 2 || !out.some(([id]) => between(id))) return null;
  return minutes && long(out) > minutes * 60 ? sound(out.map(([id, rounds, count]) => ({ id, rounds, count })), { where, minutes, easy, last, focus }) : out;
}

/** How many different moves between the first and the last one. The second number is for the time after a workout that did not happen. */
const MANY = { 10: [3, 2], 20: [5, 4], 40: [7, 5] };
/** Was the last one skipped? Then the next plan has fewer things in it, on purpose. before: your last few evenings, the newest first */
export const smaller = (before) => before?.[0]?.went === false;
/** How many of them need a machine or a dumbbell, in a gym. One less in the smaller plan, or there is no room for anything else. */
export const heavy = (minutes, before) => WEIGHTS[minutes] - (minutes > 20 && smaller(before) ? 1 : 0);

/** "Write another one." Then the moves of the one that you have seen stay away, as long as there is something else for the same part of you, and for a gym enough with a weight. But two that you know from the last time
 *  may come back, because you are getting better at them. seen: its moves. The ids that are gone. */
export function others(seen, { where, minutes, easy, last, before, focus }) {
  const all = allowed(where, easy, last), known = new Set(ticked(seen).map(([id]) => id).filter((id) => between(id) && last?.some((m) => m[0] === id)).slice(0, 2));
  let left = all;
  for (const [id] of ticked(seen)) {
    const rest = left.filter((x) => x !== id), many = (right) => rest.filter(right).length;
    if (!known.has(id) && many((x) => MOVES[x].for === MOVES[id].for) && (where !== GYM || many((x) => MOVES[x].kg) >= heavy(minutes, before)) && (MOVES[id].for !== focus || many((x) => MOVES[x].for === focus) >= about(minutes, before))) left = rest;
  }
  return all.filter((id) => !left.includes(id));
}
/** The moves for this wish: possible there, not hard on what hurts, and without those that you have just seen. */
export const possible = ({ where, easy, last, gone = [] }) => allowed(where, easy, last).filter((id) => !gone.includes(id));

/** What the agent has written, made safe: known moves only, each of them once, sensible numbers, a warm one first and a calm one last, inside the time you have.
 *  spent: legs, push or pull, when the last workout was all about that and only a day or two before. Then there is one of those at most, without a third round.
 *  Null when nothing is left that deserves the name. */
export function sound(list, { where, minutes, easy, last, said, before, focus, spent, gone }) {
  const may = possible({ where, easy, last, gone }), tired = (id) => Boolean(spent) && MOVES[id].for === spent;
  const room = minutes * 60 * (smaller(before) ? 0.7 : 1); // whoever did not go the last time gets a plan that is over sooner than they expect
  const [was, wasRounds] = [2, 1].map((i) => (id) => last?.find((m) => m[0] === id)?.[i] || 0);
  const half = (id) => Math.ceil(MOVES[id].usual / 2);
  /** How far you walk at most: outside that is what you have come for, and between four walls it is one thing of many. To warm up nobody needs ten minutes. */
  const whole = (s) => Math.floor(s / 60) * 60; // nobody cycles for seven and a half minutes to get warm
  const share = (id) => whole(room * (MOVES[id].for === 'warm' ? 0.25 : MOVES[id].for === 'calm' || where === OUT ? 0.6 : 0.3));
  const far = (id) => Boolean(MOVES[id].most), cap = (id) => Math.min(most(id), far(id) ? share(id) : Infinity, MOVES[id].for === 'warm' ? Math.max(MOVES[id].usual, whole(MOVES[id].usual * 1.5)) : Infinity);
  const again = (id, n = next(id, last, smaller(before))) => n && Math.min(n, far(id) ? Math.max(cap(id), Math.min(was(id), room * 0.75)) : n); // but whoever has walked further than that does not have to turn round
  const seen = new Set();
  let out = (Array.isArray(list) ? list : []).flatMap((m) => {
    const id = String(m?.id ?? ''), usual = MOVES[id]?.usual;
    if (!may.includes(id) || seen.has(id)) return [];
    seen.add(id);
    let count = Math.round(Number(m.count)) || usual, rounds = Math.min(MOST, Math.max(1, Math.round(Number(m.rounds)) || 1, wasRounds(id)));
    if (far(id)) count = Math.max(60, whole(count * rounds + 30)); // nobody walks for seven minutes three times
    if (far(id) || MOVES[id].for === 'warm' || MOVES[id].for === 'calm') rounds = 1;
    return [[id, rounds, again(id) ?? Math.min(cap(id), Math.max(half(id), count))]];
  });
  const kind = (m) => MOVES[m[0]].for;
  const first = out.find((m) => kind(m) === 'warm'), end = out.findLast((m) => kind(m) === 'calm');
  const few = MANY[minutes][+smaller(before)];
  const middle = out.filter((m) => m !== first && m !== end && kind(m) !== 'warm' && kind(m) !== 'calm').filter((m, i, all) => !tired(m[0]) || all.findIndex((x) => tired(x[0])) === i).slice(0, few);
  for (const m of middle) if (tired(m[0])) m[1] = Math.min(2, m[1]);
  if (!middle.length) return null;
  /** A move that the agent did not think of, the way you know it, or the usual way. */
  const added = (id) => [id, far(id) ? 1 : Math.max(1, wasRounds(id)), again(id) ?? Math.min(cap(id), MOVES[id].usual)];
  const theirs = may.filter((id) => MOVES[id].for === focus).sort((a, b) => Boolean(MOVES[b].kg) - Boolean(MOVES[a].kg));
  for (const id of theirs.filter((x) => !middle.some((m) => m[0] === x))) {
    if (middle.filter((m) => kind(m) === focus).length >= about(minutes, before)) break;
    const m = added(id);
    if (minutes > 10) m[1] = Math.max(2, m[1]); // and where the time is short, something else gives way
    middle.splice(middle.length < few ? middle.length : middle.findLastIndex((x) => kind(x) !== focus), middle.length < few ? 0 : 1, m);
  }
  if (focus) middle.sort((a, b) => (kind(b) === focus) - (kind(a) === focus)); // and they come first, while you are fresh
  const loads = new Set(out.flatMap(([id]) => MOVES[id].not)), fair = (id) => !(tired(id) && middle.some((m) => tired(m[0]))) && (!said || MOVES[id].not.every((p) => loads.has(p))); // if you have said something, the agent may have a reason to leave your shoulders alone. So we do not bring them in either
  const many = (id) => middle.filter((m) => kind(m) === MOVES[id].for).length;
  /** In a gym a move with a weight takes the place of one without: for the same part of the body first, and if that has none, something for your arms or your back instead of a walk
   *  or a plank. Never for something that you did the last time. */
  if (where === GYM) {
    const enough = () => middle.filter(([id]) => MOVES[id].kg).length >= heavy(minutes, before), free = (m) => !MOVES[m[0]].kg && !was(m[0]);
    const swap = (m, right) => {
      const id = may.filter((x) => MOVES[x].kg && right(x) && fair(x) && !middle.some(([y]) => y === x)).sort((a, b) => Boolean(was(b)) - Boolean(was(a)) || many(a) - many(b))[0];
      if (id) middle.splice(middle.indexOf(m), 1, [id, m[1], added(id)[2]]);
    };
    for (const m of middle.filter(free)) if (!enough()) swap(m, (x) => MOVES[x].for === kind(m));
    for (const k of ['heart', 'core']) for (const m of middle.filter((m) => free(m) && kind(m) === k)) if (!enough()) swap(m, () => true);
  }
  const any = (k) => { const all = may.filter((x) => MOVES[x].for === k), id = all.find(fair) || all[0]; return id && [id, 1, Math.min(cap(id), MOVES[id].usual)]; };
  out = [first || any('warm'), ...middle, end || any('calm')].filter(Boolean);
  /** A plan for forty minutes should not be over after twelve, and it is more than one long walk: two rounds of everything, then one move more, of a kind that there is
   *  least of, then a third round, then a little longer on your feet, and at the very end a fourth round, but not after a workout that did not happen. */
  const fill = () => {
    while (long(out) < room * 0.85) {
      const thin = (n) => middle.filter((m) => m[1] < (tired(m[0]) ? 2 : n) && !far(m[0])).sort((a, b) => a[1] - b[1])[0];
      const walks = (id) => where === OUT && far(id), known = (id) => Boolean(was(id)) && !far(id);
      const more = middle.length < few && may.filter((id) => fair(id) && !out.some(([x]) => x === id) && between(id)).sort((a, b) => many(a) - many(b) || walks(b) - walks(a) || (where === GYM && (known(b) - known(a) || Boolean(MOVES[b].kg) - Boolean(MOVES[a].kg))))[0];
      const walk = out.filter((m) => far(m[0]) && m[2] < cap(m[0])).sort((a, b) => (kind(b) === 'heart') - (kind(a) === 'heart'))[0];
      const round = thin(2) || (!more && (thin(3) || (!walk && !smaller(before) && thin(MOST))));
      if (round) round[1]++;
      else if (more) {
        const m = added(more), first = middle.filter((x) => kind(x) === focus).length;
        while (m[1] > 1 && long(out) + takes(m) > room) m[1]--;
        if (kind(m) === focus) { out.splice(out.indexOf(middle[0]) + first, 0, m); middle.splice(first, 0, m); } else { middle.push(m); out.splice(out.length - (kind(out.at(-1)) === 'calm' ? 1 : 0), 0, m); }
      } else if (walk) walk[2] = Math.min(cap(walk[0]), Math.ceil((walk[2] * 1.25) / 60) * 60);
      else break;
    }
  };
  /** Too much for the time: a round less where there are more of them than the last time, then whatever takes longest gets shorter, but not shorter than the last time.
   *  Only when that is not enough somebody has to do less than before, and at the very end there is one move less. */
  const least = (id) => Math.min(half(id), cap(id));
  const trim = () => {
    const before = (id) => Math.max(least(id), Math.min(again(id) || 0, was(id)));
    const rounds = (least) => out.filter((m) => m[1] > least(m[0])).sort((a, b) => (kind(a) === focus) - (kind(b) === focus) || b[1] - least(b[0]) - (a[1] - least(a[0])))[0]; // what the day is about gives way last
    const longest = (least) => out.filter((m) => m[2] > least(m[0])).sort((a, b) => takes(b) - takes(a))[0];
    const shorter = (m, least) => { const n = m[2] * 0.75; m[2] = Math.max(least(m[0]), far(m[0]) && n >= 120 ? whole(n) : Math.floor(n)); };
    while (long(out) > room) {
      const one = () => 1, asBefore = (id) => wasRounds(id) || (MOVES[id].for === focus ? 2 : 1);
      let m;
      if ((m = rounds(asBefore))) m[1]--;
      else if ((m = longest(before))) shorter(m, before);
      else if ((m = rounds(one))) m[1]--;
      else if ((m = longest(least))) shorter(m, least);
      else if (out.length > 3) middle.splice(middle.indexOf(out.splice(-2, 1)[0]), 1);
      else break;
    }
  };
  fill();
  trim();
  fill(); // a whole move less can be too much
  trim();
  return out;
}

/** The plan that is always there: when the agent is late, asleep, or has written nonsense. Every evening of the week it is a slightly different one. */
export function plain({ where, minutes, easy, last, before, focus, spent, gone, day = new Date().getDay() }) {
  const may = possible({ where, easy, last, gone });
  const pick = (k, i = 0) => { const all = may.filter((id) => MOVES[id].for === k); return all.length ? all[(day + i) % all.length] : null; };
  const kinds = minutes <= 10 ? ['warm', 'legs', 'push', 'calm'] : ['warm', ...(focus && minutes < 40 ? [] : ['heart']), 'legs', 'push', 'core', 'calm', ...(minutes > 20 ? ['pull'] : [])];
  const rounds = minutes <= 10 ? 1 : minutes <= 20 ? 2 : 3;
  const ids = [...new Set([...kinds.map((k) => pick(k)), minutes > 20 && spent !== 'legs' && pick('legs', 1)].filter(Boolean))];
  if (!ids.some(between)) { const x = may.find(between); if (x) ids.splice(1, 0, x); }
  return sound(ids.sort((a, b) => ORDER.indexOf(MOVES[a].for) - ORDER.indexOf(MOVES[b].for)).map((id) => ({ id, rounds, count: MOVES[id].usual })), { where, minutes, easy, last, before, focus, spent, gone });
}
