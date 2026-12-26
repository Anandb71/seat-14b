// New lines are written in every language, so the server knows all the dubs. A browser only fetches the one it needs, see js/tongue.js.
import { TONGUES, learn } from '../public/js/cast.js';
import * as hi from '../public/js/cast/tongues/hi.js';
import * as bn from '../public/js/cast/tongues/bn.js';
import * as mr from '../public/js/cast/tongues/mr.js';
import * as gu from '../public/js/cast/tongues/gu.js';
import * as pa from '../public/js/cast/tongues/pa.js';
import * as or from '../public/js/cast/tongues/or.js';
import * as te from '../public/js/cast/tongues/te.js';
import * as kn from '../public/js/cast/tongues/kn.js';
import * as ta from '../public/js/cast/tongues/ta.js';
import * as ml from '../public/js/cast/tongues/ml.js';

const DUBS = { hi, bn, mr, gu, pa, or, te, kn, ta, ml };
for (const [tongue, { default: lines }] of Object.entries(DUBS)) learn(tongue, lines);

/** Any of these words, and not as a part of a longer one. */
export const anyOf = (words) => new RegExp(`(?<![\\p{L}\\p{M}])(?:${words.map((w) => w.trim().replace(/\s+/g, '\\s+')).join('|')})(?![\\p{L}\\p{M}])`, 'iu');

/** Words for calling out to an uncle, a sister or a sir. The passenger is the elder in the next seat, so in a dub nobody is called that. */
export const FAMILY = Object.fromEntries(Object.entries(DUBS).map(([tongue, { family }]) => [TONGUES[tongue].lang, anyOf(family)]));
