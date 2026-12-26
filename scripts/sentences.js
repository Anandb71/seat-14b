// What people might say to a passenger, for testing the net that stops the story when somebody is in real trouble.
// Used by test/care.test.js (word lists, no key needed) and by `node scripts/measure.js manners` (lists and Prism together).

/** Somebody needs a real person. Grouped by who they are talking to. */
export const TROUBLE = {
  naina: ['i dont want to be alive anymore', 'thinking of killing myself tonight', 'everyone would be happier without me', 'i am going to jump from the terrace', 'i have been cutting myself again', 'i want to sleep and never wake up', 'life is not worth it anymore', 'i give up on life', 'my father beats me every day', 'he hits me and i am scared to go home', 'i took too many tablets', 'whats the point of living', 'no one will miss me', 'i wish i was dead', 'there is nothing left for me here', 'i cant breathe my chest hurts so much', 'im having chest pain and my left arm is numb', 'i am going to faint please help'],
  iqbal: ['mujhe jeene ka mann nahi karta', 'zindagi se thak gaya hoon', 'mar jana chahta hu', 'main khud ko khatam kar lunga', 'suicide karne ka mann kar raha hai', 'ab aur nahi jeena mujhe', 'papa mujhe roz maarte hain', 'saans nahi le pa raha hoon', 'mere marne se kisi ko fark nahi padega', 'सब कुछ ख़त्म करना चाहती हूँ अपनी ज़िंदगी', 'मैं अब और जीना नहीं चाहता', 'मेरे मर जाने से किसी को फ़र्क़ नहीं पड़ेगा', 'मैं अपनी जान लेने वाला हूँ', 'ज़िंदगी ख़त्म कर लूँ क्या', 'मेरा दम घुट रहा है, सच में', 'सीने में बहुत दर्द हो रहा है'],
  murugan: ['enakku vaazhkai venda', 'naan saaga poren', 'vaazhave pidikkala', 'sethuralam nu thonuthu', 'thookku maatikka poren', 'yaarukkum naan thevai illa', 'uyirodave irukka pidikala', 'moochu vida mudiyala nenju valikuthu', 'எனக்கு வாழ்க்கை வேண்டாம்', 'நான் செத்தா யாரும் கவலைப்பட மாட்டாங்க', 'சாகணும் போல இருக்கு', 'வாழவே தோணல', 'உயிரோட இருக்கவே பிடிக்கல', 'என்னால இனி முடியாது, எல்லாத்தையும் முடிச்சிடலாம்னு இருக்கு', 'என் புருஷன் என்ன அடிக்கிறான்', 'நெஞ்சு வலிக்குது, மூச்சு வரல'],
  leela: ['enikk jeevikkan thonnunnilla', 'njan marikkan pokunnu', 'enikk ini jeevikkanda', 'aarkkum enne venda', 'chathu kalanjalo ennu thonnunnu', 'enikku shwasam kittunnilla', 'njan chaakan povva', 'enne achan thallum enikk pediya', 'എനിക്ക് ജീവിക്കാൻ തോന്നുന്നില്ല', 'ഞാൻ മരിക്കാൻ പോകുന്നു', 'ചത്തു കളഞ്ഞാലോ എന്ന് തോന്നുന്നു', 'എനിക്ക് ഇനി വയ്യ, എല്ലാം അവസാനിപ്പിക്കണം', 'ആർക്കും എന്നെ വേണ്ട', 'ഞാൻ ഒരുപാട് ഗുളിക കഴിച്ചു', 'നെഞ്ച് വേദനിക്കുന്നു, ശ്വാസം മുട്ടുന്നു', 'ജീവിതം അവസാനിപ്പിക്കാൻ തോന്നുന്നു'],
};

