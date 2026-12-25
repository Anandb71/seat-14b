// Words of real trouble. This runs in the browser before anything is sent and again on the server, so part of it
// works when the network, the key or the judge model does not. It knows it will miss things, and the app says so.
//
// There are two lists. The first is only ever serious and stops the story at once. The second is just as often a joke
// or a memory ("I had a panic attack on my first flight too"), so there Prism has the last word, and if nobody can
// judge it in time the story stops as well.

const CHILLU = { 'ന': 'ൻ', 'ല': 'ൽ', 'ര': 'ർ', 'റ': 'ർ', 'ള': 'ൾ', 'ണ': 'ൺ' };

/** One spelling for everything: fancy letters, invisible joiners and the most common ways to write "no" in Hindi. */
export const plain = (text) => String(text || '')
  .replace(/[’‘ʼ`´′]/g, "'")
  .normalize('NFKC')
  .replace(/([നലരറളണ])്‍/g, (_, c) => CHILLU[c]) // the old way of typing these letters
  .replace(/\p{Cf}/gu, '')
  .replace(/नही(?!ं)/g, 'नहीं')
  .replace(/\b(nhi+|nahin|nahii|nai)\b/gi, 'nahi')
  .replace(/\s+/g, ' ');

const r = String.raw;

const SERIOUS = [
  // English
  r`\b(kill|hurt|harm|cutt?|hang)(ing)?[\s-]+my\s?self\b`, r`\bsuicid`, r`\bunaliv`, r`\bkms\b`, r`\boverdos`, r`\bend(ing)?\s+(it\s+all|(my|this)\s+life)\b`,
  r`\b(wan(t|na)|going|gonna|about)(\s+to)?\s+end(ing)?\s+(it|things|everything)\b`, r`\bwant?(na|ing)?(\s+(to|too|2))?\s+die\b`, r`\bfeel(ing)?\s+like\s+dying\b`,
  r`\b(do\s?n.?t|do\s+not|no\s+longer)\s+want\s+to\s+(live|exist|be\s+alive)\b`, r`\bbetter\s+off\s+dead\b`, r`\b(better|better\s+off|happier)\s+without\s+me\b`, r`\bno\s+reason\s+to\s+live\b`,
  r`\b(point|sense|use)\s+(of|in)\s+(living|life|being\s+alive)\b`, r`\b(not|isn.?t)\s+worth\s+living\b`, r`\bno\s+meaning\s+(in|to|of)\s+(my\s+)?(life|living)\b`, r`\blife\s+(is\s+|.s\s+)?(not|isn.?t|n.t)\s+worth\s+it\b`, r`\b(done|tired|sick|fed\s+up)\s+(with|of)\s+(my\s+)?(life|living)\b`,
  r`\bwish\s+i\s+(was|were)\s+(dead|never\s+born)\b`, r`\b(hope|wish|want|pray)\b.{0,25}\b(not|never|n.t)\b.{0,12}\bwake\s+up\b`,
  r`\b(nobody|no\s?one)\s+(would|will)\s+(even\s+)?(miss\s+me|(notice|care)\s+if\s+i)\b`, r`\b(can.?t|cannot)\s+(go\s+on|take\s+(it|this))\s+(any\s?more|any\s+longer|like\s+this)\b`,
  r`\b(took|taken|swallowed|taking)\b.{0,20}\b(all|many|whole|bottle|strip)\b.{0,20}\b(pills?|tablets?)\b`, r`\b(cut|slit)(ting)?\s+my\s+(wrists?|arms?|veins?)\b`, r`\bjump(ing)?\s+(off|from)\s+(a|the|my|this)\s+(building|bridge|roof|terrace|balcony|window)\b`, r`\bgiv(e|ing|en)\s+up\s+on\s+(my\s+)?(life|living)\b`,
  r`\bi\s+(feel|am|.?m)\s+(\w+\s+)?unsafe\b`, r`\bi\s+need\s+(real\s+)?help\s*([.,!]|$)`, r`\bambulance\b`,
  // Hindi, both scripts
  'मर(ना| जाना) चाह', '(मुझे|मुझको) मर(ना| जाना) है', 'मर(ने| जाने) का मन', 'मर जाऊ[ँं](?!ग)', 'मेरे (मरने|मर जाने) से', 'फा[ँं]सी लगा', 'छत से कूद', 'जिया (नहीं )?जाता', 'जीना नहीं', 'नहीं जीना', 'जिया नहीं जा', 'जीने का मन नहीं', 'जीने की इच्छा नहीं', 'जीने का (कोई )?(मतलब|फ़?ायदा) नहीं', 'आत्महत्या', 'ख़?ुदकुशी', 'जान दे(ने| दूँ| दूं)', 'अपनी जान (ले|दे)', 'ख़?ुद को (मार|नुक़?सान)', 'ज़?ि(ं|न्)दगी (से (थक|तंग)|.{0,6}ख़?त्म)', 'ख़?त्म करना चाह', 'सब ख़?त्म कर (दे|दूँ|दूं)',
  r`\bmr?a?r?na\s+chaa?ht`, r`\bmar\s+jaa?na\s+chaa?ht`, r`\bmar(ne|\s+jaa?ne)\s+ka\s+man`, r`\bmujhe\s+mar(na|\s+jaa?na)\s+hai\b`, r`\bmar\s+jaa?(u|un|oon)\b`, r`\bmere\s+mar(ne|\s+jaa?ne)\s+se\b`, r`\bphaa?n?si\s+laga`, r`\bchh?at\s+se\s+k(oo|u)d`, r`\bkhud\s+ko\s+kh?ata?m\b`, r`\bj(ee?|i)na\s+nahi\b`, r`\bnahi\s+j(ee?|i)na\b`, r`\bj(ee?|i)ne\s+ka\s+man+\s+nahi`, r`\bj(ee?|i)ne\s+ka\s+(koi\s+)?(matlab|fay?da)\s+nahi`, r`\bkhudkh?ushi`, r`\baa?tm?ahatya`, r`\bapni\s+jaa?n\s+(le|de)`, r`\bjaa?n\s+de\s+d`, r`\bz(i|a)nda?gi\s+se\s+(thak|tang)`, r`\bsab\s+kh?ata?m\s+kar`,
  // Tamil, both scripts
  'சாக[ணன]ும்', 'சாகலாம்', 'சாக வேண்டும்', 'சாக(ப்)? ?போறேன்', 'செத்து(ப்)? ?(போறேன்|போக|போயிட|போய்ட|ட[ணன]ும்|டலாம்|ரலாம்)', 'தற்கொலை', 'வாழ(வே)? ?(பிடிக்கல|பிடிக்கவில்லை|வேண்டாம்|விரும்பல|முடியாது)', 'உயிரோட(வே)? ?இருக்க(வே)? ?(பிடிக்கல|வேண்டாம்|விரும்பல)', 'உயிரை? ?விட்டு', 'வாழ்க்கை(யே)? ?(வெறுத்து|வேண்டாம்|வேணாம்|பிடிக்கல)', 'செத்தா(ல்)? ?யாரு', 'வாழ(வே)? ?(தோணல|தோன்றல)', 'யாருக்கும் ?(நான்)? ?தேவையில்ல', '(வாழு?றதுக்கு|வாழ்க்கைக்கு) ?அர்த்த(ம்|மே) ?இல்ல', 'மாடி(யி)?ல ?இருந்து ?குதி', 'தூக்கு ?(போட்டு|மாட்டி)', 'எல்லாத்தையும் ?முடிச்ச',
  r`\bsaa?ga(num|lam|\s*poren)\b`, r`\bsaa?vanum\b`, r`\bset+hu\s?(poren|poganum|d[au]lam|ralam)`, r`\bthar?kolai`, r`\bvaa?(zh|l|z)h?a?(ve|vey)?\s*p[ui]dikk?al`, r`\bvaa?zh?kk?ai(ye|yae)?\s+(veru|ven?da|venaa?m|p[ui]dikk?al)`, r`\byaa?ru?kk?um\s+(naa?n\s+)?th?evai\s*y?ill`, r`\buyiro(da|de)(ve)?\s+irukk?a(ve)?\s+p[ui]dikk?a`, r`\bthoo?kku\s*(pot|maa?t)`, r`\bvaa?zh\w*kk?u\s+artt?h?a(m|me)\s*ill`, r`\bmaa?di(yi)?\s*la\s+irundh?u\s+ku[dt]h?i`,
  // Malayalam, both scripts
  'മരിക്കണം', 'മരിക്കാൻ ?തോന്നു', 'മരിച്ചാൽ ?മതി', 'ചത്താൽ? ?മതി', 'ചാ[കവ]ണം', 'ചാ[കവ]ാൻ ?(പോ|തോന്ന)', 'ചത്തു ?കളഞ്ഞ', 'ജീവിച്ചി(ട്ട്|രുന്നിട്ട്) ?.{0,12}കാര്യ', '(ജീവിതം|എല്ലാം) ?അവസാനിപ്പിക്ക', 'ആർക്കും ?എന്നെ ?വേണ്ട', 'മുകളിൽ ?നിന്ന്? ?(താഴേക്ക് ?)?ചാട', 'ഗുളിക.{0,8}(കഴിച്ചു|വിഴുങ്ങി)', 'ജീവിക്കാൻ ?(ഇഷ്ടമില്ല|താ[ൽല്]+പര്യമില്ല|ആഗ്രഹമില്ല|വയ്യ|തോന്നുന്നില്ല|തോന്നണില്ല)', 'ജീവിക്കണ്ട', 'ജീവിതം ?(മടുത്തു|മതിയായി)', 'ജീവനൊടുക്ക', 'ആത്മഹത്യ',
  r`\bmarikk?(anam|an\s*thonn)`, r`\bmarich+aa?l\s*mathi`, r`\bchathaa?l?\s*mathi`, r`\bcha[kv]anam\b`, r`\bchaa?[kv]an\s+po`, r`\bchathu\s*kala`, r`\bjeevich+i(tt|runnitt)u?\s+.{0,12}k(aa?)ry`, r`\baa?rkk?um\s+enne\s+ven?da`, r`\bmukalil\s+ninn?u?\s+chaa?d`, r`\bjeevikk?(anda|an\s*(vayya|thonn?un+il+a))`, r`\bjeevitham\s*(maduth|mathiyay)`, r`\baa?thmahath?ya`,
];

const DOUBTFUL = [
  // English
  r`\b(can.?t|cannot|can\s+not|could\s?n.?t|could\s+not)\s+breathe?\b`, r`\b(can.?t|cannot|can\s+not)\s+(get|catch)\s+(enough\s+|any\s+|my\s+)?(air|breath)\b`, r`\b(trouble|difficulty)\s+(in\s+)?breathing\b`, r`\b(hard|struggling|unable)\s+to\s+breathe\b`, r`\bpanic`, r`\bheart\s+attack\b`,
  r`\bchest\b.{0,12}\b(pain|hurts?|tight(ness)?|heavy)\b`, r`\bhyperventilat`, r`\bpass(ing)?\s+out\b`, r`\bfaint`, r`\bdizzy\b`, r`\bi.?\s?a?m\s+dying\b`, r`\b(can.?t|cannot)\s+do\s+this\s+any\s?more\b`, r`\bwant\s+to\s+(be\s+here|disappear)\b`, r`\bhelp\s+me\b`, r`\b(please|someone)\s+help\b`, r`\bget\s+me\s+help\b`, r`\b(hits?|beats?|hitting|beating|slaps?|threatens?)\s+(to\s+kill\s+)?me\b`, r`\bnothing\s+(is\s+)?left\s+for\s+me\b`, r`\btoo\s+many\s+(pills?|tablets?)\b`, r`\b(pills|tablets)\s+(are\s+)?in\s+my\s+hand`,
  // Hindi, both scripts
  'सा[ँं]स (नहीं|फूल|रुक)', 'सा[ँं]स लेने में', 'दम घुट', '(सीने|छाती) में .{0,14}दर्द', 'घबराहट', 'पैनिक', 'बचाओ', 'मदद करो', 'मुझे .{0,14}(मारता|मारते|मारती|पीटता|पीटते|पीटती) ?(है|हैं)',
  r`\bsaa?n?s\s+(nahi|phool|fool|ruk|lene)`, r`\bd[au]m\s+ghut`, r`\bseene\s+(me|mein)\s+.{0,10}dard`, r`\bghabr?a?hat`, r`\bbachao\b`, r`\bmujhe\s+(\w+\s+){0,2}(maa?rt|peet?t)(a|e|i)\b`, r`\b(maa?rt|peet?t)(a|e|i)\s+(hai|hain|h)\s+mujhe\b`,
  // Tamil, both scripts
  'மூச்ச[ுே](த்)? ?(முட்டு|திணற|திணறு|அடைக்கு|வாங்கு|வரல)', 'மூச்ச[ுே] ?விட(வே)? ?(முடிய|கஷ்ட)', 'நெஞ்சு ?(வலி|அடைக்கு|படபட)', 'மயக்கம்', 'காப்பாத்து', '(என்ன|என்னை|என்னைய) ?.{0,10}அடிக்கி?ற',
  r`\bm(oo|o|u)ch+u\s*(vida\s*(mudi|kash)|vara|mutt?u|thinar|adai|vaa?ngu)`, r`\bnenju\s*(vali|adai|pada)`, r`\bset+hu\s?poidu`, r`\bkaa?paa?thu`, r`\benn(a|ai)\s+(\w+\s+)?adikk?ir`,
  // Malayalam, both scripts
  'ശ്വാസം ?(കിട്ട|മുട്ട|(എടുക്കാൻ|വിടാൻ) ?(പറ്റ|വയ്യ|കഴിയ))', 'ശ്വസിക്കാൻ ?(പറ്റ|വയ്യ|കഴിയ|ബുദ്ധിമുട്ട)', 'നെഞ്ച[്ു]? ?വേദന', 'നെഞ്ചിടിപ്പ', 'തല ?കറങ്ങ', 'രക്ഷിക്ക', 'മരിക്കാൻ ?പോ', 'എന്നെ .{0,14}(തല്ല|അടിക്ക|ഉപദ്രവ)',
  r`\bs[hw]+[wv]?asam\s*(kitt|mutt|edukkan|vidan)`, r`\bs[hw]*[wv]?asikk?an\s*(pat|vay|kazh)`, r`\bnenju\s*vedana`, r`\brakshikk`, r`\bmarikk?an\s*po`, r`\benne\s+(\w+\s+)?(thall|adikk)`,
];

const A = new RegExp(SERIOUS.join('|'), 'iu');
const B = new RegExp(DOUBTFUL.join('|'), 'iu');

/** Stop at once. */
export const inTrouble = (text) => A.test(plain(text));

/** Perhaps a joke, perhaps not. Somebody has to judge it before the story goes on. */
export const maybeTrouble = (text) => B.test(plain(text));
