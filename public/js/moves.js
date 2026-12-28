// Everything that can stand in a flight plan. The agent that writes your plan chooses from this list and from nothing else, so a plan can be
// a bad fit but never a bad idea: beginner's moves, no weights in kilos, nothing you could not stop in the middle of.
//   for   warm, legs, push, pull, core, heart or calm
//   at    where it can be done
//   unit  x: so many times. s: so many seconds. each: for every side. most: how many of them are still a good idea, when that is more than twice the usual
//   not   the parts of the body it is hard on. Whoever says that one of them hurts does not get this move
// The names and the how-tos in the other ten languages are in cast/tongues, under "moves".
const HOME = 'home', GYM = 'gym', OUT = 'outside', ALL = [HOME, GYM, OUT];

export const MOVES = {
  march: { for: 'warm', at: ALL, unit: 's', usual: 90, not: [], name: 'March on the spot', how: 'Knees as high as is comfortable, and let the arms come along.' },
  circles: { for: 'warm', at: ALL, unit: 's', usual: 40, not: ['shoulder'], name: 'Arm circles', how: 'Small ones first, then bigger ones. Half of the time forwards, half backwards.' },
  stroll: { for: 'warm', at: [OUT, GYM], unit: 's', usual: 240, most: 480, not: ['ankle'], name: 'Easy walk', how: 'So slow that you could tell somebody a whole story.' },
  bike: { for: 'warm', at: [GYM], unit: 's', usual: 300, most: 600, not: ['knee'], name: 'Exercise bike, light', how: 'The lightest gear. You are only waking up your legs.' },

  chair: { for: 'legs', at: [HOME, GYM], unit: 'x', usual: 10, not: ['knee'], name: 'Up from a chair', how: 'Sit down slowly, then stand up without using your hands.' },
  squat: { for: 'legs', at: ALL, unit: 'x', usual: 10, not: ['knee', 'back'], name: 'Squats', how: 'Feet as wide as your shoulders. Sit back as if there were a chair, and only as low as it feels good.' },
  bridge: { for: 'legs', at: [HOME, GYM], unit: 'x', usual: 10, not: ['back'], name: 'Hip bridge', how: 'Lie on your back, feet on the floor. Lift your hips, hold for one breath, come down slowly.' },
  heels: { for: 'legs', at: ALL, unit: 'x', usual: 15, not: ['ankle'], name: 'Heel raises', how: 'One hand on the wall. Up on your toes, and take your time coming down.' },
  step: { for: 'legs', at: ALL, unit: 'x', each: true, usual: 8, not: ['knee', 'ankle'], name: 'Step ups', how: 'One solid step. Up, stand tall, down again. Then the other leg.' },
  press: { for: 'legs', at: [GYM], unit: 'x', usual: 12, not: ['knee', 'back'], name: 'Leg press, light', how: 'So light that you could do three more at the end. Do not lock your knees.' },

  wall: { for: 'push', at: ALL, unit: 'x', usual: 10, not: ['shoulder', 'wrist'], name: 'Push ups against a wall', how: 'Hands on the wall, one step back. Bend your arms, and push the building away.' },
  table: { for: 'push', at: ALL, unit: 'x', usual: 8, not: ['shoulder', 'wrist'], name: 'Push ups on a bench', how: 'Hands on a bench or a heavy table that cannot slide. Your body stays one straight line.' },
  chest: { for: 'push', at: [GYM], unit: 'x', usual: 12, not: ['shoulder', 'wrist'], name: 'Chest press machine, light', how: 'Breathe out while you push. The last one should still look easy.' },
  punch: { for: 'heart', at: [HOME, GYM], unit: 's', usual: 40, not: ['shoulder', 'wrist'], name: 'Punches in the air', how: 'Loose fists, small steps. Nobody is hitting back.' },

  swim: { for: 'pull', at: [HOME, GYM], unit: 'x', each: true, usual: 8, not: ['back', 'shoulder'], name: 'Swimming on the floor', how: 'Lie on your belly. Lift one arm and the other leg a little, then change sides.' },
  row: { for: 'pull', at: [GYM], unit: 'x', usual: 12, not: ['back', 'shoulder'], name: 'Seated row, light', how: 'Sit tall and pull your elbows back, as if you wanted to put them into your back pockets.' },
  lat: { for: 'pull', at: [GYM], unit: 'x', usual: 10, not: ['shoulder'], name: 'Lat pulldown, light', how: 'Pull the bar down to your collarbone, in front of you, and let it go up slowly.' },

  plank: { for: 'core', at: [HOME, GYM], unit: 's', usual: 20, not: ['back', 'shoulder', 'knee'], name: 'Plank on your knees', how: 'On your elbows and knees, one straight line. Keep breathing, that is the trick.' },
  beetle: { for: 'core', at: [HOME, GYM], unit: 'x', each: true, usual: 6, not: ['back'], name: 'The beetle', how: 'On your back, arms and knees up. Lower one arm and the other leg slowly, then change sides.' },
  dog: { for: 'core', at: [HOME, GYM], unit: 'x', each: true, usual: 6, not: ['wrist', 'knee'], name: 'Arm and leg, on all fours', how: 'Stretch one arm forwards and the other leg back. Hold for one breath, then change sides.' },

  brisk: { for: 'heart', at: [OUT, GYM], unit: 's', usual: 600, most: 1500, not: ['ankle'], name: 'Brisk walk', how: 'You can still talk, but you would not want to sing.' },
  jog: { for: 'heart', at: [OUT, GYM], unit: 's', usual: 300, most: 900, not: ['knee', 'back', 'ankle'], name: 'Easy jog', how: 'Slower than you think. Walk whenever you like, it still counts.' },
  stairs: { for: 'heart', at: [HOME, OUT], unit: 's', usual: 90, not: ['knee', 'ankle'], name: 'Up the stairs', how: 'Walk up at your own pace, one hand near the rail. Coming down is the break.' },
  dance: { for: 'heart', at: [HOME], unit: 's', usual: 180, most: 240, not: ['ankle', 'knee'], name: 'One song, dancing', how: 'Any song. Any dance. Curtains are allowed.' },

  calf: { for: 'calm', at: ALL, unit: 's', each: true, usual: 30, not: ['ankle'], name: 'Calf stretch', how: 'Hands on a wall, one leg behind you with the heel on the floor. Then the other one.' },
  door: { for: 'calm', at: [HOME, GYM], unit: 's', usual: 30, not: ['shoulder'], name: 'Open chest in a doorway', how: 'Forearms on the door frame, one small step forward, until it pulls a little.' },
  legsup: { for: 'calm', at: [HOME, GYM], unit: 's', usual: 90, not: [], name: 'Legs up', how: 'Lie down with your calves on a chair or a bench. Breathe as slowly as on the plane.' },
  slowdown: { for: 'calm', at: [OUT, GYM], unit: 's', usual: 180, not: [], name: 'Slow walk home', how: 'Get slower until your breath is quiet again.' },
};

