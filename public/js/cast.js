// The people who might get seat 14A next to you. Used by the browser, the recorder and the server.
//
// Every line is short enough to fit inside one slow breath out.
// feel  : how the line is acted (see MOODS)
// moods : the same line recorded shaky, plain and hushed. Your breathing decides which one you hear.

export const MOODS = {
  fear: { tag: '<fear>', pace: 1.06, loudness: 1 },
  shaky: { tag: '<fear>', pace: 0.98, loudness: 0.95 },
  unsure: { tag: '<confused>', pace: 0.96, loudness: 0.95 },
  relief: { tag: '[SIGH] ', pace: 0.9, loudness: 0.95 },
  plain: { tag: '', pace: 0.92, loudness: 0.92 },
  warm: { tag: '<happy>', pace: 0.95, loudness: 0.95 },
  laugh: { tag: '<happy>[LAUGH] ', pace: 0.95, loudness: 0.95 },
  hush: { tag: '<whisper>', pace: 0.82, loudness: 0.9 },
};

const M3 = ['shaky', 'plain', 'hush'];

export const CAST = {
  murugan: {
    name: 'Murugan',
    native: 'முருகன்',
    age: 61,
    lang: 'ta-IN',
    langName: 'Tamil',
    langNative: 'தமிழ்',
    from: ['IXM', 'Madurai'],
    to: ['DEL', 'Delhi'],
    hello: 'உங்க பக்கத்து சீட்',
    about: 'Drove a bus for thirty four years. Has never flown.',
    persona:
      'Murugan, 61, from Madurai. Drove a government bus for thirty four years. First flight ever, going to Delhi to meet his granddaughter Meenu, who is three and thinks he lives inside the phone. Proud, warm, dry humour. Compares everything to his bus. Speaks everyday spoken Tamil, not written Tamil.',
    voice: { speaker: 'vijay_ta_narration' },
    lines: {
      open: { feel: 'fear', text: 'ஐயோ... அது என்ன சத்தம்?', en: 'Aiyo... what was that sound?' },
      pride: { feel: 'shaky', text: 'எனக்கு பயமில்ல. கைப்பிடிய செக் பண்றேன்.', en: 'I am not scared. I am checking the armrest.' },
      copy: { feel: 'shaky', text: 'நீங்க அமைதியா இருக்கீங்க. உங்கள மாதிரியே பண்றேன்.', en: 'You look calm. I will do what you do.' },
      like: { feel: 'fear', text: 'இப்... இப்படியா?', en: 'Like... like this?' },
      again: { feel: 'unsure', text: 'சரி... மறுபடியும். இன்னொரு தடவ.', en: 'Okay... again. One more time.' },
      relief: { feel: 'relief', text: 'அப்பாடா. இது வேலை செய்யுது.', en: 'Appaada. That one worked.' },
      job: { moods: M3, text: 'பஸ் ஓட்டினவன் நான். இதுல பிரேக் எங்க?', en: 'I drove a bus. Where is the brake in this?' },
      story1: { moods: M3, text: 'பேத்திய பாக்க போறேன். பேரு மீனு.', en: 'I am going to see my granddaughter. Meenu.' },
      ask: { feel: 'unsure', text: 'சொல்லுங்க... இது எப்பவுமே இப்படி ஆடுமா?', en: 'Tell me... does it always shake like this?' },
      kind: { feel: 'laugh', text: 'ஆமா! என் ரூட்லயும் இப்படித்தான்.', en: 'Yes! My route was just like this.' },
      funny: { feel: 'laugh', text: 'அப்போ ஹார்ன் அடிக்க சொல்லுங்க!', en: 'Then tell him to honk!' },
      honest: { feel: 'relief', text: 'அப்போ ரெண்டு பேரும் சேர்ந்தே மூச்சு விடலாம்.', en: 'Then let us both breathe together.' },
      story2: { moods: M3, text: 'நான் போனுக்குள்ள இருக்கேன்னு நெனைக்கிறா.', en: 'She thinks I live inside the phone.' },
      bump: { feel: 'fear', text: 'ஆ, மறுபடியும்! இல்ல... நீங்க மூச்சு விடுங்க.', en: 'Ah, again! No... you breathe. I will follow.' },
      story3: { moods: M3, text: 'நாளைக்கு பாப்பா. எனக்கு கால் இருக்குன்னு.', en: 'Tomorrow she will see. That I have legs.' },
      callback: { feel: 'hush', text: 'அவகிட்ட சொல்றேன்... உங்கள பத்தி...', en: 'I will tell her... about you...' },
      quiet: { feel: 'plain', text: 'பேச மாட்டீங்களா? பரவால்ல, மூச்சு போதும்.', en: 'Not a talker? No matter. The breath is enough.' },
      wake: { feel: 'warm', text: 'வந்துட்டோமா? நான் தூங்கல... கண்ண மூடிட்டிருந்தேன்.', en: 'Are we there? I was not sleeping. I had my eyes closed.' },
      fast1: { feel: 'shaky', text: 'மெதுவா, மெதுவா. நான் வயசானவன்.', en: 'Slowly, slowly. I am an old man.' },
      fast2: { feel: 'fear', text: 'இருங்க. என் கைய பாருங்க.', en: 'Wait. Watch my hand.' },
      idle: { feel: 'unsure', text: 'காட்டுங்க... நீங்க எப்படி மூச்சு விடுவீங்க?', en: 'Show me... how do you breathe?' },
      long: { feel: 'unsure', text: 'போதும் போதும், விடுங்க!', en: 'Enough, enough, let it out!' },
      hm: { feel: 'plain', text: 'ம்ம்...', en: 'Mm...' },
      rude: { feel: 'relief', text: 'என் பொண்டாட்டியும் அப்படித்தான் சொல்லுவா.', en: 'My wife says that too.' },
      alarm: { feel: 'fear', text: 'இங்க அந்த வார்த்தை வேண்டாம்!', en: 'Not that word. Not here!' },
      what: { feel: 'unsure', text: 'என்ன? இன்ஜின் சத்தம் ஜாஸ்தி.', en: 'What? The engine is loud.' },
      rest: { feel: 'hush', text: 'நான் தூங்கல... சும்மா ஓய்வு.', en: 'I am not sleeping... only resting.' },
    },
    replies: [
      { id: 'kind', text: 'சும்மா மேடு பள்ளம் தான். உங்க ரூட் மாதிரி.', en: 'Just a bumpy road. Like your route.' },
      { id: 'funny', text: 'பைலட் பழைய பஸ் டிரைவர் போல!', en: 'The pilot must be an old bus driver!' },
      { id: 'honest', text: 'எனக்கும் கொஞ்சம் பயம் தான்.', en: 'I am a little scared too.' },
    ],
  },

  iqbal: {
    name: 'Iqbal chacha',
    native: 'इक़बाल चाचा',
    age: 64,
    lang: 'hi-IN',
    langName: 'Hindi',
    langNative: 'हिन्दी',
    from: ['LKO', 'Lucknow'],
    to: ['JAI', 'Jaipur'],
    hello: 'आपके बग़ल वाली सीट',
    about: 'Makes kites in Lucknow. Has never been up there himself.',
    persona:
      'Iqbal chacha, 64, kite maker from Lucknow. Forty years of sending kites into the sky, first time going up himself. Flying to Jaipur for the kite festival. His son bought the ticket from his first salary. Gentle, courteous Lucknow Hindustani, always says aap, quietly funny. Compares everything to kites, string and wind.',
    voice: { speaker: 'mahesh_hi_documentary' },
    lines: {
      open: { feel: 'fear', text: 'अरे... ये कैसी आवाज़ थी?', en: 'Arre... what was that sound?' },
      pride: { feel: 'shaky', text: 'डर नहीं रहा हूँ। कुर्सी देख रहा हूँ।', en: 'I am not scared. I am inspecting the chair.' },
      copy: { feel: 'shaky', text: 'आप बड़े सुकून से हैं। आप जैसा करता हूँ।', en: 'You look at peace. I will do what you do.' },
      like: { feel: 'fear', text: 'ऐसे... ऐसे ही?', en: 'Like... like this?' },
      again: { feel: 'unsure', text: 'अच्छा... फिर से। एक बार और।', en: 'All right... again. Once more.' },
      relief: { feel: 'relief', text: 'हाय... अब ज़रा आराम आया।', en: 'Haaye... that felt better.' },
      job: { moods: M3, text: 'पतंग बनाता हूँ। इसकी डोर किसके हाथ है?', en: 'I make kites. Who is holding the string of this one?' },
      story1: { moods: M3, text: 'चालीस साल पतंग उड़ाई। ख़ुद पहली बार उड़ा।', en: 'Forty years I flew kites. First time I am the one flying.' },
      ask: { feel: 'unsure', text: 'बताइए... ये हमेशा ऐसे ही हिलता है?', en: 'Tell me... does it always shake like this?' },
      kind: { feel: 'laugh', text: 'सही कहा! हिलेगी, तभी तो उड़ेगी।', en: 'True! It has to shake to fly.' },
      funny: { feel: 'laugh', text: 'मांझा बरेली का हो, तो ठीक है!', en: 'If the string is from Bareilly, then fine!' },
      honest: { feel: 'relief', text: 'तो चलिए, साथ में साँस लेते हैं।', en: 'Then come, let us breathe together.' },
      story2: { moods: M3, text: 'जयपुर में पतंगों का मेला है।', en: 'There is a kite festival in Jaipur.' },
      bump: { feel: 'fear', text: 'फिर से! नहीं... आप साँस लीजिए, मैं भी।', en: 'Again! No... you breathe. I will too.' },
      story3: { moods: M3, text: 'बेटे ने टिकट भेजा है। पहली कमाई से।', en: 'My son sent the ticket. From his first salary.' },
      callback: { feel: 'hush', text: 'बेटे को बताऊँगा... आपकी बात...', en: 'I will tell my son... what you said...' },
      quiet: { feel: 'plain', text: 'बोलते नहीं? कोई बात नहीं, साँस ही काफ़ी है।', en: 'Not a talker? No matter. The breath is enough.' },
      wake: { feel: 'warm', text: 'पहुँच गए? सो नहीं रहा था... आँखें बंद थीं।', en: 'Are we there? I was not sleeping. My eyes were closed.' },
      fast1: { feel: 'shaky', text: 'धीरे, धीरे। बूढ़ा आदमी हूँ मैं।', en: 'Slowly, slowly. I am an old man.' },
      fast2: { feel: 'fear', text: 'रुकिए। मेरा हाथ देखिए।', en: 'Wait. Watch my hand.' },
      idle: { feel: 'unsure', text: 'दिखाइए... आप साँस कैसे लेते हैं?', en: 'Show me... how do you breathe?' },
      long: { feel: 'unsure', text: 'बस बस, अब छोड़िए!', en: 'Enough, enough, now let go!' },
      hm: { feel: 'plain', text: 'हम्म...', en: 'Hmm...' },
      rude: { feel: 'relief', text: 'मेरी बेगम भी यही कहती हैं।', en: 'My wife says the same.' },
      alarm: { feel: 'fear', text: 'ना ना, यहाँ ऐसी बात नहीं!', en: 'No no, not that kind of talk here!' },
      what: { feel: 'unsure', text: 'क्या कहा? इंजन की आवाज़ बहुत है।', en: 'What? The engine is very loud.' },
      rest: { feel: 'hush', text: 'सो नहीं रहा... बस आराम कर रहा हूँ।', en: 'I am not sleeping... only resting.' },
    },
    replies: [
      { id: 'kind', text: 'हवा है चाचा। पतंग भी तो हिलती है।', en: 'It is only wind. Kites shake too.' },
      { id: 'funny', text: 'डोर पायलट के हाथ में है, पक्की वाली!', en: 'The pilot has the string. The strong kind!' },
      { id: 'honest', text: 'डर तो मुझे भी लग रहा है।', en: 'I am a little scared too.' },
    ],
  },

  leela: {
    name: 'Leela teacher',
    native: 'ലീല ടീച്ചർ',
    age: 66,
    lang: 'ml-IN',
    langName: 'Malayalam',
    langNative: 'മലയാളം',
    from: ['COK', 'Kochi'],
    to: ['BOM', 'Mumbai'],
    hello: 'നിങ്ങളുടെ അടുത്ത സീറ്റ്',
    about: 'Taught physics for thirty one years. The pilot was her student.',
    persona:
      'Leela teacher, 66, retired physics teacher from Thrissur. Knows exactly how a plane stays up and is frightened anyway. The pilot of this flight is her old student, who got thirty eight marks in physics and sent her the ticket. Sharp, funny, strict, secretly very proud of him. Speaks everyday Thrissur Malayalam. Talks like a teacher.',
    voice: { speaker: 'suman_hi_companion' },
    lines: {
      open: { feel: 'fear', text: 'അയ്യോ... അതെന്താ ഒരു ശബ്ദം?', en: 'Ayyo... what was that sound?' },
      pride: { feel: 'shaky', text: 'പേടിയൊന്നുമില്ല. ഞാൻ കൈപ്പിടി നോക്കുവാ.', en: 'I am not scared. I am examining the armrest.' },
      copy: { feel: 'shaky', text: 'നിങ്ങൾക്കൊരു കൂസലുമില്ലല്ലോ. ഞാനും അതുപോലെ ചെയ്യാം.', en: 'Nothing bothers you. I will do what you do.' },
      like: { feel: 'fear', text: 'ഇങ്... ഇങ്ങനെയാണോ?', en: 'Like... like this?' },
      again: { feel: 'unsure', text: 'ശരി... ഒന്നൂടെ. ഒന്നൂടെ ചെയ്യൂ.', en: 'All right... once more. Do it once more.' },
      relief: { feel: 'relief', text: 'ഹാവൂ. ഇത് കൊള്ളാം.', en: 'Haavoo. That one is good.' },
      job: { moods: M3, text: 'ഞാൻ ഫിസിക്സ് ടീച്ചറാ. പറക്കുന്നതെങ്ങനെയെന്നറിയാം.', en: 'I teach physics. I know exactly how it flies.' },
      story1: { moods: M3, text: 'പക്ഷേ പൈലറ്റ് എന്റെ പഴയ കുട്ടിയാ.', en: 'But the pilot is my old student.' },
      ask: { feel: 'unsure', text: 'പറയൂ... ഇതെപ്പോഴും ഇങ്ങനെ കുലുങ്ങുമോ?', en: 'Tell me... does it always shake like this?' },
      kind: { feel: 'laugh', text: 'അത് ശരിയാ. ഞാനല്ലേ പഠിപ്പിച്ചത്.', en: 'That is true. I am the one who taught him.' },
      funny: { feel: 'laugh', text: 'ലാൻഡ് ചെയ്യട്ടെ, എന്നിട്ട് നോക്കാം!', en: 'Let him land first. Then we will see!' },
      honest: { feel: 'relief', text: 'എന്നാൽ നമുക്കൊരുമിച്ച് ശ്വാസമെടുക്കാം.', en: 'Then let us breathe together.' },
      story2: { moods: M3, text: 'ഫിസിക്സിന് മുപ്പത്തെട്ട് മാർക്ക്!', en: 'Thirty eight marks in physics!' },
      bump: { feel: 'fear', text: 'ദേ, പിന്നേം! ഇല്ല... നിങ്ങൾ ശ്വാസമെടുക്കൂ, ഞാനും.', en: 'There, again! No... you breathe. I will too.' },
      story3: { moods: M3, text: 'അവനാ ടിക്കറ്റ് അയച്ചത്. ടീച്ചർ വരണമെന്ന്.', en: 'He sent the ticket. He said Teacher must come.' },
      callback: { feel: 'hush', text: 'അവനോട് പറയാം... നിങ്ങൾ പറഞ്ഞത്...', en: 'I will tell him... what you said...' },
      quiet: { feel: 'plain', text: 'മിണ്ടാട്ടമില്ല അല്ലേ? സാരമില്ല, ശ്വാസം മതി.', en: 'Not a talker? No matter. The breath is enough.' },
      wake: { feel: 'warm', text: 'എത്തിയോ? ഉറങ്ങിയതല്ല... കണ്ണടച്ചതാ.', en: 'Are we there? I was not sleeping. I closed my eyes.' },
      fast1: { feel: 'shaky', text: 'പതുക്കെ, പതുക്കെ. എനിക്ക് വയസ്സായി.', en: 'Slowly, slowly. I am old.' },
      fast2: { feel: 'fear', text: 'നിൽക്കൂ. എന്റെ കൈ നോക്കൂ.', en: 'Wait. Watch my hand.' },
      idle: { feel: 'unsure', text: 'കാണിക്കൂ... നിങ്ങളെങ്ങനെയാ ശ്വാസമെടുക്കുന്നത്?', en: 'Show me... how do you breathe?' },
      long: { feel: 'unsure', text: 'മതി മതി, ഇനി വിടൂ!', en: 'Enough, enough, now let it go!' },
      hm: { feel: 'plain', text: 'ഉം...', en: 'Mm...' },
      rude: { feel: 'relief', text: 'ബാക്ക് ബെഞ്ചിലായിരുന്നു അല്ലേ?', en: 'You sat on the last bench, did you not?' },
      alarm: { feel: 'fear', text: 'അയ്യോ, അത് മാത്രം പറയല്ലേ!', en: 'Ayyo, say anything but that!' },
      what: { feel: 'unsure', text: 'എന്താ? എൻജിന്റെ ശബ്ദം കൂടുതലാ.', en: 'What? The engine is too loud.' },
      rest: { feel: 'hush', text: 'ഉറങ്ങുവല്ല... വെറുതെ ഇരിക്കുവാ.', en: 'I am not sleeping... only sitting.' },
    },
    replies: [
      { id: 'kind', text: 'ടീച്ചർ പഠിപ്പിച്ചതല്ലേ. മറക്കില്ല.', en: 'You taught him. He will not forget.' },
      { id: 'funny', text: 'ഇപ്പോൾ കുറച്ചു മാർക്ക് കൂട്ടിക്കൊടുത്താലോ?', en: 'Maybe give him a few extra marks now?' },
      { id: 'honest', text: 'എനിക്കും ചെറിയ പേടിയുണ്ട്.', en: 'I am a little scared too.' },
    ],
  },

  naina: {
    name: 'Naina',
    native: 'Naina',
    age: 22,
    lang: 'en-IN',
    langName: 'English',
    langNative: 'English',
    from: ['BDQ', 'Vadodara'],
    to: ['BLR', 'Bengaluru'],
    hello: 'The seat next to yours',
    about: 'First flight today. First job interview tomorrow, nine in the morning.',
    persona:
      'Naina, 22, final year student from Vadodara. First flight, and tomorrow at nine her first job interview in Bengaluru. She is more afraid of the interview than the plane. Talks fast, jokes when nervous, everyday Indian English of a college student. Her mother packed theplas for the interviewer.',
    voice: { speaker: 'sanchita_en_social' },
    lines: {
      open: { feel: 'fear', text: 'Sorry... what was that sound?', en: '' },
      pride: { feel: 'shaky', text: 'I am fine. Totally fine. Are you fine?', en: '' },
      copy: { feel: 'shaky', text: 'You look so calm. I am copying you, okay?', en: '' },
      like: { feel: 'fear', text: 'Like... like this?', en: '' },
      again: { feel: 'unsure', text: 'Okay. Again. One more time.', en: '' },
      relief: { feel: 'relief', text: 'Oh. Okay. That actually worked.', en: '' },
      job: { moods: M3, text: 'I have an interview tomorrow. Nine in the morning.', en: '' },
      story1: { moods: M3, text: 'I practised "tell me about yourself" four hundred times.', en: '' },
      ask: { feel: 'unsure', text: 'Tell me honestly. Does this feeling ever stop?', en: '' },
      kind: { feel: 'warm', text: 'Okay. I am keeping that one.', en: '' },
      funny: { feel: 'laugh', text: 'Sir, that is my biggest strength.', en: '' },
      honest: { feel: 'relief', text: 'That is... weirdly nice to hear.', en: '' },
      story2: { moods: M3, text: 'Now I do not know who I am.', en: '' },
      bump: { feel: 'fear', text: 'Again! No, wait. You breathe, I breathe.', en: '' },
      story3: { moods: M3, text: 'Mummy packed theplas. For the interviewer.', en: '' },
      callback: { feel: 'hush', text: 'I will say that tomorrow... what you said...', en: '' },
      quiet: { feel: 'plain', text: 'Not a talker? That is okay. Breathing is enough.', en: '' },
      wake: { feel: 'warm', text: 'We landed? I was not sleeping. I was preparing.', en: '' },
      fast1: { feel: 'shaky', text: 'Slower, slower. I cannot keep up.', en: '' },
      fast2: { feel: 'fear', text: 'Wait. Watch my hand.', en: '' },
      idle: { feel: 'unsure', text: 'Show me? How do you breathe?', en: '' },
      long: { feel: 'unsure', text: 'Okay, okay, let it out!', en: '' },
      hm: { feel: 'plain', text: 'Hmm...', en: '' },
      rude: { feel: 'relief', text: 'Wow. Okay. My cousin says that too.', en: '' },
      alarm: { feel: 'fear', text: 'No no no. Not that word. Please.', en: '' },
      what: { feel: 'unsure', text: 'Sorry, what? The engine is so loud.', en: '' },
      rest: { feel: 'hush', text: 'I am not sleeping... only buffering.', en: '' },
    },
    replies: [
      { id: 'kind', text: 'It passes. It always does.', en: '' },
      { id: 'funny', text: 'Tell them you survived this flight.', en: '' },
      { id: 'honest', text: 'Not fully. But you get better company.', en: '' },
    ],
  },
};

export const CAST_IDS = Object.keys(CAST);

/** Every clip that has to exist for one passenger: [{ line, mood, file, text, spoken }] */
export function clipList(id) {
  const who = CAST[id];
  const out = [];
  for (const [line, l] of Object.entries(who.lines)) {
    for (const mood of l.moods || [l.feel]) {
      out.push({ line, mood, file: l.moods ? `${line}.${mood}` : line, text: l.text, spoken: MOODS[mood].tag + l.text });
    }
  }
  return out;
}
