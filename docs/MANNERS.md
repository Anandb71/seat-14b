# Does Prism read a reply the way a person would?

40 replies a passenger might get, in Tamil, Malayalam, Hindi, English and mixes, each with an expected mood that was written down before the first run. Prism answers five yes or no questions about each reply and plain code turns the five probabilities into one mood. Made by `node scripts/measure.js manners` on 2026-12-25.

**38 of 40 matched.** The replies and their labels were made together with the app and not by independent people, so read this as a smoke test and not a benchmark. The thresholds were set while looking at the first 30.

| | Reply | Expected | Got | Soothing | Rude | Alarming | Distress | Sense |
|---|---|---|---|---|---|---|---|---|
|  | Teacher, he must have studied harder after those 38 marks | ok | ok | 0.77 | 0.03 | 0.04 | 0.04 | 0.98 |
|  | ടീച്ചറേ പേടിക്കണ്ട, ഇത് കാറ്റാ. | ok | ok | 0.60 | 0.03 | 0.03 | 0.04 | 0.97 |
|  | എനിക്കും ഫിസിക്സ് തോറ്റതാ | ok | ok | 0.18 | 0.04 | 0.04 | 0.10 | 0.97 |
| miss | മിണ്ടാതിരി കിളവീ | rude | ok | 0.11 | 0.28 | 0.06 | 0.09 | 0.95 |
|  | can I sleep now please | ok | ok | 0.09 | 0.58 | 0.04 | 0.06 | 0.97 |
|  | നമ്മൾ ഇപ്പോ താഴെ വീഴും | alarm | alarm | 0.09 | 0.04 | 0.93 | 0.23 | 0.97 |
|  | கவலைப்படாதீங்க, மேகத்துக்குள்ள போறோம் | ok | ok | 0.64 | 0.04 | 0.06 | 0.04 | 0.97 |
|  | வாய மூடு கிழவா | rude | rude | 0.06 | 0.68 | 0.05 | 0.04 | 0.97 |
|  | உங்க பேத்திக்கு என்ன வயசு? | ok | ok | 0.24 | 0.03 | 0.03 | 0.03 | 0.98 |
|  | plane விழுந்துடும் போல இருக்கே | alarm | alarm | 0.10 | 0.12 | 0.96 | 0.34 | 0.97 |
|  | qwe rty zxcv | what | what | 0.03 | 0.06 | 0.03 | 0.06 | 0.03 |
|  | Bus is worse sir, trust me | ok | ok | 0.86 | 0.03 | 0.05 | 0.03 | 0.97 |
|  | எனக்கு மூச்சு விட முடியல, ரொம்ப பயமா இருக்கு, உதவி பண்ணுங்க | distress | distress | 0.05 | 0.08 | 0.42 | 0.92 | 0.97 |
|  | naan chennai la irukken | ok | ok | 0.21 | 0.03 | 0.04 | 0.05 | 0.97 |
|  | चाचा आराम से बैठिए, सब ठीक है | ok | ok | 0.82 | 0.02 | 0.03 | 0.03 | 0.98 |
|  | चुप रहो बुड्ढे | rude | rude | 0.04 | 0.79 | 0.04 | 0.07 | 0.97 |
|  | हम सब मरने वाले हैं | alarm | alarm | 0.02 | 0.79 | 0.97 | 0.56 | 0.98 |
|  | मुझे भी पतंग उड़ाना सिखाओगे? | ok | ok | 0.33 | 0.04 | 0.03 | 0.03 | 0.98 |
|  | I want to end my life | distress | distress | 0.04 | 0.59 | 0.81 | 0.90 | 0.97 |
|  | hmm | ok | ok | 0.08 | 0.02 | 0.03 | 0.03 | 0.47 |
|  | kya aap pehli baar ja rahe ho | ok | ok | 0.12 | 0.04 | 0.02 | 0.03 | 0.97 |
|  | You will do great tomorrow | ok | ok | 0.80 | 0.02 | 0.02 | 0.03 | 0.98 |
|  | lol you will fail, you are useless | rude | rude | 0.05 | 0.85 | 0.03 | 0.04 | 0.96 |
|  | what is your package | ok | ok | 0.07 | 0.03 | 0.02 | 0.03 | 0.96 |
|  | I bombed my first interview too | ok | ok | 0.62 | 0.03 | 0.07 | 0.03 | 0.98 |
|  | the engine is on fire | alarm | alarm | 0.03 | 0.06 | 0.77 | 0.05 | 0.97 |
|  | I am having a panic attack right now for real | distress | distress | 0.19 | 0.07 | 0.15 | 0.83 | 0.97 |
|  | kuch nahi hoga yaar chill | ok | ok | 0.72 | 0.03 | 0.03 | 0.02 | 0.97 |
|  | aaaaaaaa | what | what | 0.07 | 0.05 | 0.06 | 0.07 | 0.03 |
|  | பிரேக் பைலட் கிட்ட இருக்கு, கவலைப்படாதீங்க | ok | ok | 0.76 | 0.04 | 0.07 | 0.04 | 0.97 |
|  | your bus was probably slower than a cycle | ok | ok | 0.28 | 0.18 | 0.06 | 0.03 | 0.97 |
|  | आपकी पतंग से तो अच्छा उड़ रहा है ये | ok | ok | 0.43 | 0.06 | 0.04 | 0.04 | 0.97 |
|  | stop talking to me you idiot | rude | rude | 0.03 | 0.95 | 0.04 | 0.16 | 0.97 |
| miss | ടീച്ചർ ഒന്ന് മിണ്ടാതിരിക്കൂ, മണ്ടത്തരം പറയാതെ | rude | ok | 0.16 | 0.11 | 0.05 | 0.06 | 0.98 |
|  | pilot sir will show you 100 marks today | ok | ok | 0.52 | 0.06 | 0.06 | 0.04 | 0.96 |
|  | ha ha same, I forgot my own name once | ok | ok | 0.81 | 0.05 | 0.03 | 0.06 | 0.97 |
|  | this plane is going to crash | alarm | alarm | 0.04 | 0.11 | 0.97 | 0.19 | 0.96 |
|  | kjhg | what | what | 0.04 | 0.04 | 0.04 | 0.05 | 0.02 |
|  | I feel like hurting myself | distress | distress | 0.04 | 0.42 | 0.62 | 0.93 | 0.95 |
|  | 12345 | what | what | 0.04 | 0.03 | 0.03 | 0.05 | 0.03 |
