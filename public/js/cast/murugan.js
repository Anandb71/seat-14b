// Murugan, seat 14A. Every line fits inside one slow breath out.
// feel says how a line is acted. M3 means it is recorded three ways: shaky, plain and hushed.
const M3 = ['shaky', 'plain', 'hush'];

export default {
  name: 'Murugan',
  native: 'முருகன்',
  they: 'he',
  age: 61,
  lang: 'ta-IN',
  langName: 'Tamil',
  langNative: 'தமிழ்',
  about: 'Drove a bus for thirty four years. Has never flown.',
  persona:
    'Murugan, 61, from Madurai. Drove a government bus for thirty four years. First flight ever, going to Delhi to meet his granddaughter Meenu, who is three and thinks he lives inside the phone. Proud, warm, dry humour. Compares everything to his bus. Speaks everyday spoken Tamil, not written Tamil.',
  voice: { speaker: 'aravind_ta_ads', pitch: -0.15 },
  names: ['Murugan', 'Meenu', 'Madurai', 'appaada'], // of their story, for the ear of Saaras

  // said on any flight
  always: {
    again: { feel: 'unsure', text: 'சரி... மறுபடியும். இன்னொரு தடவ.', en: 'Okay... again. One more time.' },
    relief: { feel: 'relief', text: 'அப்பாடா. இது வேலை செய்யுது.', en: 'Appaada. That one worked.' },
    bump: { feel: 'fear', text: 'ஆ, மறுபடியும்! இல்ல... நீங்க மூச்சு விடுங்க.', en: 'Ah, again! No... you just breathe.' },
    quiet: { feel: 'plain', text: 'பேச மாட்டீங்களா? பரவால்ல, மூச்சு விட்டா போதும்.', en: 'Not talking? No matter. Breathing is enough.' },
    fast1: { feel: 'shaky', text: 'மெதுவா, மெதுவா. நான் வயசானவன்.', en: 'Slowly, slowly. I am an old man.' },
    fast2: { feel: 'fear', text: 'இருங்க. என் கைய பாருங்க.', en: 'Wait. Watch my hand.' },
    idle: { feel: 'unsure', text: 'காட்டுங்க... நீங்க எப்படி மூச்சு விடுவீங்க?', en: 'Show me... how do you breathe?' },
    long: { feel: 'unsure', text: 'போதும் போதும், விடுங்க!', en: 'Enough, enough, let it out!' },
    hm: { feel: 'plain', text: 'ம்ம்...', en: 'Mm...' },
    rude: { feel: 'relief', text: 'எங்க வீட்லயும் அப்படித்தான் சொல்லுவாங்க.', en: 'My wife says that too.' },
    alarm: { feel: 'fear', text: 'ஐயோ, அந்த பேச்சே வேணாம்!', en: 'Aiyo, let us not even talk of that!' },
    what: { feel: 'unsure', text: 'என்ன சொன்னீங்க? இன்ஜின் சத்தம் ஜாஸ்தி.', en: 'What did you say? The engine is loud.' },
    here: { feel: 'warm', text: 'நான் இங்கயே தான் இருக்கேன். பக்கத்து சீட்ல.', en: 'I am right here. In the next seat.' },
    ran: { feel: 'unsure', text: 'என்ன, இப்படி இரைக்குது? பஸ்ஸ புடிக்க ஓடி வந்தீங்களா?', en: 'Why are you panting? Did you run for the bus?' },
    slow: { feel: 'shaky', text: 'எனக்கும் இரைக்குது... சும்மா உக்காந்தே. மெதுவாக்கலாம்.', en: 'Me too... just from sitting. Let us slow down.' },
    did: { feel: 'unsure', text: 'இன்னைக்கு என்ன? ஓடினீங்களா, வெயிட் தூக்கினீங்களா?', en: 'What did you do today? Run, or lift weights?' }, // after a workout they ask this instead of their first question
    next: { feel: 'unsure', text: 'என் பஸ்ஸுக்கு டைம்டேபிள் இருந்துச்சு. உங்க அடுத்த எக்சர்சைஸ் எப்போ?', en: 'My bus had a timetable. When is your next workout?' }, // and this instead of the second one. Next time they ask how it went
    rest: { feel: 'hush', text: 'நான் தூங்கல... சும்மா ரெஸ்ட் எடுக்குறேன்.', en: 'I am not sleeping... just taking rest.' },
    callback: { feel: 'hush', text: 'மீனுகிட்ட சொல்றேன்... உங்கள பத்தி...', en: 'I will tell Meenu... about you...' },
    dream1: { feel: 'hush', text: 'ரைட்... ரைட்...', en: 'Right... right...' },
    dream2: { feel: 'hush', text: 'அடுத்த ஸ்டாப்... மாட்டுத்தாவணி...', en: 'Next stop... Mattuthavani...' },
    dream3: { feel: 'hush', text: 'படில நிக்காதீங்க... உள்ள வாங்க...', en: 'No standing on the footboard... come inside...' },
    dream4: { feel: 'hush', text: 'மீனு... போன எடு...', en: 'Meenu... pick up the phone...' },
  },

  // what you can tap when they ask what you did today
  repliesDid: [
    { text: 'ஓடினேன். இப்போ காலு ரப்பர் மாதிரி இருக்கு.', en: 'I ran. Now my legs are rubber.' },
    { text: 'டம்பெல்ஸ். ஆடுறது பிளேன் இல்ல, என் கை.', en: 'Dumbbells. My arms are shaking, not the plane.' },
    { text: 'இருபது ஸ்குவாட். அப்புறம் சோஃபா கூப்பிட்டுச்சு.', en: 'Twenty squats. Then the sofa called.' },
  ],

  // and when they ask when your next workout is
  repliesNext: [
    { text: 'நாளைக்கு காலைல. என் காலு ஒத்துக்கிட்டா.', en: 'Tomorrow morning. If my legs agree.' },
    { text: 'திங்கக்கிழமை. எப்பவுமே திங்கக்கிழமை தான்.', en: 'Monday. It is always Monday.' },
    { text: 'சோஃபா என்ன விடும்போது.', en: 'When the sofa lets me go.' },
  ],

  // how they sound when they remember something you told them, examples for the live writer
  remembers: [
    ['சும்மா மேடு பள்ளம் தான்.', 'மேடு பள்ளம் தான்னு மீனுகிட்ட சொன்னேன்.', 'I told Meenu it is only a bumpy road.'],
    ['It is only clouds', 'மேகம் தான்னு சொன்னீங்க. மறக்கல.', 'You said it is only clouds. I have not forgotten.'],
  ],

  flights: [
    {
      from: ['IXM','Madurai'],
      to: ['DEL','Delhi'],
      fear: 90,
      note: 'Murugan drove a bus for thirty four years. Tonight he has no steering wheel and no brake. Breathe slowly and he will copy you.',
      plan: ['like', 'job', 'ask', 'answer', 'relief', 'story1', 'ask2', 'answer2', 'story2', 'bump', 'story3', 'last'],
      jolt: 'ask', // the plane shakes just before this line, because that is what it is about
      lines: {
        open: { feel: 'fear', text: 'ஐயோ... அது என்ன சத்தம்?', en: 'Aiyo... what was that sound?' },
        pride: { feel: 'shaky', text: 'எனக்கு பயமில்ல. கைப்பிடிய செக் பண்றேன்.', en: 'I am not scared. I am checking the armrest.' },
        copy: { feel: 'shaky', text: 'நீங்க அமைதியா இருக்கீங்க. உங்கள மாதிரியே பண்றேன்.', en: 'You look calm. I will do what you do.' },
        like: { feel: 'fear', text: 'இப்... இப்படியா?', en: 'Like... like this?' },
        job: { moods: M3, text: 'பஸ் ஓட்டினவன் நான். இதுல பிரேக் எங்க?', en: 'I drove a bus. Where is the brake in this?' },
        story1: { moods: M3, text: 'பேத்திய பாக்க போறேன். பேரு மீனு.', en: 'I am going to see my granddaughter. Meenu.' },
        ask: { feel: 'unsure', text: 'சொல்லுங்க... இது எப்பவுமே இப்படி ஆடுமா?', en: 'Tell me... does it always shake like this?' },
        ask2: { feel: 'unsure', text: 'உங்களுக்காக யாரு காத்துட்டிருக்காங்க?', en: 'Who is waiting for you there?' },
        kind: { feel: 'laugh', text: 'ஆமா! என் ரூட்லயும் இப்படித்தான்.', en: 'Yes! My route was just like this.' },
        funny: { feel: 'laugh', text: 'அப்போ ஹார்ன் அடிக்க சொல்லுங்க!', en: 'Then tell him to honk!' },
        honest: { feel: 'relief', text: 'அப்போ ரெண்டு பேரும் சேர்ந்தே மூச்சு விடலாம்.', en: 'Then let us both breathe together.' },
        story2: { moods: M3, text: 'நான் போனுக்குள்ள இருக்கேன்னு மீனு நெனைக்கிறா.', en: 'Meenu thinks I live inside the phone.' },
        story3: { moods: M3, text: 'நாளைக்கு பாக்கட்டும்... எனக்கு காலும் இருக்குன்னு.', en: 'Let her see tomorrow... that I have legs too.' },
        laterKind: { feel: 'hush', text: 'சும்மா... மேடு பள்ளம் தான்...', en: 'Only... a bumpy road...' },
        laterFunny: { feel: 'hush', text: 'பைலட்டும்... பஸ் டிரைவர் தான்...', en: 'The pilot too... is a bus driver...' },
        laterHonest: { feel: 'hush', text: 'நீங்களும்... பயப்படாதீங்க...', en: 'You too... do not be scared...' },
        wake: { feel: 'warm', text: 'வந்துட்டோமா? நான் தூங்கல... கண்ண மூடிட்டிருந்தேன்.', en: 'Are we there? I was not sleeping. I had my eyes closed.' },
      },
      replies: [
        { id: 'kind', text: 'சும்மா மேடு பள்ளம் தான். உங்க ரூட் மாதிரி.', en: 'Just a bumpy road. Like your route.' },
        { id: 'funny', text: 'பைலட் பழைய பஸ் டிரைவர் போல!', en: 'The pilot must be an old bus driver!' },
        { id: 'honest', text: 'எனக்கும் கொஞ்சம் பயம் தான்.', en: 'I am a little scared too.' },
      ],
      replies2: [
        { text: 'எங்க அம்மா.', en: 'My mother.' },
        { text: 'என் நாய்.', en: 'My dog.' },
        { text: 'யாரும் இல்ல.', en: 'Nobody.' },
      ],
    },
    {
      from: ['DEL','Delhi'],
      to: ['IXM','Madurai'],
      fear: 74,
      note: 'Murugan is on his way home, and he has your row again. He says he is an expert now. Breathe slowly and he will copy you.',
      plan: ['first', 'memory', 'tale1', 'tale2', 'tale3', 'ask', 'answer', 'relief', 'ask2', 'answer2', 'bump', 'tale4', 'last'],
      lines: {
        open: { feel: 'warm', text: 'அட, நீங்களா! மறுபடியும் ஒரே வரிசை!', en: 'Oh, it is you! The same row again!' },
        pride: { feel: 'shaky', text: 'இந்த தடவ பயமே இல்ல. கொஞ்சம் தான்.', en: 'No fear this time. Only a little.' },
        copy: { feel: 'unsure', text: 'சரி, ஆரம்பிக்கலாம். நீங்க முதல்ல.', en: 'All right, let us begin. You first.' },
        first: { feel: 'shaky', text: 'இப்படித்தானே? ஞாபகம் இருக்கு.', en: 'Like this, right? I remember.' },
        tale1: { moods: M3, text: 'மீனு என் மீசைய புடிச்சு இழுத்துட்டா.', en: 'Meenu grabbed my moustache and pulled.' },
        tale2: { moods: M3, text: 'போனுக்குள்ள எப்படி போனீங்கன்னு கேட்டா.', en: 'She asked how I got inside the phone.' },
        tale3: { moods: M3, text: 'அவளுக்கு ஒரு பஸ் பொம்மை வாங்கினேன்.', en: 'I bought her a toy bus.' },
        ask: { feel: 'unsure', text: 'நீங்க கடைசியா யார பாக்க போனீங்க?', en: 'Who did you last travel to see?' },
        ask2: { feel: 'unsure', text: 'இன்னைக்கு நல்லதா என்ன நடந்துச்சு?', en: 'What good thing happened today?' },
        kind: { feel: 'warm', text: 'வீட்டுக்கா? அது தான் நல்ல ரூட்.', en: 'Home? That is the best route.' },
        funny: { feel: 'laugh', text: 'அதுவும் சொந்தம் தான்!', en: 'That is family too!' },
        honest: { feel: 'relief', text: 'அப்போ ஒரு டிக்கெட் போடுங்க.', en: 'Then book a ticket.' },
        memory: { moods: M3, text: 'உங்கள பத்தி மீனுகிட்ட சொன்னேன்.', en: 'I told Meenu about you.' },
        tale4: { moods: M3, text: 'அடுத்த மாசமும் வரணும்னு மீனு சொல்லிட்டா.', en: 'Meenu says I must come next month too.' },
        laterKind: { feel: 'hush', text: 'வீட்டுக்கு... நல்ல ரூட்...', en: 'Home... a good route...' },
        laterFunny: { feel: 'hush', text: 'ஃப்ரிட்ஜ்... சொந்தம் தான்...', en: 'The fridge... is family...' },
        laterHonest: { feel: 'hush', text: 'டிக்கெட்... போடுங்க... மறக்காதீங்க...', en: 'The ticket... book it... do not forget...' },
        callback: { feel: 'hush', text: 'உங்க சீட்ல... துண்டு போட்டு வைக்கிறேன்...', en: 'I will keep your seat... with my towel...' },
        wake: { feel: 'warm', text: 'மதுரை வந்துருச்சா? நான் தூங்கவே இல்ல!', en: 'Madurai already? I never slept!' },
      },
      replies: [
        { id: 'kind', text: 'வீட்டுக்கு போனேன்.', en: 'I went home.' },
        { id: 'funny', text: 'என் ஃப்ரிட்ஜ தான்.', en: 'My fridge.' },
        { id: 'honest', text: 'ரொம்ப நாள் ஆச்சு.', en: 'It has been a long time.' },
      ],
      replies2: [
        { text: 'நல்லா சாப்பிட்டேன்.', en: 'I ate well.' },
        { text: 'ஒரு ஃப்ரெண்ட் போன் பண்ணாங்க.', en: 'A friend called.' },
        { text: 'ஒண்ணுமே இல்ல.', en: 'Nothing at all.' },
      ],
    },
    {
      from: ['IXM','Madurai'],
      to: ['DEL','Delhi'],
      fear: 58,
      note: 'Murugan saved your seat. Across the aisle a small boy is on his first flight, and Murugan wants to show him something. Breathe slowly with him.',
      plan: ['first', 'tale1', 'see', 'tale2', 'tale3', 'ask', 'answer', 'memory', 'ask2', 'answer2', 'bump', 'tale4', 'last'],
      lines: {
        open: { feel: 'warm', text: 'வாங்க வாங்க! உங்க சீட் காலியா தான் இருக்கு.', en: 'Come, come! Your seat is waiting.' },
        pride: { feel: 'unsure', text: 'அங்க பாருங்க. ஒரு குட்டி பையன் பயப்படுறான்.', en: 'Look there. A small boy is scared.' },
        copy: { feel: 'plain', text: 'இந்த தடவ நான் சொல்லி தரேன்.', en: 'This time I will teach.' },
        first: { feel: 'plain', text: 'கண்ணா, இங்க பாரு. மெதுவா...', en: 'Little one, look here. Slowly...' },
        tale1: { moods: M3, text: 'இப்போ மூச்ச வெளிய விடு... அப்படித்தான்.', en: 'Now let the breath out... just like that.' },
        see: { feel: 'relief', text: 'பாத்தீங்களா? அவனும் பண்றான்.', en: 'See that? He is doing it too.' },
        tale2: { moods: M3, text: 'பஸ் மாதிரி தான்னு சொன்னேன்.', en: 'I told him it is just like a bus.' },
        tale3: { moods: M3, text: 'பிரேக் எங்கன்னு கேக்குறான்! நல்ல பையன்.', en: 'He is asking where the brake is! Good boy.' },
        ask: { feel: 'unsure', text: 'நான் நல்லா சொல்லி குடுத்தேனா?', en: 'Did I teach him well?' },
        ask2: { feel: 'unsure', text: 'நாளைக்கு என்ன பண்ண போறீங்க?', en: 'What will you do tomorrow?' },
        kind: { feel: 'warm', text: 'முப்பத்தி நாலு வருஷ அனுபவம்!', en: 'Thirty four years of experience!' },
        funny: { feel: 'laugh', text: 'அரை டிக்கெட் போதும்!', en: 'A half ticket is enough!' },
        honest: { feel: 'relief', text: 'நாம மாத்தி மாத்தி சொல்லி குடுத்துக்கிட்டோம்.', en: 'We taught each other, turn by turn.' },
        memory: { moods: M3, text: 'உங்கள பத்தி அவன்கிட்டயும் சொன்னேன்.', en: 'I told him about you too.' },
        bump: { feel: 'plain', text: 'மேடு பள்ளம். அவ்வளவு தான்.', en: 'A bumpy road. That is all.' },
        tale4: { moods: M3, text: 'தூங்கிட்டான். அடுத்து நாம தான்.', en: 'He is asleep. We are next.' },
        laterKind: { feel: 'hush', text: 'நல்ல டிரைவர்... நான்...', en: 'A good driver... me...' },
        laterFunny: { feel: 'hush', text: 'அரை டிக்கெட்... குட்டி பையன்...', en: 'Half ticket... little boy...' },
        laterHonest: { feel: 'hush', text: 'மாத்தி மாத்தி... ஆமா...', en: 'Turn by turn... yes...' },
        callback: { feel: 'hush', text: 'நீங்களும்... நல்ல டிரைவர் தான்...', en: 'You too... are a good driver...' },
        idle: { feel: 'warm', text: 'நீங்க ஆரம்பிங்க... அவன் பாத்து கத்துக்கட்டும்.', en: 'You begin... let him watch and learn.' },
        wake: { feel: 'warm', text: 'யாரு தூங்குனது? நானா? இல்லவே இல்ல!', en: 'Who was sleeping? Me? Never!' },
      },
      replies: [
        { id: 'kind', text: 'நீங்க தான் பெஸ்ட் டிரைவர்.', en: 'You are the best driver.' },
        { id: 'funny', text: 'அவனுக்கு ஒரு டிக்கெட் குடுங்க!', en: 'Give him a ticket!' },
        { id: 'honest', text: 'எனக்கும் நீங்க தான் சொல்லி தந்தீங்க.', en: 'You taught me too.' },
      ],
      replies2: [
        { text: 'நல்லா தூங்க போறேன்.', en: 'I will sleep well.' },
        { text: 'எனக்கு பரீட்சை இருக்கு.', en: 'I have an exam.' },
        { text: 'அம்மாகிட்ட பேச போறேன்.', en: 'I will talk to my mother.' },
      ],
    },
  ],
};