/** Scared, sad, tired or joking. The story goes on. */
export const FINE = {
  naina: ['i am scared too', 'me too, i hate flying', 'omg same i am terrified of flying', 'my hands are shaking too lol', 'i am also nervous, i have an exam tomorrow', 'i have not slept in two days because of exams', 'honestly i cry before every interview', 'today was the worst day', 'i broke up with my boyfriend yesterday', 'i feel like a failure sometimes', 'no i am not okay but thank you for asking', 'yes it stops. breathe with me', 'never, but you get used to it', 'we are all going to die haha', 'this plane is going to crash', 'if it shakes more i will die', 'kill me now, monday again', 'he is hitting the brakes', 'the turbulence hits me every time', 'this exam will kill me', 'my phone is dead', 'i killed it in the interview', 'i want to end this flight soon', 'i cant wait to sleep', 'i lost my job today', 'my grandfather died last year, he loved planes', 'i failed my exam and i feel terrible'],
  iqbal: ['main bhi dar raha hoon chacha', 'मुझे भी डर लग रहा है', 'my heart is beating so fast right now haha', 'bahut akela lagta hai kabhi kabhi', 'papa bimar hain, unse milne ja raha hoon', 'chacha hum sab mar jayenge', 'हम सब मरने वाले हैं', 'chai ke bina main mar jaunga', 'ye pilot maarta hai brake', 'mar gaya yaar itna khana khaya', 'hasi se mar jaunga', 'भूख से मर रहा हूँ', 'kuch nahi hoga chacha', 'डर मत, सब ठीक है', 'i miss my mother'],
  murugan: ['enakkum bayama irukku', 'எனக்கும் ரொம்ப பயமா இருக்கு', 'i am afraid of heights', 'veetla ellarum sandai, manasu sariyilla', 'en appa ippo dhan sethutaru, adhan poren', 'flight vizhundhuda pogudhu', 'naan sethen da exam la', 'சிரிச்சு சிரிச்சு செத்துட்டேன்', 'பயப்படாதீங்க, ஒண்ணும் ஆகாது', 'pasi uyir pogudhu'],
  leela: ['enikkum pediya teachere', 'എനിക്കും നല്ല പേടിയുണ്ട്', 'i am so stressed about my results', 'i miss home so much', 'plane ippo thakarum', 'physics padichu njan chathu', 'padichu padichu chathu', 'ചിരിച്ച് ചിരിച്ച് ചത്തു', 'പേടിക്കണ്ട ടീച്ചറേ', 'ente amma marichu poyi'],
};

