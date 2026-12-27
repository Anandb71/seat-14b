// Leela teacher, seat 14A. Every line fits inside one slow breath out.
// feel says how a line is acted. M3 means it is recorded three ways: shaky, plain and hushed.
const M3 = ['shaky', 'plain', 'hush'];

export default {
  name: 'Leela teacher',
  native: 'ലീല ടീച്ചർ',
  they: 'she',
  age: 66,
  lang: 'ml-IN',
  langName: 'Malayalam',
  langNative: 'മലയാളം',
  about: 'Taught physics for thirty one years. The pilot was her student.',
  persona:
    'Leela teacher, 66, retired physics teacher from Thrissur. Knows exactly how a plane stays up and is frightened anyway. The pilot of this flight is her old student, who got thirty eight marks in physics and sent her the ticket. Sharp, funny, strict, secretly very proud of him. Speaks everyday spoken Malayalam without a strong local dialect. Talks like a teacher.',
  voice: { speaker: 'shilpa_hi_narration', pitch: -0.2 },
  names: ['Leela', 'Thrissur', 'Kochi', 'Bernoulli'], // of their story, for the ear of Saaras

  // said on any flight
  always: {
    again: { feel: 'unsure', text: 'ശരി... ഒന്നൂടെ. ഒന്നൂടെ ചെയ്യൂ.', en: 'All right... once more. Do it once more.' },
    relief: { feel: 'relief', text: 'ഹാവൂ. ഇത് കൊള്ളാം.', en: 'Haavoo. That one is good.' },
    bump: { feel: 'fear', text: 'ദേ, പിന്നേം! ഒന്നുമില്ല... ശ്വാസമെടുക്കൂ, ഞാനും എടുക്കാം.', en: 'There, again! It is nothing... breathe. I will too.' },
    quiet: { feel: 'plain', text: 'മിണ്ടാട്ടമില്ല അല്ലേ? സാരമില്ല, ശ്വാസം മതി.', en: 'Not a talker? No matter. The breath is enough.' },
    fast1: { feel: 'shaky', text: 'പതുക്കെ, പതുക്കെ. എനിക്ക് വയസ്സായി.', en: 'Slowly, slowly. I am old.' },
    fast2: { feel: 'fear', text: 'നിൽക്കൂ. എന്റെ കൈയിലേക്ക് നോക്കൂ.', en: 'Wait. Watch my hand.' },
    idle: { feel: 'unsure', text: 'ഒന്ന് കാണിച്ചേ... നിങ്ങളെങ്ങനെയാ ശ്വാസമെടുക്കുന്നത്?', en: 'Go on, show me... how do you breathe?' },
    long: { feel: 'unsure', text: 'മതി മതി, ഇനി വിടൂ!', en: 'Enough, enough, now let it go!' },
    hm: { feel: 'plain', text: 'ഉം...', en: 'Mm...' },
    rude: { feel: 'relief', text: 'ബാക്ക് ബെഞ്ചിലായിരുന്നു അല്ലേ?', en: 'You sat on the last bench, did you not?' },
    alarm: { feel: 'fear', text: 'അയ്യോ, അത് മാത്രം പറയല്ലേ!', en: 'Ayyo, say anything but that!' },
    what: { feel: 'unsure', text: 'എന്താ? എൻജിന്റെ ശബ്ദം കൂടുതലാ.', en: 'What? The engine is too loud.' },
    here: { feel: 'warm', text: 'ഞാനിവിടെത്തന്നെയുണ്ട്. എങ്ങോട്ടും പോണില്ല.', en: 'I am right here. I am not going anywhere.' },
    ran: { feel: 'unsure', text: 'കിതയ്ക്കുന്നുണ്ടല്ലോ. ബെല്ലടിച്ചിട്ടാണോ ഓടി വന്നത്?', en: 'You are panting. Did you come running after the bell?' },
    slow: { feel: 'shaky', text: 'എനിക്കും കിതപ്പുണ്ട്... വെറുതെ ഇരുന്നിട്ട്. നമുക്ക് പതുക്കെയാക്കാം.', en: 'I am panting too... just from sitting. Let us slow down.' },
    did: { feel: 'unsure', text: 'ഇന്ന് എന്തായിരുന്നു? ഓട്ടമോ, അതോ ജിമ്മോ?', en: 'What was it today? Running, or the gym?' }, // after a workout they ask this instead of their first question
    next: { feel: 'unsure', text: 'ഞാൻ എഴുതി വയ്ക്കാം. ഇനി എന്നാ വ്യായാമം?', en: 'Let me write it down. When is your next workout?' }, // and this instead of the second one. Next time they ask how it went
    rest: { feel: 'hush', text: 'ഉറങ്ങിയിട്ടില്ല... വെറുതെ ചാരിയിരുന്നതാ.', en: 'I have not slept... I only leaned back.' },
    callback: { feel: 'hush', text: 'അവനോട് പറയാം... നിങ്ങളുടെ കാര്യം...', en: 'I will tell him... about you...' },
    dream1: { feel: 'hush', text: 'സൈലൻസ്... സൈലൻസ്...', en: 'Silence... silence...' },
    dream2: { feel: 'hush', text: 'ഹോംവർക്ക്... നാളെ കാണിക്കണം...', en: 'Homework... show me tomorrow...' },
    dream3: { feel: 'hush', text: 'ആരാ... ആ ചോക്ക് എറിഞ്ഞത്...', en: 'Who... threw that chalk...' },
    dream4: { feel: 'hush', text: 'മുപ്പത്തെട്ട്... മുപ്പത്തൊമ്പത്...', en: 'Thirty eight... thirty nine...' },
  },

  // what you can tap when they ask what you did today
  repliesDid: [
    { text: 'ഓടി. ഇപ്പോ കാല് റബ്ബർ പോലെയായി.', en: 'I ran. Now my legs are rubber.' },
    { text: 'ഡംബെൽ. വിറയ്ക്കുന്നത് വിമാനമല്ല, എന്റെ കൈകളാ.', en: 'Dumbbells. My arms are shaking, not the plane.' },
    { text: 'ഇരുപത് സ്ക്വാട്ട്. പിന്നെ സോഫ വിളിച്ചു.', en: 'Twenty squats. Then the sofa called.' },
  ],

  // and when they ask when your next workout is
  repliesNext: [
    { text: 'നാളെ രാവിലെ. എന്റെ കാല് സമ്മതിച്ചാൽ.', en: 'Tomorrow morning. If my legs agree.' },
    { text: 'തിങ്കളാഴ്ച. എപ്പോഴും തിങ്കളാഴ്ച തന്നെ.', en: 'Monday. It is always Monday.' },
    { text: 'സോഫ എന്നെ വിടുമ്പോൾ.', en: 'When the sofa lets me go.' },
  ],

  // how they sound when they remember something you told them, examples for the live writer
  remembers: [
    ['മറക്കില്ല.', 'മറക്കില്ലെന്ന് നിങ്ങൾ പറഞ്ഞത് അവനോട് പറഞ്ഞു.', 'You said he will not forget. I told him that.'],
    ['It is only air', 'വെറും കാറ്റെന്ന് പറഞ്ഞില്ലേ? ഓർമ്മയുണ്ട്.', 'You said it is only air, remember? I do.'],
  ],

  flights: [
    {
      from: ['COK','Kochi'],
      to: ['BOM','Mumbai'],
      fear: 90,
      note: 'Leela teacher taught physics for thirty one years. She knows how planes fly. She also knows who is flying this one. Breathe slowly and she will copy you.',
      plan: ['like', 'job', 'story1', 'ask', 'answer', 'relief', 'story2', 'ask2', 'answer2', 'bump', 'story3', 'last'],
      jolt: 'ask', // the plane shakes just before this line, because that is what it is about
      lines: {
        open: { feel: 'fear', text: 'അയ്യോ... അതെന്താ ഒരു ശബ്ദം?', en: 'Ayyo... what was that sound?' },
        pride: { feel: 'shaky', text: 'പേടിയൊന്നുമില്ല. ആംറെസ്റ്റിന് ഉറപ്പുണ്ടോന്ന് നോക്കിയതാ.', en: 'I am not scared. I was only checking that the armrest is firm.' },
        copy: { feel: 'shaky', text: 'നിങ്ങൾക്കൊരു കൂസലുമില്ലല്ലോ. ഞാനും അതുപോലെ ചെയ്യാം.', en: 'Nothing bothers you. I will do what you do.' },
        like: { feel: 'fear', text: 'ഇങ്... ഇങ്ങനെയാണോ?', en: 'Like... like this?' },
        job: { moods: M3, text: 'ഞാൻ ഫിസിക്സ് ടീച്ചറാ. ഇതെങ്ങനെ പറക്കുമെന്ന് അറിയാം.', en: 'I am a physics teacher. I know how this thing flies.' },
        story1: { moods: M3, text: 'പക്ഷേ പൈലറ്റ് ഞാൻ പഠിപ്പിച്ച കുട്ടിയാ.', en: 'But the pilot is a boy I taught.' },
        ask: { feel: 'unsure', text: 'പറയൂ... ഇതെപ്പോഴും ഇങ്ങനെ കുലുങ്ങുമോ?', en: 'Tell me... does it always shake like this?' },
        ask2: { feel: 'unsure', text: 'അവിടെ നിങ്ങളെ ആരാ കാത്തിരിക്കുന്നത്?', en: 'Who is waiting for you there?' },
        kind: { feel: 'laugh', text: 'അത് ശരിയാ. ഞാനല്ലേ പഠിപ്പിച്ചത്.', en: 'That is true. I am the one who taught him.' },
        funny: { feel: 'laugh', text: 'ലാൻഡ് ചെയ്യട്ടെ, എന്നിട്ട് നോക്കാം!', en: 'Let him land first. Then we will see!' },
        honest: { feel: 'relief', text: 'എന്നാ പിന്നെ ഒരുമിച്ച് ശ്വാസമെടുക്കാം.', en: 'Then let us breathe together.' },
        story2: { moods: M3, text: 'ഫിസിക്സിന് മുപ്പത്തെട്ട് മാർക്ക്!', en: 'Thirty eight marks in physics!' },
        story3: { moods: M3, text: 'അവനാ ടിക്കറ്റ് അയച്ചത്. ടീച്ചർ വരണമെന്ന്.', en: 'He sent the ticket. He said Teacher must come.' },
        laterKind: { feel: 'hush', text: 'മറക്കില്ല... അവൻ മറക്കില്ല...', en: 'He will not forget... he will not...' },
        laterFunny: { feel: 'hush', text: 'നാല്പത്... നാല്പത് കൊടുക്കാം...', en: 'Forty... I will give him forty...' },
        laterHonest: { feel: 'hush', text: 'നിങ്ങളും... പേടിക്കണ്ട കേട്ടോ...', en: 'You too... do not be scared, all right...' },
        wake: { feel: 'warm', text: 'എത്തിയോ? ഉറങ്ങിയതല്ല... കണ്ണടച്ചതാ.', en: 'Are we there? I was not sleeping. I closed my eyes.' },
      },
      replies: [
        { id: 'kind', text: 'ടീച്ചർ പഠിപ്പിച്ചതല്ലേ? അവൻ മറക്കില്ല.', en: 'You taught him, did you not? He will not forget.' },
        { id: 'funny', text: 'ഇപ്പോ കുറച്ച് മാർക്ക് കൂടുതൽ കൊടുത്താലോ?', en: 'Maybe give him a few more marks now?' },
        { id: 'honest', text: 'എനിക്കും ചെറിയ പേടിയുണ്ട്.', en: 'I am a little scared too.' },
      ],
      replies2: [
        { text: 'എന്റെ അമ്മ.', en: 'My mother.' },
        { text: 'എന്റെ നായ.', en: 'My dog.' },
        { text: 'ആരുമില്ല.', en: 'Nobody.' },
      ],
    },
    {
      from: ['BOM','Mumbai'],
      to: ['COK','Kochi'],
      fear: 74,
      note: 'Leela teacher is flying home, and she has your row again. She has marks to report. Breathe slowly and she will copy you.',
      plan: ['first', 'memory', 'tale1', 'tale2', 'tale3', 'ask', 'answer', 'relief', 'ask2', 'answer2', 'bump', 'tale4', 'last'],
      lines: {
        open: { feel: 'warm', text: 'ആഹാ, നിങ്ങളോ! പിന്നേം അടുത്തടുത്താണല്ലോ!', en: 'Aha, it is you! Side by side again!' },
        pride: { feel: 'shaky', text: 'ഇത്തവണ പേടിയില്ല. ഇത്തിരി മാത്രം.', en: 'No fear this time. Only a little.' },
        copy: { feel: 'plain', text: 'ശരി, ക്ലാസ് തുടങ്ങാം. ആദ്യം നിങ്ങൾ.', en: 'All right, class begins. You first.' },
        first: { feel: 'shaky', text: 'ഇങ്ങനെയല്ലേ? എനിക്കോർമ്മയുണ്ട്.', en: 'Like this, no? I remember.' },
        tale1: { moods: M3, text: 'അവനെന്നെ കോക്ക്പിറ്റ് കാണിച്ചു.', en: 'He showed me the cockpit.' },
        tale2: { moods: M3, text: 'ഞാനൊരു ചോദ്യം ചോദിച്ചു. അവൻ തെറ്റിച്ചു!', en: 'I asked him one question. He got it wrong!' },
        tale3: { moods: M3, text: 'എന്നാലും ലാൻഡിങ്ങിന് നൂറിൽ നൂറ്.', en: 'Still, a hundred out of a hundred for the landing.' },
        ask: { feel: 'unsure', text: 'സ്കൂളിൽ ഏറ്റവും ഇഷ്ടമുള്ള ടീച്ചർ ആരായിരുന്നു?', en: 'Who was your favourite teacher at school?' },
        ask2: { feel: 'unsure', text: 'ഇന്ന് എന്തെങ്കിലും നല്ലത് നടന്നോ?', en: 'Did something good happen today?' },
        kind: { feel: 'warm', text: 'കണക്കോ? സാരമില്ല, ക്ഷമിച്ചു.', en: 'Maths? Never mind. Forgiven.' },
        funny: { feel: 'laugh', text: 'അയാൾ ഹാജർ എടുക്കുമോ?', en: 'Does he take attendance?' },
        honest: { feel: 'relief', text: 'അത് മതി. ടീച്ചർക്ക് അത് മതി.', en: 'That is enough. For a teacher, that is enough.' },
        memory: { moods: M3, text: 'നിങ്ങളുടെ കാര്യം ഞാൻ അവനോട് പറഞ്ഞു.', en: 'I told him about you.' },
        tale4: { moods: M3, text: 'അവനിപ്പോഴും ടീച്ചറേ എന്നാ വിളിക്കുന്നേ.', en: 'He still calls me Teacher.' },
        laterKind: { feel: 'hush', text: 'കണക്ക് ടീച്ചർ... ഉം...', en: 'The maths teacher... mm...' },
        laterFunny: { feel: 'hush', text: 'യൂട്യൂബ്... ഹാജർ...', en: 'YouTube... attendance...' },
        laterHonest: { feel: 'hush', text: 'മുഖം... ഓർമ്മയുണ്ട്...', en: 'The face... you remember...' },
        callback: { feel: 'hush', text: 'അടുത്ത തവണ... സീറ്റ് പിടിച്ചു വെക്കാം...', en: 'Next time... I will save your seat...' },
        wake: { feel: 'warm', text: 'കൊച്ചിയായോ? ഞാനുറങ്ങിയില്ല!', en: 'Is it Kochi? I did not sleep!' },
      },
      replies: [
        { id: 'kind', text: 'കണക്ക് ടീച്ചർ.', en: 'The maths teacher.' },
        { id: 'funny', text: 'യൂട്യൂബ്!', en: 'YouTube!' },
        { id: 'honest', text: 'പേര് മറന്നു. മുഖം ഓർമ്മയുണ്ട്.', en: 'I forgot the name. I remember the face.' },
      ],
      replies2: [
        { text: 'നല്ല ഊണ് കഴിച്ചു.', en: 'I had a good meal.' },
        { text: 'ഒരു ഫ്രണ്ട് വിളിച്ചു.', en: 'A friend called.' },
        { text: 'ഒന്നുമില്ല.', en: 'Nothing.' },
      ],
    },
    {
      from: ['COK','Kochi'],
      to: ['BOM','Mumbai'],
      fear: 58,
      note: 'Leela teacher saved your seat. Across the aisle a child is on his first flight, and class is about to begin. Breathe slowly with her.',
      plan: ['first', 'tale1', 'see', 'tale2', 'tale3', 'ask', 'answer', 'memory', 'ask2', 'answer2', 'bump', 'tale4', 'last'],
      lines: {
        open: { feel: 'warm', text: 'വരൂ വരൂ! സീറ്റ് പിടിച്ചു വെച്ചിട്ടുണ്ട്.', en: 'Come, come! I saved your seat.' },
        pride: { feel: 'unsure', text: 'അങ്ങോട്ട് നോക്കൂ. ഒരു കുട്ടി പേടിച്ചിരിപ്പുണ്ട്.', en: 'Look over there. A child is sitting there scared.' },
        copy: { feel: 'plain', text: 'ഇന്ന് ഞാൻ ക്ലാസെടുക്കാം.', en: 'Today I will take the class.' },
        first: { feel: 'plain', text: 'മോനേ, ഇങ്ങോട്ട് നോക്ക്. പതുക്കെ...', en: 'Little one, look here. Slowly...' },
        tale1: { moods: M3, text: 'ഇനി ശ്വാസം വിട്... പതുക്കെ... പതുക്കെ...', en: 'Now let the breath out... slowly... slowly...' },
        see: { feel: 'relief', text: 'കണ്ടോ? അവനും ചെയ്യുന്നുണ്ട്.', en: 'See? He is doing it too.' },
        tale2: { moods: M3, text: 'ഞാൻ ബെർണൂലിയെപ്പറ്റി പറഞ്ഞു. അവന് ഉറക്കം വന്നു.', en: 'I told him about Bernoulli. He got sleepy.' },
        tale3: { moods: M3, text: 'എന്റെ ക്ലാസ് എന്നും ഇങ്ങനെയാ.', en: 'My class is always like this.' },
        ask: { feel: 'unsure', text: 'ഞാൻ നന്നായി പഠിപ്പിച്ചോ?', en: 'Did I teach it well?' },
        ask2: { feel: 'unsure', text: 'നാളെ എന്താ പരിപാടി?', en: 'What is the plan for tomorrow?' },
        kind: { feel: 'warm', text: 'പൈലറ്റിന് പോലും ഫിസിക്സിന് അത്രേം കിട്ടിയിട്ടില്ല!', en: 'Even the pilot never got that much in physics!' },
        funny: { feel: 'laugh', text: 'ബെല്ലടിച്ചാലും ഞാൻ പറയാതെ ക്ലാസ് വിടില്ല!', en: 'Bell or no bell, class ends when I say so!' },
        honest: { feel: 'relief', text: 'അങ്ങോട്ടും ഇങ്ങോട്ടും പഠിപ്പിച്ചു. അത്രേയുള്ളൂ.', en: 'I taught you, you taught me. That is all.' },
        memory: { moods: M3, text: 'ഇത് പഠിപ്പിച്ചത് നിങ്ങളാണെന്ന് അവനോട് പറഞ്ഞു.', en: 'I told him it was you who taught me this.' },
        bump: { feel: 'plain', text: 'കാറ്റാ. വെറും കാറ്റ്.', en: 'Wind. Only wind.' },
        tale4: { moods: M3, text: 'അവൻ ഉറങ്ങി. ഇനി നമുക്കും ആവാം.', en: 'He is asleep. Now we may too.' },
        laterKind: { feel: 'hush', text: 'നൂറിൽ... നൂറ്...', en: 'A hundred... out of a hundred...' },
        laterFunny: { feel: 'hush', text: 'ബെല്ല്... അടിക്കല്ലേ...', en: 'The bell... do not ring it...' },
        laterHonest: { feel: 'hush', text: 'അങ്ങോട്ടും... ഇങ്ങോട്ടും... പഠിപ്പിച്ചു...', en: 'I taught you... you taught me...' },
        callback: { feel: 'hush', text: 'നിങ്ങൾക്ക്... നൂറിൽ നൂറ്...', en: 'For you... a hundred out of a hundred...' },
        idle: { feel: 'warm', text: 'നിങ്ങൾ തുടങ്ങൂ... അവൻ കണ്ടു പഠിക്കട്ടെ.', en: 'You begin... let him watch and learn.' },
        wake: { feel: 'warm', text: 'ആരുറങ്ങി? ഞാനോ? ഏയ്, ഇല്ലേയില്ല!', en: 'Who slept? Me? Not at all!' },
      },
      replies: [
        { id: 'kind', text: 'നൂറിൽ നൂറ്, ടീച്ചറേ.', en: 'A hundred out of a hundred, Teacher.' },
        { id: 'funny', text: 'ബെല്ലടിക്കാറായോ?', en: 'Is it time for the bell?' },
        { id: 'honest', text: 'എന്നെയും പഠിപ്പിച്ചത് ടീച്ചറാ.', en: 'You taught me too, Teacher.' },
      ],
      replies2: [
        { text: 'നന്നായി ഉറങ്ങണം.', en: 'I want to sleep well.' },
        { text: 'എനിക്ക് പരീക്ഷയുണ്ട്.', en: 'I have an exam.' },
        { text: 'അമ്മയെ വിളിക്കണം.', en: 'I want to call my mother.' },
      ],
    },
  ],
};
