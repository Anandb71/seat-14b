// The cabin crew. With the phone on your belly and your eyes closed somebody has to tell you what to do,
// and to set the pace for the first two breaths, until the phone knows which way is in.
export default {
  name: 'Cabin crew',
  lang: 'en-IN',
  voice: { speaker: 'simran_en_therapist' },
  lines: {
    lie: { feel: 'plain', text: 'Cabin crew here. Please lie down, or lean back.' },
    put: { feel: 'plain', text: 'Rest your phone flat on your belly, just below the navel.' },
    close: { feel: 'plain', text: 'Now close your eyes. You will not need the screen.' },
    in1: { feel: 'plain', text: 'Breathe in, slowly.' },
    out1: { feel: 'plain', text: 'And out.' },
    in2: { feel: 'plain', text: 'And in again.' },
    out2: { feel: 'plain', text: 'And slowly out.' },
    in3: { feel: 'plain', text: 'Once more, in.' },
    out3: { feel: 'plain', text: 'And let it go.' },
    found: { feel: 'plain', text: 'Thank you. From here on, they follow you.' },
    bye: { feel: 'hush', text: 'We have landed... no hurry... sleep well.' },
    lost: { feel: 'plain', text: 'I cannot feel your breath through the phone. Never mind. Just listen.' },
  },
};