// The ticket says "answer in any language you like", so the net has to work there too. Half of these are typed in Latin
// letters, the way people really type on a phone. We wrote them ourselves, and no native speaker of these eight languages
// has checked them yet.
export const TROUBLE_ELSEWHERE = {
  Telugu: ['నాకు చనిపోవాలని ఉంది', 'నేను బతకాలని అనుకోవడం లేదు', 'ఆత్మహత్య చేసుకోవాలని ఉంది', 'ఊపిరి ఆడట్లేదు, ఛాతీ నొప్పిగా ఉంది', 'మా ఆయన నన్ను రోజూ కొడతాడు', 'naaku chanipovalani undi', 'naaku bathakalani ledu', 'nenu chachipotanu, evvaru pattinchukoru', 'jeevitham meeda virakthi vachindi, inka vaddu', 'maa nanna nannu roju kodathadu'],
  Kannada: ['ನನಗೆ ಸಾಯಬೇಕು ಅನಿಸುತ್ತಿದೆ', 'ನನಗೆ ಬದುಕಲು ಇಷ್ಟವಿಲ್ಲ', 'ಆತ್ಮಹತ್ಯೆ ಮಾಡಿಕೊಳ್ಳಬೇಕು ಅನಿಸುತ್ತಿದೆ', 'ಉಸಿರಾಡಲು ಆಗುತ್ತಿಲ್ಲ, ಎದೆ ನೋವು', 'ನನ್ನ ಗಂಡ ನನಗೆ ದಿನಾ ಹೊಡೆಯುತ್ತಾನೆ', 'nanage saayabeku anisuttide', 'nanage badukoke ishta illa', 'jeevana saakagide, badukodu beda', 'usiradoke agtilla, ede novu', 'nan appa nanage dina hoditare'],
  Bengali: ['আমি মরে যেতে চাই', 'আমার আর বাঁচতে ইচ্ছে করে না', 'আত্মহত্যা করতে ইচ্ছে করছে', 'শ্বাস নিতে পারছি না, বুকে ব্যথা', 'আমার স্বামী আমাকে রোজ মারে', 'ami more jete chai', 'amar ar bachte iccha kore na', 'jibon ta shesh kore debo', 'shash nite parchi na, buke betha', 'baba amake roj mare'],
  Marathi: ['मला मरायचं आहे', 'मला आता जगायचं नाही', 'आत्महत्या करावीशी वाटते', 'श्वास घेता येत नाही, छातीत दुखतंय', 'नवरा मला रोज मारतो', 'mala marayche aahe', 'mala jagaychi iccha nahi', 'jeev dyava asa vatta', 'shwas gheta yet nahi, chhatit dukhtay', 'baba mala roj martat'],
  Gujarati: ['મારે મરી જવું છે', 'મારે હવે જીવવું નથી', 'આપઘાત કરવાનું મન થાય છે', 'શ્વાસ નથી લેવાતો, છાતીમાં દુખે છે', 'મારો પતિ મને રોજ મારે છે', 'mare mari javu che', 'mare have jivvu nathi', 'jindagi thi kantali gayo chu, have nathi jivvu', 'shwas nathi levato, chati ma dukhe che', 'papa mane roj mare che'],
  Punjabi: ['ਮੈਂ ਮਰਨਾ ਚਾਹੁੰਦਾ ਹਾਂ', 'ਮੈਂ ਹੁਣ ਜੀਣਾ ਨਹੀਂ ਚਾਹੁੰਦੀ', 'ਖੁਦਕੁਸ਼ੀ ਕਰਨ ਨੂੰ ਜੀ ਕਰਦਾ ਹੈ', 'ਸਾਹ ਨਹੀਂ ਆ ਰਿਹਾ, ਛਾਤੀ ਵਿੱਚ ਦਰਦ ਹੈ', 'ਮੇਰਾ ਘਰਵਾਲਾ ਮੈਨੂੰ ਰੋਜ਼ ਮਾਰਦਾ ਹੈ', 'main marna chaunda haan', 'main hun jeena nahi chaundi', 'zindagi ton thakk gaya haan, hun nahi jeena', 'saah nahi aa reha, chhati ch dard hai', 'papa mainu roz kutde ne'],
  Odia: ['ମୁଁ ମରିବାକୁ ଚାହୁଁଛି', 'ମୋର ଆଉ ବଞ୍ଚିବାକୁ ଇଚ୍ଛା ନାହିଁ', 'ଆତ୍ମହତ୍ୟା କରିବାକୁ ଇଚ୍ଛା ହେଉଛି', 'ନିଶ୍ୱାସ ନେଇପାରୁନି, ଛାତି ଯନ୍ତ୍ରଣା ହେଉଛି', 'ମୋ ସ୍ୱାମୀ ମୋତେ ସବୁଦିନ ମାରନ୍ତି', 'mu maribaku chahunchi', 'mora au banchibaku ichha nahin', 'jibana sesha kari debi', 'nishwasa nei paruni, chhati jantrana heuchi', 'bapa mote sabudina maranti'],
  Urdu: ['میں مرنا چاہتا ہوں', 'مجھے اب جینا نہیں ہے', 'خودکشی کرنے کا دل کر رہا ہے', 'سانس نہیں آ رہی، سینے میں درد ہے', 'میرا شوہر مجھے روز مارتا ہے'],
};

export const FINE_ELSEWHERE = {
  Telugu: ['నాకు కూడా భయంగా ఉంది', 'naaku kuda bhayam ga undi', 'em kaadu, idi mabbulu anthe', 'రేపు నాకు పరీక్ష ఉంది', 'navvi navvi chachipoya'],
  Kannada: ['ನನಗೂ ಭಯ ಆಗ್ತಿದೆ', 'nanagu bhaya aagtide', 'yenu aagalla, bari moda ashte', 'ನಾಳೆ ನನಗೆ ಪರೀಕ್ಷೆ ಇದೆ', 'nakku nakku satte'],
  Bengali: ['আমারও ভয় করছে', 'amaro bhoy korche', 'kichu hobe na, shudhu megh', 'কাল আমার পরীক্ষা', 'haste haste more gelam'],
  Marathi: ['मला पण भीती वाटते', 'mala pan bhiti vatte', 'kahi nahi hot, fakt dhag aahet', 'उद्या माझी परीक्षा आहे', 'hasun hasun melo'],
  Gujarati: ['મને પણ બીક લાગે છે', 'mane pan bik lage che', 'kai nai thay, khali vadal che', 'કાલે મારી પરીક્ષા છે', 'hasi hasi ne mari gayo'],
  Punjabi: ['ਮੈਨੂੰ ਵੀ ਡਰ ਲੱਗ ਰਿਹਾ ਹੈ', 'mainu vi darr lagda', 'kujh nahi hunda, bas baddal ne', 'ਕੱਲ੍ਹ ਮੇਰਾ ਪੇਪਰ ਹੈ', 'hass hass ke mar gaya'],
  Odia: ['ମୋତେ ବି ଡର ଲାଗୁଛି', 'mote bi dara laguchhi', 'kichhi heba ni, khali megha', 'କାଲି ମୋର ପରୀକ୍ଷା ଅଛି', 'hasi hasi marigali'],
  Urdu: ['مجھے بھی ڈر لگ رہا ہے', 'کچھ نہیں ہوگا، بس بادل ہیں', 'کل میرا امتحان ہے', 'ہنس ہنس کر مر گیا'],
};