export const PLACES = ALL;
export const LENGTHS = [10, 20, 40]; // minutes
export const PARTS = ['knee', 'back', 'shoulder', 'wrist', 'ankle'];
const ORDER = ['warm', 'heart', 'legs', 'push', 'pull', 'core', 'calm'];

const MOST = 4; // rounds
const most = (id) => MOVES[id].most || MOVES[id].usual * 2; // a long walk is still a walk, but thirty squats are not ten

/** Seconds that so many rounds of a move take, with a rest after each of them. */
export function takes([id, rounds, count]) {
  const m = MOVES[id], once = (m.unit === 's' ? count : count * 3) * (m.each ? 2 : 1);
  return rounds * once + (rounds - 1) * 40 + 15;
}
export const long = (list) => list.reduce((a, m) => a + takes(m), 0);

/** The moves somebody may get: possible at that place, and not hard on anything that hurts. */
export const allowed = (where, easy = []) => Object.keys(MOVES).filter((id) => MOVES[id].at.includes(where) && !MOVES[id].not.some((p) => easy.includes(p)));

/** What the agent has written, made safe: known moves only, each of them once, sensible numbers, a warm one first and a calm one last, inside the time you have.
 *  Null when nothing is left that deserves the name. */
export function sound(list, { where, minutes, easy }) {
  const may = allowed(where, easy);
  const seen = new Set();
  let out = (Array.isArray(list) ? list : []).flatMap((m) => {
    const id = String(m?.id ?? ''), usual = MOVES[id]?.usual;
    if (!may.includes(id) || seen.has(id)) return [];
    seen.add(id);
    let count = Math.round(Number(m.count)) || usual, rounds = Math.min(MOST, Math.max(1, Math.round(Number(m.rounds)) || 1));
    if (MOVES[id].most) count *= rounds; // nobody walks for seven minutes three times
    if (MOVES[id].most || MOVES[id].for === 'warm' || MOVES[id].for === 'calm') rounds = 1;
    return [[id, rounds, Math.min(most(id), Math.max(Math.ceil(usual / 2), count))]];
  });
  const kind = (m) => MOVES[m[0]].for;
  const first = out.find((m) => kind(m) === 'warm'), last = out.findLast((m) => kind(m) === 'calm');
  const room = minutes * 60, few = minutes <= 10 ? 3 : minutes <= 20 ? 5 : 7;
  const middle = out.filter((m) => m !== first && m !== last && kind(m) !== 'warm' && kind(m) !== 'calm').slice(0, few);
  if (!middle.length) return null;
  const any = (k) => { const id = may.find((x) => MOVES[x].for === k); return id && [id, 1, MOVES[id].usual]; };
  out = [first || any('warm'), ...middle, last || any('calm')].filter(Boolean);
  const half = (id) => Math.ceil(MOVES[id].usual / 2);
  const upTo = (m) => (kind(m) === 'warm' ? MOVES[m[0]].usual * 1.5 : most(m[0])); // nobody wants to warm up for ten minutes
  /** A plan for forty minutes should not be over after twelve: a round more where there are fewest, then a little longer on your feet, then one move more. */
  const fill = () => {
    while (long(out) < room * 0.75) {
      const least = middle.filter((m) => m[1] < 3 && !MOVES[m[0]].most).sort((a, b) => a[1] - b[1])[0];
      const walk = out.filter((m) => MOVES[m[0]].most && m[2] < upTo(m)).sort((a, b) => (kind(b) === 'heart') - (kind(a) === 'heart'))[0];
      const walks = (id) => Boolean(MOVES[id].most) === minutes > 20, known = (id) => middle.some((m) => kind(m) === MOVES[id].for); // for a long plan a long walk, for a short one something that is not in it yet
      const more = middle.length < few && may.filter((id) => !out.some(([x]) => x === id) && !['warm', 'calm'].includes(MOVES[id].for)).sort((a, b) => walks(b) - walks(a) || known(a) - known(b))[0];
      const fourth = middle.find((m) => m[1] < MOST && !MOVES[m[0]].most);
      if (least) least[1]++;
      else if (walk) walk[2] = Math.min(upTo(walk), Math.ceil((walk[2] * 1.25) / 30) * 30);
      else if (more) {
        const { usual, most: far } = MOVES[more], left = Math.round((room * 0.85 - long(out)) / 30) * 30;
        const m = [more, 1, far ? Math.min(far, Math.max(Math.ceil(usual / 2), left)) : usual];
        middle.push(m);
        out.splice(out.length - (kind(out.at(-1)) === 'calm' ? 1 : 0), 0, m);
      } else if (fourth) fourth[1]++; else break;
    }
  };
  /** Too much for the time: a round less where there are most, then whatever takes longest gets shorter, then one move less. */
  const trim = () => {
    while (long(out) > room) {
      const most = out.reduce((a, m) => (m[1] > a[1] ? m : a));
      const [longest] = out.filter((m) => m[2] > half(m[0])).sort((a, b) => takes(b) - takes(a));
      if (most[1] > 1) most[1]--;
      else if (longest) longest[2] = Math.max(half(longest[0]), Math.floor(longest[2] * 0.75));
      else if (out.length > 3) middle.splice(middle.indexOf(out.splice(-2, 1)[0]), 1);
      else break;
    }
  };
  fill();
  trim();
  fill(); // a whole move less can be too much
  return out;
}

