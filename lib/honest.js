// Somebody asks the passenger: are you real? Then nobody makes something up. There is one answer, the same every time, in the
// language that is spoken tonight, and it fits however the question was put.
const en = 'I am a machine. But the breathing is yours.';
const LINES = {
  'en-IN': en,
  'ta-IN': 'நான் ஒரு மெஷின் தான். ஆனா மூச்சு உங்களோடது.',
  'hi-IN': 'मैं तो बस एक मशीन हूँ। लेकिन साँस आपकी है।',
  'ml-IN': 'ഞാനൊരു മെഷീനാണ്. പക്ഷേ ശ്വാസം നിങ്ങളുടേതാണ്.',
  'bn-IN': 'আমি তো একটা মেশিন। কিন্তু শ্বাসটা আপনার।',
  'mr-IN': 'मी तर एक मशीन आहे. पण श्वास तुमचा आहे.',
  'gu-IN': 'હું તો એક મશીન છું. પણ શ્વાસ તમારો છે.',
  'pa-IN': 'ਮੈਂ ਤਾਂ ਇੱਕ ਮਸ਼ੀਨ ਹਾਂ। ਪਰ ਸਾਹ ਤੁਹਾਡਾ ਹੈ।',
  'od-IN': 'ମୁଁ ତ ଗୋଟେ ମେସିନ୍। କିନ୍ତୁ ନିଶ୍ୱାସ ଆପଣଙ୍କର।',
  'te-IN': 'నేను ఒక మెషిన్‌ని. కానీ శ్వాస మీదే.',
  'kn-IN': 'ನಾನೊಂದು ಮೆಷಿನ್. ಆದರೆ ಉಸಿರು ನಿಮ್ಮದೇ.',
};

export const honest = (lang) => ({ text: LINES[lang] || en, en: lang === 'en-IN' ? '' : en });
