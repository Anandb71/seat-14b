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

// They have only just met you. Every one of these languages has a polite and a familiar way to say you, and a writer in a
// hurry mixes them up, most of all in the mumbled lines: [the polite word, "sleep well" said politely, what nobody says to a stranger]
const YOU = {
  hi: ['आप', 'सो जाइए', ['तू', 'तुझे', 'तेरा', 'तेरी', 'तेरे', 'तुम', 'तुम्हें', 'तुमको', 'तुम्हारा', 'तुम्हारी', 'तुम्हारे', 'सो जा', 'सो जाओ']],
  bn: ['আপনি', 'ঘুমিয়ে পড়ুন', ['তুই', 'তোর', 'তোকে', 'তুমি', 'তোমার', 'তোমাকে', 'ঘুমাও', 'ঘুমোও', 'ঘুমিয়ে পড়ো', 'ঘুমিয়ে পড়']],
  mr: ['तुम्ही', 'शांत झोपा', ['तू', 'तुला', 'तुझा', 'तुझी', 'तुझे', 'तुझं', 'तुझ्या']],
  gu: ['તમે', 'સૂઈ જાઓ', ['તું', 'તને', 'તારો', 'તારી', 'તારું', 'તારા', 'સૂઈ જા', 'ઊંઘી જા']],
  pa: ['ਤੁਸੀਂ', 'ਸੌਂ ਜਾਓ', ['ਤੂੰ', 'ਤੈਨੂੰ', 'ਤੇਰਾ', 'ਤੇਰੀ', 'ਤੇਰੇ', 'ਸੌਂ ਜਾ']],
  or: ['ଆପଣ', 'ଶୋଇପଡ଼ନ୍ତୁ', ['ତୁ', 'ତୋର', 'ତୋତେ', 'ତୁମେ', 'ତୁମର', 'ତୁମକୁ', 'ଶୋଇପଡ଼', 'ଶୋଇଯାଅ']],
  te: ['మీరు', 'నిద్రపోండి', ['నువ్వు', 'నీ', 'నీకు', 'నిన్ను', 'నీతో', 'నీది', 'నిద్రపో', 'పడుకో', 'అంటావా', 'ఉన్నావా']],
  kn: ['ನೀವು', 'ಮಲ್ಕೊಳ್ಳಿ', ['ನೀನು', 'ನೀ', 'ನಿನ್ನ', 'ನಿನಗೆ', 'ನಿಂಗೆ', 'ನಿನ್ನನ್ನು', 'ಮಲಗು', 'ಮಲ್ಕೋ', 'ನಿದ್ದೆ ಮಾಡು']],
  ta: ['நீங்க', 'தூங்குங்க', ['நீ', 'உன்', 'உனக்கு', 'உன்னை', 'உன்னோட', 'உங்கிட்ட', 'தூங்கு', 'தூங்கிடு']],
  ml: ['നിങ്ങൾ', 'ഉറങ്ങിക്കോളൂ', ['നീ', 'നിന്റെ', 'നിനക്ക്', 'നിന്നെ', 'നിന്നോട്', 'ഉറങ്ങിക്കോ', 'ഉറങ്ങ്']],
};
export const POLITE = Object.fromEntries(Object.entries(YOU).map(([tongue, [you, sleep, familiar]]) => [TONGUES[tongue].lang, { you, sleep, familiar: anyOf(familiar) }]));