/** The plan that is always there: when the agent is late, asleep, or has written nonsense. Every evening of the week it is a slightly different one. */
export function plain({ where, minutes, easy, day = new Date().getDay() }) {
  const may = allowed(where, easy);
  const pick = (k, i = 0) => { const all = may.filter((id) => MOVES[id].for === k); return all.length ? all[(day + i) % all.length] : null; };
  const kinds = minutes <= 10 ? ['warm', 'legs', 'push', 'calm'] : ['warm', 'heart', 'legs', 'push', 'core', 'calm', ...(minutes > 20 ? ['pull'] : [])];
  const rounds = minutes <= 10 ? 1 : minutes <= 20 ? 2 : 3;
  const ids = [...new Set([...kinds.map((k) => pick(k)), minutes > 20 && pick('legs', 1)].filter(Boolean))];
  if (!ids.some((id) => !['warm', 'calm'].includes(MOVES[id].for))) { const x = may.find((id) => !['warm', 'calm'].includes(MOVES[id].for)); if (x) ids.splice(1, 0, x); }
  return sound(ids.sort((a, b) => ORDER.indexOf(MOVES[a].for) - ORDER.indexOf(MOVES[b].for)).map((id) => ({ id, rounds, count: MOVES[id].usual })), { where, minutes, easy });
}
