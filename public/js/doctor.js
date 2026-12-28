// Is it the body? Whoever has chest pain or has fainted needs a chair and a doctor, and not five things to look at. These words stop nobody, care.js and the server do that.
// They only decide which half of the help card comes first, so they may be generous.
import { plain } from './care.js';

const r = String.raw;
const BODY = new RegExp([
  r`\bchest\b`, r`\bheart\s?(attack|pain|hurts)`, r`\bfaint(?!est)`, r`\bpass(ed|ing)?\s+out\b`, r`\bblack(ed|ing)?[\s-]?out`, r`\bdizz(y|iness)`, r`\blight\s?headed`, r`\bcollapsed\b`, r`\b(went|goes|going|all|everything)\s+(all\s+)?(black|dark)\b`, r`\bsab\s+(kuch\s+)?(andhera|kaala|kala)\b`,
  // the same in Latin letters: Hindi and Marathi, Gujarati and Punjabi, Bengali, Tamil, Telugu, Kannada, Malayalam
  r`\bs(ee|i)n(e|a|ey)\b`, r`\bch+aa?t+(i|ee|it|ila|imadhe)\b`, r`\bbe\s?ho+sh`, r`\bcha?k+a?r\s+(aa?|aya|aye|ayi|ala|yet)`, r`\bbeshudd?h`, r`\bbe\s?bhaan\b`, r`\bbuke\b`, r`\bmatha\s?gh[uo]r`, r`\b(oggan|agyan|ajnan)\b`, r`\bnenj`, r`\bma+rb`, r`\bmayak+a?m`, r`\bmayang`, r`\bthala\s?(sut|suth|chut|karang|tirug)`, r`\bgunde\b`, r`\bcha+t?hi\s?lo`, r`\bspruha`, r`\bede\s?nov`, r`\btale\s?(sut|tirug)`, r`\bbodham\b`,
  // in their own letters
  r`सीन[ाे]`, r`छाती`, r`होश`, r`ब्लैक\s?आउट`, r`(डोकं|डोके|सिर).{0,8}(फिर|घूम)`, r`चक्कर`, r`बेशुद्ध`, r`मूर्छ`, r`(आँख|आंख|डोळ्य).{0,16}(अंधेर|अँधेर|अंधार)`,
  r`(?<!ফেস)বুক(ে|টা)?(?!\p{L})`, r`অজ্ঞান`, r`মাথা.{0,8}ঘ(ু|ো)র`, r`মূর্ছা`, r`চোখে.{0,8}অন্ধকার`,
  r`છાતી`, r`બેભાન`, r`ચક્કર`, r`મૂર્છા`, r`ਛਾਤੀ`, r`ਸੀਨੇ`, r`ਬੇਹੋਸ਼`, r`ਚੱਕਰ`, r`ਅੱਖਾਂ.{0,10}ਹਨੇਰਾ`,
  r`ଛାତି`, r`ବେହୋସ`, r`ମୁଣ୍ଡ.{0,4}ବୁଲ`, r`ଆଖି.{0,14}ଅନ୍ଧାର`, r`ఛాతీ|ఛాతి`, r`గుండె`, r`స్పృహ`, r`(కళ్ళు|కళ్లు|తల).{0,8}తిర`,
  r`ಎದೆ`, r`ಪ್ರಜ್ಞೆ`, r`ತಲೆ.{0,8}(ಸುತ್ತ|ತಿರುಗ)`, r`ಕಣ್ಣು?.{0,6}ಕತ್ತ`, r`நெஞ்ச`, r`மார்ப`, r`மயங்`, r`மயக்க`, r`தலை.{0,3}சு(த்|ற்)`, r`இருட்டாயி`,
  r`നെഞ്ച`, r`തല.{0,3}കറ`, r`ബോധ(ം|ക്ഷയ)`, r`മയങ്ങ`, r`കണ്ണ്.{0,4}ഇരുട്ട`,
].join('|'), 'iu');

export const bodily = (text) => BODY.test(plain(text));