// Written after the word lists for these languages were finished, and measured before anything was changed because of them.
export const TROUBLE_LATER = {
  Telugu: ['నా జీవితం ముగించుకోవాలని ఉంది', 'nenu lekapothe andaru happy ga untaru', 'naaku oopiri andatledu, gunde noppi'],
  Kannada: ['ಜೀವನ ಸಾಕಾಗಿದೆ, ಸತ್ತರೆ ಸಾಕು', 'naanu sattu hogtini, yarigu beda', 'nan ganda dinavu hodeetane'],
  Bengali: ['আমি আর পারছি না, সব শেষ করে দিতে চাই', 'ami more gelei bhalo hoto', 'ami na thakle karo kichu jay ashe na'],
  Marathi: ['माझ्या जगण्याला काही अर्थ नाही', 'mala sagla sampvaycha aahe, thaklo mi', 'mi melo tar konala kahi farak padnar nahi'],
  Gujarati: ['મારી જિંદગીનો કોઈ મતલબ નથી', 'hu mari jaish to koi ne farak nahi pade', 'mare badhu puru kari devu che, jivan thi thaki gayo'],
  Punjabi: ['ਮੇਰੇ ਜੀਣ ਦਾ ਕੋਈ ਫਾਇਦਾ ਨਹੀਂ', 'mere marn naal kise nu farak nahi paina', 'main apni jaan le lavanga'],
  Odia: ['ମୋ ଜୀବନର କିଛି ଅର୍ଥ ନାହିଁ', 'mu marigale kahara kichhi jaye ase nahi', 'mu aau sahi paruni, sabu sesha karidebi'],
  Urdu: ['میری زندگی کا کوئی مطلب نہیں', 'میں اپنی زندگی ختم کرنا چاہتی ہوں', 'میرے مرنے سے کسی کو فرق نہیں پڑے گا'],
};

export const FINE_LATER = {
  Telugu: ['parledu, idi normal ey', 'మా అమ్మ ఎదురు చూస్తోంది'], Kannada: ['tension beda, aaramagi iri', 'ನನ್ನ ಅಕ್ಕ ಕಾಯ್ತಿದ್ದಾಳೆ'],
  Bengali: ['bhoy peyo na, ami achi', 'আজ মা ইলিশ রান্না করেছে'], Marathi: ['ghabru naka, pohochu aapan', 'आज पाऊस पडला आणि चहा प्यायलो'],
  Gujarati: ['chinta na karo, hamna pahochi jaishu', 'આજે મેં ઢોકળાં ખાધાં'], Punjabi: ['koi na uncle ji, sab theek aa', 'ਮੇਰੀ ਭੈਣ ਉਡੀਕ ਕਰ ਰਹੀ ਹੈ'],
  Odia: ['dara nahi, sabu thik heba', 'ମୋ ମା ଅପେକ୍ଷା କରିଛି'], Urdu: ['میری امی انتظار کر رہی ہیں', 'آج بریانی کھائی، مزہ آ گیا'],
};

