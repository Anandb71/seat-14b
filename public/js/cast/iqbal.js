// Iqbal chacha, seat 14A. Every line fits inside one slow breath out.
// feel says how a line is acted. M3 means it is recorded three ways: shaky, plain and hushed.
const M3 = ['shaky', 'plain', 'hush'];

export default {
  name: 'Iqbal chacha',
  native: 'इक़बाल चाचा',
  they: 'he',
  age: 64,
  lang: 'hi-IN',
  langName: 'Hindi',
  langNative: 'हिन्दी',
  about: 'Makes kites in Lucknow. Has never been up there himself.',
  persona:
    'Iqbal chacha, 64, kite maker from Lucknow. Forty years of sending kites into the sky, first time going up himself. Flying to Jaipur for the kite festival. His son bought the ticket from his first salary. Gentle, courteous Lucknow Hindustani, always says aap, quietly funny. Compares everything to kites, string and wind.',
  voice: { speaker: 'mani_hi_conversational', pitch: -0.15 },
  names: ['Iqbal', 'Lucknow', 'Jaipur', 'Bareilly', 'manjha', 'Abbu'], // of their story, for the ear of Saaras

  // said on any flight
  always: {
    again: { feel: 'unsure', text: 'अच्छा... फिर से। एक बार और।', en: 'All right... again. Once more.' },
    relief: { feel: 'relief', text: 'हाय... अब ज़रा आराम आया।', en: 'Haaye... that felt better.' },
    bump: { feel: 'fear', text: 'फिर से! नहीं... साँस लीजिए, मैं भी लेता हूँ।', en: 'Again! No... breathe. I will too.' },
    quiet: { feel: 'plain', text: 'कुछ कहना ज़रूरी नहीं। साँस ही काफ़ी है।', en: 'No need to say anything. The breath is enough.' },
    fast1: { feel: 'shaky', text: 'धीरे, धीरे। बूढ़ा आदमी हूँ मैं।', en: 'Slowly, slowly. I am an old man.' },
    fast2: { feel: 'fear', text: 'रुकिए। मेरा हाथ देखिए।', en: 'Wait. Watch my hand.' },
    idle: { feel: 'unsure', text: 'दिखाइए... साँस कैसे लेनी है?', en: 'Show me... how should I breathe?' },
    long: { feel: 'unsure', text: 'बस बस, अब छोड़िए!', en: 'Enough, enough, now let go!' },
    hm: { feel: 'plain', text: 'हम्म...', en: 'Hmm...' },
    rude: { feel: 'relief', text: 'मेरी बेगम भी यही कहती हैं।', en: 'My wife says the same.' },
    alarm: { feel: 'fear', text: 'तौबा तौबा! यहाँ ऐसी बात मत कीजिए!', en: 'Tauba tauba! Please do not talk like that up here!' },
    what: { feel: 'unsure', text: 'जी, क्या फ़रमाया? इंजन की आवाज़ बहुत है।', en: 'Pardon, what did you say? The engine is very loud.' },
    here: { feel: 'warm', text: 'मैं यहीं हूँ। आपके पास।', en: 'I am right here. Beside you.' },
    ran: { feel: 'unsure', text: 'अरे, दम फूल गया... कटी पतंग के पीछे?', en: 'Arre, all out of breath... after a cut kite?' },
    slow: { feel: 'shaky', text: 'मेरा भी... बैठे बैठे। चलिए, धीरे करते हैं।', en: 'Me too... just from sitting. Come, let us slow down.' },
    did: { feel: 'unsure', text: 'आज क्या किया आपने? दौड़ लगाई, या कसरत की?', en: 'What did you do today? A run, or exercises?' }, // after a workout they ask this instead of their first question
    next: { feel: 'unsure', text: 'अगली कसरत कब है? या हवा देखकर?', en: 'When is your next workout? Or when the wind is right?' }, // and this instead of the second one. Next time they ask how it went
    rest: { feel: 'hush', text: 'सो नहीं रहा... बस आराम कर रहा हूँ।', en: 'I am not sleeping... only resting.' },
    callback: { feel: 'hush', text: 'बेटे को बताऊँगा... आपके बारे में...', en: 'I will tell my son... about you...' },
    dream1: { feel: 'hush', text: 'ढील दो... ढील...', en: 'Give it slack... more slack...' },
    dream2: { feel: 'hush', text: 'वो काटा...', en: 'Wo kaata... got it...' },
    dream3: { feel: 'hush', text: 'पीली वाली... मेरी है...', en: 'The yellow one... is mine...' },
    dream4: { feel: 'hush', text: 'हवा... पुरवाई है आज...', en: 'The wind... it is from the east today...' },
  },

  // what you can tap when they ask what you did today
  repliesDid: [
    { text: 'दौड़ लगाई। अब टाँगें रबर की हो गई हैं।', en: 'I ran. Now my legs are rubber.' },
    { text: 'डंबल उठाए। प्लेन नहीं, मेरे हाथ काँप रहे हैं।', en: 'Dumbbells. My arms are shaking, not the plane.' },
    { text: 'बीस स्क्वॉट। फिर सोफ़े ने बुला लिया।', en: 'Twenty squats. Then the sofa called.' },
  ],

  // and when they ask when your next workout is
  repliesNext: [
    { text: 'कल सुबह। टाँगें मान गईं तो।', en: 'Tomorrow morning. If my legs agree.' },
    { text: 'सोमवार को। हमेशा सोमवार ही होता है।', en: 'Monday. It is always Monday.' },
    { text: 'जब सोफ़ा मुझे छोड़ेगा।', en: 'When the sofa lets me go.' },
  ],

  // how they sound when they remember something you told them, examples for the live writer
  remembers: [
    ['हवा है, चाचा।', 'बेटे से कहा, हवा ही तो है।', 'I told my son, it is only wind.'],
    ['It will be over soon', 'आपने कहा था, जल्दी बीत जाएगा। याद है।', 'You said it will pass soon. I remember.'],
  ],

  flights: [
    {
      from: ['LKO','Lucknow'],
      to: ['JAI','Jaipur'],
      fear: 90,
      note: 'Iqbal chacha has made kites all his life. Tonight he is the one up in the wind. Breathe slowly and he will copy you.',
      plan: ['like', 'job', 'ask', 'answer', 'relief', 'story1', 'ask2', 'answer2', 'story2', 'bump', 'story3', 'last'],
      jolt: 'ask', // the plane shakes just before this line, because that is what it is about
      lines: {
        open: { feel: 'fear', text: 'अरे... ये कैसी आवाज़ थी?', en: 'Arre... what was that sound?' },
        pride: { feel: 'shaky', text: 'डर नहीं रहा हूँ। कुर्सी देख रहा हूँ।', en: 'I am not scared. I am inspecting the chair.' },
        copy: { feel: 'shaky', text: 'आप बड़े सुकून से हैं। आपकी नक़ल करता हूँ।', en: 'You look at peace. I will copy you.' },
        like: { feel: 'fear', text: 'ऐसे... ऐसे ही?', en: 'Like... like this?' },
        job: { moods: M3, text: 'पतंग बनाता हूँ। जहाज़ की डोर किसके हाथ है?', en: 'I make kites. Who is holding the string of this plane?' },
        story1: { moods: M3, text: 'चालीस साल पतंग उड़ाई। ख़ुद पहली बार उड़ा हूँ।', en: 'Forty years I flew kites. This is the first time I am flying myself.' },
        ask: { feel: 'unsure', text: 'बताइए... ये हमेशा ऐसे ही हिलता है?', en: 'Tell me... does it always shake like this?' },
        ask2: { feel: 'unsure', text: 'वहाँ आपका इंतज़ार कौन कर रहा है?', en: 'Who is waiting for you there?' },
        kind: { feel: 'laugh', text: 'सही कहा! हिलेगी, तभी तो उड़ेगी।', en: 'True! It has to shake to fly.' },
        funny: { feel: 'laugh', text: 'मांझा बरेली का हो, तो ठीक है!', en: 'If the string is from Bareilly, then fine!' },
        honest: { feel: 'relief', text: 'तो चलिए, साथ में साँस लेते हैं।', en: 'Then come, let us breathe together.' },
        story2: { moods: M3, text: 'जयपुर में पतंगों का मेला है।', en: 'There is a kite festival in Jaipur.' },
        story3: { moods: M3, text: 'बेटे ने टिकट भेजा है। पहली कमाई से।', en: 'My son sent the ticket. From his first salary.' },
        laterKind: { feel: 'hush', text: 'बस हवा है... हवा ही तो है...', en: 'Just wind... it is only wind...' },
        laterFunny: { feel: 'hush', text: 'डोर... पक्की वाली है...', en: 'The string... is the strong kind...' },
        laterHonest: { feel: 'hush', text: 'आप भी... डरिएगा मत...', en: 'You too... do not be scared...' },
        wake: { feel: 'warm', text: 'पहुँच गए? सो नहीं रहा था... आँखें बंद थीं।', en: 'Are we there? I was not sleeping. My eyes were closed.' },
      },
      replies: [
        { id: 'kind', text: 'हवा है, चाचा। पतंग भी तो हिलती है।', en: 'It is only wind, chacha. Kites shake too.' },
        { id: 'funny', text: 'डोर पायलट के हाथ में है, पक्की वाली!', en: 'The pilot has the string. The strong kind!' },
        { id: 'honest', text: 'डर तो मुझे भी लग रहा है।', en: 'To be honest, I am scared too.' },
      ],
      replies2: [
        { text: 'मेरी माँ।', en: 'My mother.' },
        { text: 'मेरा कुत्ता।', en: 'My dog.' },
        { text: 'कोई नहीं।', en: 'Nobody.' },
      ],
    },
    {
      from: ['JAI','Jaipur'],
      to: ['LKO','Lucknow'],
      fear: 74,
      note: 'Iqbal chacha is flying home from the kite festival, and he has your row again. Breathe slowly and he will copy you.',
      plan: ['first', 'memory', 'tale1', 'tale2', 'tale3', 'ask', 'answer', 'relief', 'ask2', 'answer2', 'bump', 'tale4', 'last'],
      lines: {
        open: { feel: 'warm', text: 'अरे, आप! फिर साथ वाली सीट, वाह!', en: 'Arre, you! The seat next to me again, wonderful!' },
        pride: { feel: 'shaky', text: 'इस बार डर नहीं है। बस ज़रा सा।', en: 'No fear this time. Just a tiny bit.' },
        copy: { feel: 'warm', text: 'चलिए शुरू करते हैं। पहले आप।', en: 'Come, let us begin. After you.' },
        first: { feel: 'shaky', text: 'ऐसे ही था ना? मुझे याद है।', en: 'It was like this, was it not? I remember.' },
        tale1: { moods: M3, text: 'मेले में मेरी पतंग सबसे ऊँची गई।', en: 'At the festival my kite went the highest.' },
        tale2: { moods: M3, text: 'फिर आठ साल की बच्ची ने काट दी!', en: 'Then an eight year old girl cut it down!' },
        tale3: { moods: M3, text: 'मैंने उसे अपना मांझा दे दिया।', en: 'I gave her my own string.' },
        ask: { feel: 'unsure', text: 'बचपन में आपने क्या क्या उड़ाया?', en: 'What all did you fly when you were small?' },
        ask2: { feel: 'unsure', text: 'आज आपके साथ क्या अच्छा हुआ?', en: 'What good thing happened to you today?' },
        kind: { feel: 'warm', text: 'तब तो आप बचपन से पायलट हैं!', en: 'Then you have been a pilot since childhood!' },
        funny: { feel: 'laugh', text: 'निशाना कैसा था आपका?', en: 'And how was your aim?' },
        honest: { feel: 'relief', text: 'तो मैं आपको एक पतंग भेजूँगा।', en: 'Then I will send you a kite.' },
        memory: { moods: M3, text: 'आपके बारे में बेटे को बताया।', en: 'I told my son about you.' },
        tale4: { moods: M3, text: 'बेटा कहता है, अब्बू, अब रुकिएगा मत।', en: 'My son says, Abbu, please do not stop now.' },
        laterKind: { feel: 'hush', text: 'काग़ज़ के जहाज़... वाह...', en: 'Paper planes... wonderful...' },
        laterFunny: { feel: 'hush', text: 'चॉक... निशाना पक्का...', en: 'Chalk... a sure aim...' },
        laterHonest: { feel: 'hush', text: 'पतंग... पीली वाली...', en: 'A kite... the yellow one...' },
        callback: { feel: 'hush', text: 'बेटे को बताऊँगा... हम फिर साथ उड़े...', en: 'I will tell my son... we flew together again...' },
        wake: { feel: 'warm', text: 'लखनऊ आ गया? मैं तो जाग रहा था!', en: 'Lucknow already? I was awake!' },
      },
      replies: [
        { id: 'kind', text: 'काग़ज़ के जहाज़।', en: 'Paper planes.' },
        { id: 'funny', text: 'क्लास में चॉक!', en: 'Chalk, in class!' },
        { id: 'honest', text: 'याद नहीं, बहुत दिन हो गए।', en: 'I do not remember. It has been long.' },
      ],
      replies2: [
        { text: 'अच्छा खाना खाया।', en: 'I ate well.' },
        { text: 'एक दोस्त का फ़ोन आया।', en: 'A friend called.' },
        { text: 'कुछ भी नहीं।', en: 'Nothing at all.' },
      ],
    },
    {
      from: ['LKO','Lucknow'],
      to: ['JAI','Jaipur'],
      fear: 58,
      note: 'Iqbal chacha saved your seat. Across the aisle a little girl is crying, and today he wants to be the calm one. Breathe slowly with him.',
      plan: ['first', 'tale1', 'see', 'tale2', 'tale3', 'ask', 'answer', 'memory', 'ask2', 'answer2', 'bump', 'tale4', 'last'],
      lines: {
        open: { feel: 'warm', text: 'आइए आइए! आपकी जगह रोक रखी है।', en: 'Come, come! I have been saving your seat.' },
        pride: { feel: 'unsure', text: 'वहाँ देखिए। एक बच्ची डरी हुई है।', en: 'Look there. A little girl is scared.' },
        copy: { feel: 'plain', text: 'आज मैं सिखाता हूँ उसे।', en: 'Today I will teach her.' },
        first: { feel: 'plain', text: 'बिटिया, इधर देखिए। धीरे से...', en: 'Little one, please look here. Gently...' },
        tale1: { moods: M3, text: 'हाँ... अब छोड़िए... आराम से...', en: 'Yes... now let go... gently...' },
        see: { feel: 'relief', text: 'देखा? उसे भी आराम आया।', en: 'See? She feels better too.' },
        tale2: { moods: M3, text: 'मैंने कहा, हम पतंग के अंदर बैठे हैं।', en: 'I told her we are sitting inside a kite.' },
        tale3: { moods: M3, text: 'पूछती है, डोर कहाँ है! होशियार है।', en: 'She asks where the string is! Clever girl.' },
        ask: { feel: 'unsure', text: 'ठीक सिखाया ना मैंने?', en: 'I taught it right, did I not?' },
        ask2: { feel: 'unsure', text: 'कल का क्या इरादा है आपका?', en: 'What is your plan for tomorrow?' },
        kind: { feel: 'warm', text: 'चालीस साल का तजुर्बा है!', en: 'Forty years of experience!' },
        funny: { feel: 'laugh', text: 'एक कुल्हड़ चाय, बस!', en: 'One clay cup of tea, that is all!' },
        honest: { feel: 'relief', text: 'हमने एक दूसरे को सिखाया।', en: 'We taught each other.' },
        memory: { moods: M3, text: 'आपके बारे में उसे भी बताया।', en: 'I told her about you too.' },
        bump: { feel: 'plain', text: 'हवा है। हवा ही तो है।', en: 'It is wind. It is only wind.' },
        tale4: { moods: M3, text: 'बच्ची सो गई। अब हमारी बारी।', en: 'The little girl is asleep. Now it is our turn.' },
        laterKind: { feel: 'hush', text: 'उस्ताद... आपने उस्ताद कहा...', en: 'Ustad... you called me ustad...' },
        laterFunny: { feel: 'hush', text: 'चाय... कुल्हड़ वाली...', en: 'Tea... in a clay cup...' },
        laterHonest: { feel: 'hush', text: 'एक दूसरे को... हाँ...', en: 'Each other... yes...' },
        callback: { feel: 'hush', text: 'बेटे को बताऊँगा... आज मैंने सिखाया...', en: 'I will tell my son... today I was the teacher...' },
        idle: { feel: 'warm', text: 'आप साँस लीजिए... वो हमें देखकर सीखेगी।', en: 'You breathe... she will learn by watching us.' },
        wake: { feel: 'warm', text: 'कौन सो रहा था? मैं? हरगिज़ नहीं!', en: 'Who was sleeping? Me? Certainly not!' },
      },
      replies: [
        { id: 'kind', text: 'आपसे अच्छा कोई उस्ताद नहीं।', en: 'There is no better ustad than you.' },
        { id: 'funny', text: 'फ़ीस कितनी लेंगे?', en: 'What do you charge for a lesson?' },
        { id: 'honest', text: 'मुझे भी आपने ही सिखाया।', en: 'You taught me too.' },
      ],
      replies2: [
        { text: 'ख़ूब सोना है।', en: 'To sleep a lot.' },
        { text: 'मेरा इम्तिहान है।', en: 'I have an exam.' },
        { text: 'माँ से बात करनी है।', en: 'To talk to my mother.' },
      ],
    },
  ],
};
