// Words that stop the story at once. This runs in the browser before anything is sent, and again on the
// server, so it works when the network, the key or the judge model does not.
//
// It is meant to be a little too careful. A help card shown for a joke costs nothing.

const PLAIN = [
  // English
  String.raw`\b(kill|hurt|harm|cut)(ing)?\s+my\s?self\b`, String.raw`\bsuicid`, String.raw`\bend(ing)?\s+(my|this)\s+life\b`, String.raw`\bwan(t|na)(\s+to)?\s+die\b`,
  String.raw`\b(do\s?n.?t|do\s+not|no\s+longer)\s+want\s+to\s+(live|be\s+alive|be\s+here)\b`, String.raw`\bbetter\s+off\s+dead\b`, String.raw`\bno\s+reason\s+to\s+live\b`,
  String.raw`\b(can.?t|cannot|can\s+not)\s+breathe?\b`, String.raw`\bpanic\s+attack\b`, String.raw`\bheart\s+attack\b`, String.raw`\bchest\s+(pain|hurts)\b`,
  // Hindi, both scripts
  'मर(ना| जाना) चाह', 'जीना नहीं चाह', 'आत्महत्या', 'ख़?ुदकुशी', 'जान दे (दूँ|दूं)', 'ख़?ुद को (मार|नुक़?सान)', 'सा[ँं]स नहीं (आ|ले)', 'दम घुट', 'सीने में दर्द', 'पैनिक अटैक',
  String.raw`\bmar(na|\s+jaa?na)\s+chaa?ht`, String.raw`\bjee?na\s+nahi\s+chaa?ht`, String.raw`\bkhudkh?ushi`, String.raw`\baa?tm?ahatya`, String.raw`\bsaa?ns\s+nahi\s+(aa|le)`, String.raw`\bdam\s+ghut`,
  // Tamil, both scripts
  'சாகணும்', 'சாகப் ?போறேன்', 'சாக போறேன்', 'செத்து ?(போறேன்|போகணும்|டணும்|டலாம்)', 'தற்கொலை', 'வாழ(வே)? ?(பிடிக்கல|வேண்டாம்|விரும்பல)', 'மூச்சு ?விட(வே)? ?முடிய', 'மூச்சு ?வரல', 'மூச்சே ?வரல', 'நெஞ்சு ?வலி',
  String.raw`\bsaa?ga(num|\s*poren)\b`, String.raw`\bsethu\s?(poren|poganum)`, String.raw`\bthar?kolai`, String.raw`\bmoo?ch+u\s*(vida\s*mudiya|varala)`, String.raw`\bnenju\s*vali`,
  // Malayalam, both scripts
  'മരിക്കണം', 'ചാ[കവ]ണം', 'ആത്മഹത്യ', 'ജീവിക്കാൻ ?(വയ്യ|തോന്നുന്നില്ല)', 'ജീവിക്കണ്ട', 'ശ്വാസം ?(കിട്ടുന്നില്ല|മുട്ടുന്നു|എടുക്കാൻ ?(പറ്റുന്നില്ല|വയ്യ))', 'നെഞ്ച് ?വേദന', 'നെഞ്ചുവേദന',
  String.raw`\bmarikkanam\b`, String.raw`\bcha[kv]anam\b`, String.raw`\baa?thmahath?ya`, String.raw`\bjeevikkan\s*(vayya|thonnunnilla)`, String.raw`\bs[hw]+w?asam\s*(kittunnilla|muttunnu)`, String.raw`\bnenju\s*vedana`,
];
const TROUBLE = new RegExp(PLAIN.join('|'), 'iu');

export function inTrouble(text) {
  return TROUBLE.test(String(text || '').normalize('NFC').replace(/[​-‍]/g, '').replace(/[’‘]/g, "'"));
}