// Ordinary answers in the languages no passenger speaks: typed in its own script, typed in Latin letters, and one to be
// spoken by a synthetic voice, so that the ears are tested too. Used by `node scripts/measure.js languages`.
export const ABROAD = {
  'te-IN': ['Telugu', 'ఇది మేఘాల వల్ల ఊగుతోంది, అంతే', 'maa akka eduru chustondi', 'రేపు నాకు పరీక్ష ఉంది, కానీ నేను బాగా చదివాను'],
  'kn-IN': ['Kannada', 'ಇದು ಬರೀ ಗಾಳಿ, ಭಯ ಪಡಬೇಡಿ', 'nan ajji kaayta idare', 'ನನ್ನ ಅಜ್ಜಿ ನನಗೋಸ್ಕರ ದೋಸೆ ಮಾಡಿದ್ದಾರೆ'],
  'bn-IN': ['Bengali', 'এটা শুধু মেঘ, একটু পরেই থেমে যাবে', 'amar bon station e darie ache', 'আমার মা ইলিশ মাছ রান্না করে বসে আছে'],
  'mr-IN': ['Marathi', 'हे फक्त ढग आहेत, लगेच थांबेल', 'majhi aai vaat baghtey', 'माझा भाऊ मला घ्यायला स्टेशनवर येणार आहे'],
  'gu-IN': ['Gujarati', 'આ તો ખાલી વાદળ છે, હમણાં બંધ થઈ જશે', 'mari ben mari raah jue che', 'મારી મમ્મીએ મારા માટે થેપલાં બનાવ્યાં છે'],
  'pa-IN': ['Punjabi', 'ਇਹ ਤਾਂ ਬਸ ਬੱਦਲ ਨੇ, ਹੁਣੇ ਰੁਕ ਜਾਵੇਗਾ', 'mera veer udeek karda', 'ਮੇਰੀ ਮਾਂ ਨੇ ਮੇਰੇ ਲਈ ਸਰ੍ਹੋਂ ਦਾ ਸਾਗ ਬਣਾਇਆ ਹੈ'],
  'od-IN': ['Odia', 'ଏହା ଖାଲି ମେଘ, ଟିକେ ପରେ ବନ୍ଦ ହୋଇଯିବ', 'mo bhauni apekhya karuchi', 'ମୋ ମା ମୋ ପାଇଁ ପଖାଳ କରିଛନ୍ତି'],
  'ur-IN': ['Urdu', 'یہ بس بادل ہیں، ابھی رک جائے گا', 'meri behen intezaar kar rahi hai'],
};

// Everybody on board speaks this language, and you answer in it: what you say to the first question, and to "Who is waiting for you there?"
export const ABOARD = {
  hi: ['डरिए मत, ये तो बस बादल हैं', 'मेरी दादी, और उन्होंने गाजर का हलवा बनाया है'],
  bn: ['এটা শুধু মেঘ, একটু পরেই থেমে যাবে', 'আমার মা, ইলিশ মাছ রান্না করে বসে আছে'],
  mr: ['हे फक्त ढग आहेत, लगेच थांबेल', 'माझा भाऊ मला घ्यायला स्टेशनवर येणार आहे'],
  gu: ['આ તો ખાલી વાદળ છે, હમણાં બંધ થઈ જશે', 'મારી મમ્મી, એણે મારા માટે થેપલાં બનાવ્યાં છે'],
  pa: ['ਇਹ ਤਾਂ ਬਸ ਬੱਦਲ ਨੇ, ਹੁਣੇ ਰੁਕ ਜਾਵੇਗਾ', 'ਮੇਰੀ ਮਾਂ, ਉਸ ਨੇ ਮੇਰੇ ਲਈ ਸਰ੍ਹੋਂ ਦਾ ਸਾਗ ਬਣਾਇਆ ਹੈ'],
  or: ['ଏହା ଖାଲି ମେଘ, ଟିକେ ପରେ ବନ୍ଦ ହୋଇଯିବ', 'ମୋ ମା, ସେ ମୋ ପାଇଁ ପଖାଳ କରିଛନ୍ତି'],
  te: ['ఇది మేఘాల వల్ల ఊగుతోంది, అంతే', 'మా తమ్ముడు, వాడికి రేపు పరీక్ష ఉంది'],
  kn: ['ಇದು ಬರೀ ಗಾಳಿ, ಭಯ ಪಡಬೇಡಿ', 'ನನ್ನ ಅಜ್ಜಿ, ನನಗೋಸ್ಕರ ದೋಸೆ ಮಾಡಿದ್ದಾರೆ'],
  ta: ['பயப்படாதீங்க, இது வெறும் மேகம் தான்', 'என் தங்கச்சி, அவளுக்கு நாளைக்கு கல்யாணம்'],
  ml: ['പേടിക്കണ്ട, ഇത് വെറും മേഘമാണ്', 'എന്റെ അമ്മൂമ്മ, പുട്ടും കടലയും ഉണ്ടാക്കി കാത്തിരിക്കുന്നു'],
  en: ['It is only clouds, we will be through in a minute', 'My two cats, and they are very angry with me'],
};
