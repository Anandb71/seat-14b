// Naina, seat 14A. Every line fits inside one slow breath out.
// feel says how a line is acted. M3 means it is recorded three ways: shaky, plain and hushed.
const M3 = ['shaky', 'plain', 'hush'];

export default {
  name: 'Naina',
  native: 'Naina',
  they: 'she',
  age: 22,
  lang: 'en-IN',
  langName: 'English',
  langNative: 'English',
  about: 'First flight today. First job interview tomorrow, nine in the morning.',
  persona:
    'Naina, 22, final year student from Vadodara. First flight, and tomorrow at nine her first job interview in Bengaluru. She is more afraid of the interview than the plane. Talks fast, jokes when nervous, everyday Indian English of a college student. Her mother packed theplas for the interviewer.',
  voice: { speaker: 'sanchita_en_social' },
  names: ['Naina', 'thepla', 'theplas', 'Vadodara', 'Bengaluru'], // of their story, for the ear of Saaras

  // said on any flight
  always: {
    again: { feel: 'unsure', text: 'Okay. Again. One more time.', en: '' },
    relief: { feel: 'relief', text: 'Oh. Okay. That actually worked.', en: '' },
    bump: { feel: 'fear', text: 'Again! No, wait. You breathe, I breathe.', en: '' },
    quiet: { feel: 'plain', text: 'Don\'t feel like talking? That\'s okay. Breathing is enough.', en: '' },
    fast1: { feel: 'shaky', text: 'Slower, slower. I cannot keep up.', en: '' },
    fast2: { feel: 'fear', text: 'Wait. Watch my hand.', en: '' },
    idle: { feel: 'unsure', text: 'Show me? How do you breathe?', en: '' },
    long: { feel: 'unsure', text: 'Okay, okay, let it out!', en: '' },
    hm: { feel: 'plain', text: 'Hmm...', en: '' },
    rude: { feel: 'relief', text: 'Wow. Okay. My cousin says that too.', en: '' },
    alarm: { feel: 'fear', text: 'No no no. Not that word. Please.', en: '' },
    what: { feel: 'unsure', text: 'Sorry, what? The engine is so loud.', en: '' },
    here: { feel: 'warm', text: 'I\'m right here. Next to you.', en: '' },
    ran: { feel: 'unsure', text: 'Did you run here? I got tired just packing.', en: '' },
    slow: { feel: 'shaky', text: 'Same. And I only sat down. Slower, together?', en: '' },
    did: { feel: 'unsure', text: 'So what was it today? Cardio, or weights?', en: '' }, // after a workout they ask this instead of their first question
    next: { feel: 'unsure', text: 'So when\'s the next workout? Not tomorrow, right?', en: '' }, // and this instead of the second one. Next time they ask how it went
    rest: { feel: 'hush', text: 'I am not sleeping... only buffering.', en: '' },
    callback: { feel: 'hush', text: 'I will tell Mummy... about you...', en: '' },
    dream1: { feel: 'hush', text: 'My strengths... are...', en: '' },
    dream2: { feel: 'hush', text: 'Five more minutes... Mummy...', en: '' },
    dream3: { feel: 'hush', text: 'Yes sir... team player...', en: '' },
    dream4: { feel: 'hush', text: 'Where do I see myself... asleep...', en: '' },
  },

  // what you can tap when they ask what you did today
  repliesDid: [
    { text: 'I ran. Now my legs are rubber.', en: '' },
    { text: 'Dumbbells. My arms are shaking, not the plane.', en: '' },
    { text: 'Twenty squats. Then the sofa called.', en: '' },
  ],

  // and when they ask when your next workout is
  repliesNext: [
    { text: 'Tomorrow morning. If my legs agree.', en: '' },
    { text: 'Monday. It is always Monday.', en: '' },
    { text: 'When the sofa lets me go.', en: '' },
  ],

  // how they sound when they remember something you told them, examples for the live writer
  remembers: [
    ['It passes.', 'It passes. I wrote that on my hand.', ''],
    ['You will be fine', 'You said I will be fine. Mummy agrees.', ''],
  ],

  flights: [
    {
      from: ['BDQ','Vadodara'],
      to: ['BLR','Bengaluru'],
      fear: 90,
      note: 'Naina has a job interview at nine tomorrow and has never been on a plane. Breathe slowly and she will copy you.',
      plan: ['like', 'job', 'ask', 'answer', 'relief', 'story1', 'ask2', 'answer2', 'story2', 'bump', 'story3', 'last'],
      jolt: 'ask', // the plane shakes just before this line, because that is what it is about
      lines: {
        open: { feel: 'fear', text: 'Sorry... what was that sound?', en: '' },
        pride: { feel: 'shaky', text: 'I am fine. Totally fine. Are you fine?', en: '' },
        copy: { feel: 'shaky', text: 'You look so calm. I am copying you, okay?', en: '' },
        like: { feel: 'fear', text: 'Like... like this?', en: '' },
        job: { moods: M3, text: 'I have an interview tomorrow. Nine in the morning.', en: '' },
        story1: { moods: M3, text: 'I practised "tell me about yourself" four hundred times.', en: '' },
        ask: { feel: 'unsure', text: 'Tell me honestly. Does this feeling ever stop?', en: '' },
        ask2: { feel: 'unsure', text: 'And who is waiting for you there?', en: '' },
        kind: { feel: 'warm', text: 'Okay. I am keeping that one.', en: '' },
        funny: { feel: 'laugh', text: 'Sir, that is my biggest strength.', en: '' },
        honest: { feel: 'relief', text: 'That is... weirdly nice to hear.', en: '' },
        story2: { moods: M3, text: 'I practised so much, I forgot who I am.', en: '' },
        story3: { moods: M3, text: 'Mummy packed theplas. For the interviewer.', en: '' },
        laterKind: { feel: 'hush', text: 'It passes... it always does...', en: '' },
        laterFunny: { feel: 'hush', text: 'I survived... this flight...', en: '' },
        laterHonest: { feel: 'hush', text: 'Not alone... okay...', en: '' },
        wake: { feel: 'warm', text: 'We landed? I was not sleeping. I was preparing.', en: '' },
      },
      replies: [
        { id: 'kind', text: 'It passes. It always does.', en: '' },
        { id: 'funny', text: 'Tell the interviewer you survived this flight.', en: '' },
        { id: 'honest', text: 'Not fully. But you won\'t be alone.', en: '' },
      ],
      replies2: [
        { text: 'My mother.', en: '' },
        { text: 'My dog.', en: '' },
        { text: 'Nobody.', en: '' },
      ],
    },
    {
      from: ['BLR','Bengaluru'],
      to: ['BDQ','Vadodara'],
      fear: 74,
      note: 'Naina is on her way home from the interview, and she has your row again. She has news. Breathe slowly and she will copy you.',
      plan: ['first', 'memory', 'tale1', 'tale2', 'tale3', 'ask', 'answer', 'relief', 'ask2', 'answer2', 'bump', 'tale4', 'last'],
      lines: {
        open: { feel: 'warm', text: 'No way. It is you! Same row!', en: '' },
        pride: { feel: 'shaky', text: 'I am not nervous today. Okay, two percent.', en: '' },
        copy: { feel: 'warm', text: 'Fine, let\'s do this. You first.', en: '' },
        first: { feel: 'shaky', text: 'Like this, right? I practised.', en: '' },
        tale1: { moods: M3, text: 'So, the interview. They said, tell me about yourself.', en: '' },
        tale2: { moods: M3, text: 'I said, I copy strangers on planes.', en: '' },
        tale3: { moods: M3, text: 'They laughed. A good laugh, I think.', en: '' },
        ask: { feel: 'unsure', text: 'But what if they never call back?', en: '' },
        ask2: { feel: 'unsure', text: 'What was the best thing about today?', en: '' },
        kind: { feel: 'warm', text: 'A luckier company. Okay, I like that.', en: '' },
        funny: { feel: 'laugh', text: 'With more theplas. As a reminder.', en: '' },
        honest: { feel: 'relief', text: 'Sting, then pass. That sounds true.', en: '' },
        memory: { moods: M3, text: 'I told Mummy about you. The calm one.', en: '' },
        tale4: { moods: M3, text: 'The interviewer ate all six theplas.', en: '' },
        laterKind: { feel: 'hush', text: 'A luckier... company...', en: '' },
        laterFunny: { feel: 'hush', text: 'Two at night... theplas...', en: '' },
        laterHonest: { feel: 'hush', text: 'Sting... then pass...', en: '' },
        callback: { feel: 'hush', text: 'If they call... I will tell you first...', en: '' },
        wake: { feel: 'warm', text: 'Vadodara? Already? I was just blinking.', en: '' },
      },
      replies: [
        { id: 'kind', text: 'Then a luckier company will.', en: '' },
        { id: 'funny', text: 'Then you call them. At two at night.', en: '' },
        { id: 'honest', text: 'It will sting. Then it will pass.', en: '' },
      ],
      replies2: [
        { text: 'I ate well.', en: '' },
        { text: 'A friend called.', en: '' },
        { text: 'Nothing, honestly.', en: '' },
      ],
    },
    {
      from: ['BDQ','Vadodara'],
      to: ['BLR','Bengaluru'],
      fear: 58,
      note: 'Naina is moving to Bengaluru. You can guess why. Across the aisle a small boy is on his first flight. Breathe slowly with her.',
      plan: ['first', 'tale1', 'see', 'tale2', 'tale3', 'ask', 'answer', 'memory', 'ask2', 'answer2', 'bump', 'tale4', 'last'],
      lines: {
        open: { feel: 'warm', text: 'Guess who got the job. Guess!', en: '' },
        pride: { feel: 'unsure', text: 'Wait, look there. That kid is scared.', en: '' },
        copy: { feel: 'warm', text: 'Can I do it this time? Please?', en: '' },
        first: { feel: 'plain', text: 'Hey, little one. Look at me. Slowly...', en: '' },
        tale1: { moods: M3, text: 'Now let it go... just like that...', en: '' },
        see: { feel: 'relief', text: 'See that? He is copying me!', en: '' },
        tale2: { moods: M3, text: 'I told him planes are just shy birds.', en: '' },
        tale3: { moods: M3, text: 'He said birds are not shy. Fair.', en: '' },
        ask: { feel: 'unsure', text: 'Was I any good at that?', en: '' },
        ask2: { feel: 'unsure', text: 'What is your plan for tomorrow?', en: '' },
        kind: { feel: 'warm', text: 'Stop it. I will cry on this plane.', en: '' },
        funny: { feel: 'laugh', text: 'I already have a job, sorry!', en: '' },
        honest: { feel: 'relief', text: 'I did. I really did.', en: '' },
        memory: { moods: M3, text: 'I told him about you. The calm one.', en: '' },
        bump: { feel: 'plain', text: 'It is just a bump. Hello, bump.', en: '' },
        tale4: { moods: M3, text: 'He is asleep. Okay, our turn.', en: '' },
        laterKind: { feel: 'hush', text: 'Better... than you...', en: '' },
        laterFunny: { feel: 'hush', text: 'Monday... okay...', en: '' },
        laterHonest: { feel: 'hush', text: 'I needed it... too...', en: '' },
        callback: { feel: 'hush', text: 'My strengths... copying calm people...', en: '' },
        idle: { feel: 'warm', text: 'You start. We will show him together.', en: '' },
        wake: { feel: 'warm', text: 'Who was sleeping? That was a meeting.', en: '' },
      },
      replies: [
        { id: 'kind', text: 'You were better at it than me.', en: '' },
        { id: 'funny', text: 'Hired. Start on Monday.', en: '' },
        { id: 'honest', text: 'You looked like you needed it too.', en: '' },
      ],
      replies2: [
        { text: 'Sleep. A lot of it.', en: '' },
        { text: 'I have an exam.', en: '' },
        { text: 'I will call my mother.', en: '' },
      ],
    },
  ],
};
