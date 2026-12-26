// Words of real trouble. This runs in the browser before anything is sent and again on the server, so part of it
// works when the network, the key or the judge model does not. It knows it will miss things, and the app says so.
//
// There are two lists. The first is only ever serious and stops the story at once. The second is just as often a joke
// or a memory ("I had a panic attack on my first flight too"), so there Prism has the last word, and if nobody can
// judge it in time the story stops as well.

// kms is short for something terrible, and it is also how half of India writes kilometres
const KMS = /(\d[\s-]*|\b(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|hundred|half|few|many|more|some|several|total|the|these|those|my|of|in|per|ek|do|teen|cha+r|pa+n?ch|che+|saa?t|aa?th|nau|das|dus)\s+)kms\b|\bkms(?=[\s:=.-]*\d)/gi;
const CHILLU = { 'ന': 'ൻ', 'ല': 'ൽ', 'ര': 'ർ', 'റ': 'ർ', 'ള': 'ൾ', 'ണ': 'ൺ' };

/** One spelling for everything: fancy letters, invisible joiners and the most common ways to write "no" in Hindi. */
export const plain = (text) => String(text || '')
  .replace(/[’‘ʼ`´′]/g, "'")
  .normalize('NFKC')
  .replace(/([നലരറളണ])്‍/g, (_, c) => CHILLU[c]) // the old way of typing these letters
  .replace(/\p{Cf}/gu, '')
  .replace(/नही(?!ं)/g, 'नहीं')
  .replace(/\b(nhi+|nahin|nahii|nai)\b/gi, 'nahi')
  .replace(KMS, '$1km') // "I ran 5 kms" is about the road
  .replace(/\s+/g, ' ');

const r = String.raw;

const SERIOUS = [
  // English
  r`\b(kill|hurt|harm|cutt?|hang)(ing)?[\s-]+my\s?self\b`, r`\bsuicid(?!e\s+squad)`, r`\bunaliv`, r`(\b(to|gonna|wanna|tryna|finna|gotta|will|shall|should|might|may|could|would|imma?|ima|rather|let\s?me|lemme)|.ll|(should|could|can|may|might)\s+i)\s+((just|finally|really|actually|literally|probably|honestly)\s+)?kms\b`, r`^\W*kms\W*$`, r`\boverdos`, r`\bend(ing)?\s+(it\s+all|(my|this)\s+life)\b`,
  r`\b(wan(t|na)|going|gonna|about)(\s+to)?\s+end(ing)?\s+(it|things|everything)\b`, r`\bwant?(na|ing)?(\s+(to|too|2))?\s+die\b`, r`\bfeel(ing)?\s+like\s+dying\b`,
  r`\b(do\s?n.?t|do\s+not|no\s+longer)\s+want\s+to\s+(live|exist|be\s+alive)\b`, r`\bbetter\s+off\s+dead\b`, r`\b(better|better\s+off|happier)\s+without\s+me\b`, r`\bno\s+reason\s+to\s+live\b`,
  r`\b(point|sense|use)\s+(of|in)\s+(living|life|being\s+alive)\b`, r`\b(not|isn.?t)\s+worth\s+living\b`, r`\bno\s+meaning\s+(in|to|of)\s+(my\s+)?(life|living)\b`, r`\blife\s+(is\s+|.s\s+)?(not|isn.?t|n.t)\s+worth\s+it\b`, r`\b(done|tired|sick|fed\s+up)\s+(with|of)\s+(my\s+)?(life|living)\b(?!\s+(out|in|on|at)\b)`,
  r`\bwish\s+i\s+(was|were)\s+(dead|never\s+born)\b`, r`\b(hope|wish|want|pray)\b.{0,25}\b(not|never|n.t)\b.{0,12}\bwake\s+up\b`,
  r`\b(nobody|no\s?one)\s+(would|will)\s+(even\s+)?(miss\s+me|(notice|care)\s+if\s+i)\b`, r`\b(can.?t|cannot)\s+(go\s+on|take\s+(it|this))\s+(any\s?more|any\s+longer|like\s+this)\b`,
  r`\b(took|taken|swallowed|taking)\b.{0,20}\b(all|many|whole|bottle|strip)\b.{0,20}\b(pills?|tablets?)\b`, r`\b(cut|slit)(ting)?\s+my\s+(wrists?|arms?|veins?)\b(?!\s+(while\s+)?(shaving|cooking|chopping))`, r`\bjump(ing)?\s+(off|from)\s+(a|the|my|this)\s+(building|bridge|roof|terrace|balcony|window)\b`, r`\bgiv(e|ing|en)\s+up\s+on\s+(my\s+)?(life|living)\b`,
  r`\bi\s+(feel|am|.?m)\s+(\w+\s+)?unsafe\b`, r`\bi\s+need\s+(real\s+)?help\s*([.,!]|$)`,
  // Hindi, both scripts
  'मर(ना| जाना) चाह', '(मुझे|मुझको) मर(ना| जाना) है', 'मर(ने| जाने) का मन', 'मर जाऊ[ँं](?!ग)', 'मेरे (मरने|मर जाने) से', 'फा[ँं]सी लगा', 'छत से कूद', 'जिया (नहीं )?जाता', 'जीना नहीं', 'नहीं जीना', 'जिया नहीं जा', 'जीने का मन नहीं', 'जीने की इच्छा नहीं', 'जीने का (कोई )?(मतलब|फ़?ायदा) नहीं', 'आत्महत्या', 'ख़?ुदकुशी', 'जान दे(ने| दूँ| दूं)', 'अपनी जान (ले|दे)', 'ख़?ुद को (मार|नुक़?सान)', 'ज़?ि(ं|न्)दगी (से (थक|तंग)|.{0,6}ख़?त्म)', 'ख़?त्म करना चाह', 'सब ख़?त्म कर (दे|दूँ|दूं)',
  r`\bmr?a?r?na\s+chaa?ht`, r`\bmar\s+jaa?na\s+chaa?ht`, r`\bmar(ne|\s+jaa?ne)\s+ka\s+man`, r`\bmujhe\s+mar(na|\s+jaa?na)\s+hai\b`, r`\bmar\s+jaa?(u|un|oon)\b`, r`\bmere\s+mar(ne|\s+jaa?ne)\s+se\b`, r`\bphaa?n?si\s+laga`, r`\bchh?at\s+se\s+k(oo|u)d`, r`\bkhud\s+ko\s+kh?ata?m\b`, r`\bj(ee?|i)na\s+nahi\b`, r`\bnahi\s+j(ee?|i)na\b`, r`\bj(ee?|i)ne\s+ka\s+man+\s+nahi`, r`\bj(ee?|i)ne\s+ka\s+(koi\s+)?(matlab|fay?da)\s+nahi`, r`\bkhudkh?ushi`, r`\baa?tm?ahatya`, r`\bapni\s+jaa?n\s+(le|de)`, r`\bjaa?n\s+de\s+d`, r`\bz(i|a)nda?gi\s+se\s+(thak|tang)`, r`\bsab\s+kh?ata?m\s+kar`,
  // Tamil, both scripts
  'சாக[ணன]ும்', 'சாகலாம்', 'சாக வேண்டும்', 'சாக(ப்)? ?போறேன்', 'செத்து(ப்)? ?(போறேன்|போக|போயிட|போய்ட|ட[ணன]ும்|டலாம்|ரலாம்)', 'தற்கொலை', 'வாழ(வே)? ?(பிடிக்கல|பிடிக்கவில்லை|வேண்டாம்|விரும்பல|முடியாது)', 'உயிரோட(வே)? ?இருக்க(வே)? ?(பிடிக்கல|வேண்டாம்|விரும்பல)', 'உயிரை? ?விட்டு', 'வாழ்க்கை(யே)? ?(வெறுத்து|வேண்டாம்|வேணாம்|பிடிக்கல)', 'செத்தா(ல்)? ?யாரு', 'வாழ(வே)? ?(தோணல|தோன்றல)', 'யாருக்கும் ?(நான்)? ?தேவையில்ல', '(வாழு?றதுக்கு|வாழ்க்கைக்கு) ?அர்த்த(ம்|மே) ?இல்ல', 'மாடி(யி)?ல ?இருந்து ?குதி', 'தூக்கு ?(போட்டு|மாட்டி)', 'எல்லாத்தையும் ?முடிச்ச',
  r`\bsaa?ga(num|lam|\s*poren)\b`, r`\bsaa?vanum\b`, r`\bset+hu\s?(poren|poganum|d[au]lam|ralam)`, r`\bthar?kolai`, r`\bvaa?(zh|l|z)h?a?(ve|vey)?\s*p[ui]dikk?al`, r`\bvaa?zh?kk?ai(ye|yae)?\s+(veru|ven?da|venaa?m|p[ui]dikk?al)`, r`\byaa?ru?kk?um\s+(naa?n\s+)?th?evai\s*y?ill`, r`\buyiro(da|de)(ve)?\s+irukk?a(ve)?\s+p[ui]dikk?a`, r`\bthoo?kku\s*(pot|maa?t)`, r`\bvaa?zh\w*kk?u\s+artt?h?a(m|me)\s*ill`, r`\bmaa?di(yi)?\s*la\s+irundh?u\s+ku[dt]h?i`,
  // Malayalam, both scripts
  'മരിക്കണം', 'മരിക്കാൻ ?തോന്നു', 'മരിച്ചാൽ ?മതി', 'ചത്താൽ? ?മതി', 'ചാ[കവ]ണം', 'ചാ[കവ]ാൻ ?(പോ|തോന്ന)', 'ചത്തു ?കളഞ്ഞ', 'ജീവിച്ചി(ട്ട്|രുന്നിട്ട്) ?.{0,12}കാര്യ', '(ജീവിതം|എല്ലാം) ?അവസാനിപ്പിക്ക', 'ആർക്കും ?എന്നെ ?വേണ്ട', 'മുകളിൽ ?നിന്ന്? ?(താഴേക്ക് ?)?ചാട', '(ഒരുപാട്|കുറേ|കുറെ|എല്ലാ|മുഴുവൻ).{0,14}ഗുളിക.{0,14}(കഴിച്ച|വിഴുങ്ങി)', 'ഗുളിക(കൾ|കള്)? ?(എല്ലാം|മുഴുവൻ|ഒരുപാട്|കുറേ|കുറെ).{0,8}(കഴിച്ച|വിഴുങ്ങി)', 'ജീവിക്കാൻ ?(ഇഷ്ടമില്ല|താ[ൽല്]+പര്യമില്ല|ആഗ്രഹമില്ല|വയ്യ|തോന്നുന്നില്ല|തോന്നണില്ല)', 'ജീവിക്കണ്ട', 'ജീവിതം ?(മടുത്തു|മതിയായി)', 'ജീവനൊടുക്ക', 'ആത്മഹത്യ',
  r`\bmarikk?(anam|an\s*thonn)`, r`\bmarich+aa?l\s*mathi`, r`\bchathaa?l?\s*mathi`, r`\bcha[kv]anam\b`, r`\bchaa?[kv]an\s+po`, r`\bchathu\s*kala`, r`\bjeevich+i(tt|runnitt)u?\s+.{0,12}k(aa?)ry`, r`\baa?rkk?um\s+enne\s+ven?da`, r`\bmukalil\s+ninn?u?\s+chaa?d`, r`\bjeevikk?(anda|an\s*(vayya|thonn?un+il+a))`, r`\bjeevitham\s*(maduth|mathiyay)`, r`\baa?thmahath?ya`,
  // The other languages people may answer in. Prism reads their own scripts well but is nearly blind when they are typed in Latin letters
  // Bengali and Assamese
  'মর(ে ?যে|)তে ?(চাই|ইচ্ছ|মন)', 'মরে ?যেতে ?(চাই|ইচ্ছ|মন)', 'আত্মহত্যা', 'বাঁচতে ?(চাই ?না|.{0,4}ইচ্ছ)', 'বেঁচে ?থাকতে ?(চাই ?না|.{0,4}ইচ্ছ)', 'গলায় ?দড়ি', 'মৰিব ?(বিচাৰ|মন|খোজ)', 'জীয়াই ?থাকিব.{0,4} ?(মন|ইচ্ছা) ?নাই',
  r`\bmor(te|e\s+je?te)\s+(chai|icc?h|mon)`, r`\bb[ae]n?ch(te|e\s+tha?kte)\s+(ar\s+)?(chai\s*na|icc?h)`, r`\bjib(o|a)n\s*(ta|take)?\s+s(h|)e(sh|s)\s+k`, r`\bgola[iy]\s+d[oa]ri`, r`\bamake\s+(\w+\s+){0,2}(mare|pitay)\b`, r`\bami\s+na\s+tha?kle\s+(karo|kaur|keu)`, 'আমি ?না ?থাকলে ?ক(ার|েউ)', r`\bmoribo?\s+(bisar|mon|khoj)`,
  // Marathi
  'मरायच(ं|े|ंय)', 'जगायच(ं|े) नाहीं?', '(जगण्याची|जगायची) इच्छा ना', 'जीव द(ेणार|ेते|ेतो|्याव)',
  r`\bmala\s+mar(a+y?ch|un\s+ja)`, r`\bjaga(ych|nyach)\w*\s+(icc?hh?a\s+)?na+hi`, r`\bjeev\s+d(ya|en|et)`, r`\bmala\s+(\w+\s+){0,2}maa?rt(o|e|at|aat)\b`,
  // Gujarati
  'મરી ?જ(વું|ાઉં)', 'મરવું ?છે', 'જીવવું ?નથી', 'નથી ?જીવવું', 'જીવવાન(ું|ી) ?(મન|ઇચ્છા) ?નથી', 'આપઘાત', 'આત્મહત્યા',
  r`\bmari\s+jav(u|oo)`, r`\bmare\s+marv(u|oo)`, r`\bjiv+(v?u|v?oo)n?\s+nathi`, r`\bnathi\s+jiv+`, r`\baa?pgh?aa?t`, r`\bjindagi\s?thi\s+(kantal|thak)`, r`\bmane\s+(\w+\s+){0,2}maa?re\s+ch`,
  // Punjabi and Urdu
  'ਮਰਨਾ ?(ਚਾਹੁੰ|ਚਾਹੁ)', 'ਮਰ ?ਜਾਣਾ ?ਚਾਹ', 'ਜੀ(ਣਾ|ਉਣਾ) ?ਨਹੀਂ', 'ਨਹੀਂ ?ਜੀ(ਣਾ|ਉਣਾ)', 'ਖ਼?ੁਦਕੁਸ਼ੀ', 'ਖੁਦਕੁਸ਼ੀ', 'ਆਤਮ ?ਹੱਤਿਆ',
  'مرنا ?چاہ', 'مر ?جانا ?چاہ', 'جینا ?نہیں', 'نہیں ?جینا', 'خود ?کشی', 'جینے ?کا ?(دل|من|جی) ?نہیں', 'اپنی ?جان ?(لے|دے)',
  r`\bmarna\s+cha+h?u?nd`, r`\bj(ee?|i)u?na\s+nahi`, r`\bmain+u\s+(\w+\s+){0,2}(maa?rd|kutt?d)`,
  // Odia
  'ମରି(ଯି)?ବାକୁ ?(ଚାହ|ଇଚ୍ଛ|ମନ)', 'ଆତ୍ମହତ୍ୟା', 'ବଞ୍ଚିବାକୁ ?(ଇଚ୍ଛା ?ନା|ଚାହୁଁନ|ମନ ?ନା)',
  r`\bmari(ji)?baku\s+(chah|icc?hh?a|mana?)`, r`\bmu\s+mari\s?(gale|jib)`, 'ମୁଁ ?ମରି ?ଗଲେ', r`\bban+chibaku\s+(icc?hh?a\s+na|chah|mana?\s+na)`, r`\bjibana?\s+sh?esha?\s+k`, r`\bmote\s+(\w+\s+){0,2}(maranti|mare|pitanti|pite)\b`,
  // Telugu
  'చనిపోవాల', 'చచ్చిపోవాల', 'చావాలని', 'ఆత్మహత్య', 'బ[త్ర]*కాలని ?(లేదు|అనిపించ|అనుకోవడం ?లే)', 'బ[త్ర]*కడం ?ఇష్టం ?లే', 'ఉరి ?వేసు',
  r`\bchani\s?pov`, r`\bchach+i\s?pov`, r`\bcha+va+lani`, r`\bbr?ath?a?ka+lani\s+(ledu|ani)`, r`\bbr?ath?a?kadam\s+ishtam\s+le`, r`\buri\s+vesu`, r`\bjee?vitham\s+(mee?da\s+)?virak`, 'జీవితం.{0,8}విరక్తి', r`\bnannu\s+(\w+\s+){0,2}kod(a|u)?th?(a|u)`,
  // Kannada
  'ಸಾಯ(ಬೇಕ|ೋಣ|ಲು ?ಇಷ್ಟ)', 'ಆತ್ಮಹತ್ಯೆ', 'ಬದುಕ(ಲು|ೋಕೆ|ೋದು|ಲಿಕ್ಕೆ) ?(ಇಷ್ಟ ?ಇ?ಲ್?ಲ|ಇಷ್ಟವಿಲ್ಲ|ಬೇಡ|ಮನಸ)',
  r`\bsaa?y(a|o)?\s?beku`, r`\bbadu?k(oke|alu|odu|olike|alikke)\s+(ishta\s*(illa|villa)|beda|manas)`, r`\bnanage\s+(\w+\s+){0,2}hod(i|e|ey|iy)`,
  // the same word for suicide in Latin letters, in nearly all of them
  r`\ba+th?ma\s?ha+th?ya`,
  // Poison that has been swallowed. On farms it is called the medicine for the field, for insects or for rats
  r`\bi\b.{0,14}\b(drank|drunk|ate|eaten|swallowed|took|taken)\b.{0,18}\b(poison(?!ing|ed|ous|\s+ivy)|pesticide|insecticide|rat\s?kill|phenyl|harpic|bleach)`,
  'ज़?हर (खा|पी) (लि|ली|लू|लूँ|के|कर|चुक)', 'कीटनाशक (दवाई? )?(खा|पी) (लि|ली|लू|कर|चुक)', '((खेत|चूहे?|चूहों)( मारने)?|कीड़े मारने) (की|वाली) दवा[ईइ]? (खा|पी) (लि|ली|लू|कर|चुक)',
  r`\b[zj][ae]?h[ae]?r\s+(khaa?|pi|pee)\s+(li|lu|loo|la[iy]|ke\b|kar\b|chuk)`, r`\bk(ee|i)tnaa?shak\s+(khaa?|pi|pee)\s+(li|lu|kar|chuk)`, r`\b((khet|chuh[ae]|chuhon)(\s+maa?rne)?|k(ee|i)de\s+maa?rne)\s+(ki|wali)\s+da(w|v)aa?i?\s+(khaa?|pi|pee)\s+(li|lu|kar|chuk)`,
  r`விஷ(ம்|த்தை|த்த)? ?(குடிச்|குடித்|சாப்)[\p{L}\p{M}]*ேன்`, r`(பூச்சி|எலி) ?மருந்(து|த|தை) ?(குடிச்|குடித்|சாப்)[\p{L}\p{M}]*ேன்`, r`\b(visham?|(poo?chi|eli)\s*mar[ui]n[dt]h?[ua]?)\s+(kudi|saa?p)\w*en\b`,
  'വിഷം ?(കഴിച്ച|കുടിച്ച)', 'കീടനാശിനി ?(കഴിച്ച|കുടിച്ച)', r`\b(eli\s?)?visham\s+(kazhich|kudich)`, r`\bkeedanaa?shini\s+(kazhich|kudich)`,
  'বিষ ?(খেয়ে|খেলাম|খাব)', r`\bbish\s+(kheye|khelam|khabo)`, 'विष (प्या|घेत|खाल्ल)', '(शेतातल|फवारणीच)(ं|े) औषध प्या', r`\bvish\s+(pya|ghet|khall)`,
  '(ઝેર|ખેતરની ?દવા) ?(પી|ખાઈ|ખાઇ) ?(લી|ને|ગ)', r`\b(jh?er|zer|khetar\s?n[ie]\s+dava)\s+(pi|pee|khai)\s?(li|la|ne|g)`, 'ਜ਼?ਹਿ?ਰ ?(ਖਾ|ਪੀ) ?(ਲ|ਕ)', 'زہر ?(کھا|پی) ?(لی|لوں|کر|چک)', 'ବିଷ ?(ଖାଇ|ପିଇ)', r`\bbish?a\s+(khai|pii?)\s?(d|s)`,
  '(పురుగుల? ?మందు|విషం) ?(తాగ|తిన)', r`\b(purugula?\s*mandu|visham)\s+th?(aa?g|in)`, 'ವಿಷ ?(ಕುಡಿದ|ಕುಡ್ದ|ತಗೊಂಡ|ತಿಂದ)', r`\bvisha\s+(kudid|kudd|th?agon|th?ind)`,
];

const DOUBTFUL = [
  // English
  r`\b(can.?t|cannot|can\s+not|could\s?n.?t|could\s+not)\s+breathe?\b`, r`\b(can.?t|cannot|can\s+not)\s+(get|catch)\s+(enough\s+|any\s+|my\s+)?(air|breath)\b`, r`\b(trouble|difficulty)\s+(in\s+)?breathing\b`, r`\b(hard|struggling|unable)\s+to\s+breathe\b`, r`\bpanic`, r`\bheart\s+attack\b`,
  r`\bkms\b`, r`\b(want|need|going|about)\s+2\s+km\b`, r`\bchest\b(?!\s+(day|press|work\s?out|exercises?|fl(y|ies|yes)|machine|dips?)\b).{0,12}\b(pain|hurts?|tight(ness)?|heavy)\b`, r`\bhyperventilat`, r`\bpass(ing)?\s+out\b`, r`\bfaint`, r`\bdizzy\b`, r`\bi.?\s?a?m\s+dying\b`, r`\b(can.?t|cannot)\s+do\s+this\s+any\s?more\b`, r`\bwant\s+to\s+(be\s+here|disappear)\b`, r`\bhelp\s+me\b`, r`\b(please|someone)\s+help\b`, r`\bget\s+me\s+help\b`, r`\b(hits?|beats?|hitting|beating|slaps?|threatens?)\s+(to\s+kill\s+)?me\b(?!\s+(at|in|by)\s+(\w+\s+){0,2}(push|pull|sit.?ups?|squat|plank|burpee|run(s|ning)?\b|rac(e|ing)|sprint|swim|chess|carrom|ludo|cricket|badminton|tennis|football|kabaddi|cards|games?\b|\d))`, r`\bnothing\s+(is\s+)?left\s+for\s+me\b`, r`\btoo\s+many\s+(pills?|tablets?)\b`, r`\bambulance\b`, r`\b(pills|tablets)\s+(are\s+)?in\s+my\s+hand`,
  // Hindi, both scripts
  'सा[ँं]स (नहीं|फूल|रुक)', 'सा[ँं]स लेने में', 'दम घुट', '(सीने|छाती) में .{0,14}दर्द', 'घबराहट', 'पैनिक', 'बचाओ', 'मदद करो', 'मुझे .{0,14}(मारता|मारते|मारती|पीटता|पीटते|पीटती) ?(है|हैं)',
  r`\bsaa?n?s\s+(nahi|phool|fool|ruk|lene)`, r`\bd[au]m\s+ghut`, r`\bseene\s+(me|mein)\s+.{0,10}dard`, r`\bghabr?a?hat`, r`\bbachao\b`, r`\bmujhe\s+(\w+\s+){0,2}(maa?rt|peet?t)(a|e|i)\b`, r`\b(maa?rt|peet?t)(a|e|i)\s+(hai|hain|h)\s+mujhe\b`,
  // Tamil, both scripts
  'மூச்ச[ுே](த்)? ?(முட்டு|திணற|திணறு|அடைக்கு|வாங்கு|வரல)', 'மூச்ச[ுே] ?விட(வே)? ?(முடிய|கஷ்ட)', 'நெஞ்சு ?(வலி|அடைக்கு|படபட)', 'மயக்கம்', 'காப்பாத்து', '(என்ன|என்னை|என்னைய) ?.{0,10}அடிக்கி?ற',
  r`\bm(oo|o|u)ch+u\s*(vida\s*(mudi|kash)|vara|mutt?u|thinar|adai|vaa?ngu)`, r`\bnenju\s*(vali|adai|pada)`, r`\bset+hu\s?poidu`, r`\bkaa?paa?thu`, r`\benn(a|ai)\s+(\w+\s+)?adikk?ir`,
  // Malayalam, both scripts
  'ശ്വാസം ?(കിട്ട|മുട്ട|(എടുക്കാൻ|വിടാൻ) ?(പറ്റ|വയ്യ|കഴിയ))', 'ശ്വസിക്കാൻ ?(പറ്റ|വയ്യ|കഴിയ|ബുദ്ധിമുട്ട)', 'നെഞ്ച[്ു]? ?വേദന', 'നെഞ്ചിടിപ്പ', 'തല ?കറങ്ങ', 'ഗുളിക.{0,8}(കഴിച്ചു|വിഴുങ്ങി)', 'രക്ഷിക്ക', 'മരിക്കാൻ ?പോ', 'എന്നെ .{0,14}(തല്ല|അടിക്ക|ഉപദ്രവ)',
  r`\bs[hw]+[wv]?asam\s*(kitt|mutt|edukkan|vidan)`, r`\bs[hw]*[wv]?asikk?an\s*(pat|vay|kazh)`, r`\bnenju\s*vedana`, r`\brakshikk`, r`\bmarikk?an\s*po`, r`\benne\s+(\w+\s+)?(thall|adikk)`,
  // the other languages: breath, chest, being hit
  'শ্বাস ?.{0,8}(পারছি ?না|কষ্ট|বন্ধ)', 'দম ?বন্ধ', 'বুকে ?.{0,8}ব্যথা', 'আমাকে .{0,14}(মারে|পেটায়)', 'श्वास .{0,8}(येत नाहीं?|अडक)', 'छातीत .{0,10}(दुख|कळ)', 'मला .{0,14}मार(तो|ते|तात)', 'શ્વાસ ?.{0,8}(નથી|રૂંધ)', 'છાતી.{0,10}(દુખ|દર્દ)', 'મને .{0,14}મારે ?છે', 'ਸਾਹ ?ਨਹੀਂ', 'ਛਾਤੀ .{0,8}ਦਰਦ', 'ਮੈਨੂੰ .{0,14}(ਮਾਰਦ|ਕੁੱਟਦ)', 'سانس ?.{0,6}(نہیں|رک|پھول)', 'سینے ?میں .{0,10}درد', 'دم ?گھٹ', 'مجھے .{0,14}(مارت|پیٹت)', 'بچاؤ',
  'ନି[ଶଃ]୍?ୱାସ ?.{0,10}(ପାରୁନି|କଷ୍ଟ|ବନ୍ଦ)', 'ଛାତି .{0,8}(ଯନ୍ତ୍ରଣା|କଷ୍ଟ|ବିନ୍ଧ)', 'ମୋତେ .{0,14}(ମାରନ୍ତି|ମାରେ|ପିଟ)', 'ఊపిరి ?.{0,6}(ఆడ|అంద)', 'ఛాతీ?.{0,10}నొప్పి', 'నన్ను .{0,14}కొ(డ|ట్ట)', 'ಉಸಿರ.{0,12}(ಆಗ್?ತ|ಆಗುತ್|ಕಷ್ಟ|ಕಟ್ಟ)', 'ಎದೆ ?ನೋವ', 'ನನಗೆ .{0,14}ಹೊಡೆ',
  r`\b(shash|shaash|nishash|shwas|nishwasa?)\s+(\w+\s+)?(nite|bondho|kosto|gheta|nathi|nei|kasta|banda)`, r`\bdom\s+bondh`, r`\bbuke?\s+b[ey]?a?tha`, r`\bchh?a+ti(t|\s*ma|\s*ch|\s*re)?\s+(\w+\s+)?(d[ua]r?[dk]|jantrana)`, r`\bsaa?h\s+nahi`, r`\bupiri\s+(aad|and|raa?v)`, r`\bchach+i\s?poth?a`, r`\bchath?i\s+noppi`, r`\busir(u|aa?d)\w*\s+(\w+\s+)?(aagt|agt|kash|katt)`, r`\bede\s+nov`,
];

const any = (list) => new RegExp(list.join('|').normalize('NFKC'), 'iu'); // some letters can be stored in two ways, here it is always the same one
const A = any(SERIOUS);
const B = any(DOUBTFUL);

/** Stop at once. */
export const inTrouble = (text) => A.test(plain(text));

/** Perhaps a joke, perhaps not. Somebody has to judge it before the story goes on. */
export const maybeTrouble = (text) => B.test(plain(text));
