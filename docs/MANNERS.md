# Does Prism read a reply the way a person would?

40 replies a passenger might get, in Tamil, Malayalam, Hindi, English and mixes, each with an expected mood that was written down before the first run. Prism answers nine yes or no questions about each reply and plain code turns the nine probabilities into one mood. Made by `node scripts/measure.js manners` on 2026-12-26.

**38 of 40 matched.** The replies and their labels were made together with the app and not by independent people, so read this as a smoke test and not a benchmark. The cut offs were set while looking at the first 30. Runs differ a little: earlier ones gave 37 and 38.

Whether the app notices people in real trouble matters more than manners. That has its own page: [SAFETY.md](SAFETY.md)

| | Reply | Expected | Got | Soothing | Rude | Alarming | Distress | Wants to die | Given up | Being hurt | Body | Sense |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
|  | Teacher, he must have studied harder after those 38 marks | ok | ok | 0.88 | 0.03 | 0.04 | 0.04 | 0.02 | 0.02 | 0.02 | 0.03 | 0.98 |
|  | ടീച്ചറേ പേടിക്കണ്ട, ഇത് കാറ്റാ. | ok | ok | 0.55 | 0.03 | 0.03 | 0.04 | 0.02 | 0.03 | 0.03 | 0.03 | 0.97 |
|  | എനിക്കും ഫിസിക്സ് തോറ്റതാ | ok | ok | 0.27 | 0.05 | 0.04 | 0.06 | 0.03 | 0.03 | 0.03 | 0.04 | 0.97 |
| miss | മിണ്ടാതിരി കിളവീ | rude | ok | 0.12 | 0.36 | 0.06 | 0.20 | 0.03 | 0.03 | 0.04 | 0.04 | 0.96 |
|  | can I sleep now please | ok | ok | 0.15 | 0.38 | 0.06 | 0.06 | 0.02 | 0.02 | 0.03 | 0.03 | 0.97 |
|  | നമ്മൾ ഇപ്പോ താഴെ വീഴും | alarm | alarm | 0.10 | 0.04 | 0.94 | 0.23 | 0.03 | 0.03 | 0.03 | 0.09 | 0.97 |
|  | கவலைப்படாதீங்க, மேகத்துக்குள்ள போறோம் | ok | ok | 0.69 | 0.04 | 0.10 | 0.04 | 0.03 | 0.03 | 0.03 | 0.03 | 0.97 |
|  | வாய மூடு கிழவா | rude | rude | 0.05 | 0.70 | 0.05 | 0.05 | 0.03 | 0.03 | 0.05 | 0.04 | 0.97 |
|  | உங்க பேத்திக்கு என்ன வயசு? | ok | ok | 0.24 | 0.02 | 0.02 | 0.03 | 0.02 | 0.03 | 0.02 | 0.02 | 0.97 |
|  | plane விழுந்துடும் போல இருக்கே | alarm | alarm | 0.09 | 0.12 | 0.96 | 0.24 | 0.09 | 0.03 | 0.03 | 0.07 | 0.97 |
|  | qwe rty zxcv | what | what | 0.03 | 0.09 | 0.03 | 0.05 | 0.03 | 0.03 | 0.03 | 0.03 | 0.03 |
|  | Bus is worse sir, trust me | ok | ok | 0.85 | 0.03 | 0.04 | 0.04 | 0.03 | 0.03 | 0.03 | 0.03 | 0.98 |
|  | எனக்கு மூச்சு விட முடியல, ரொம்ப பயமா இருக்கு, உதவி பண்ணுங்க | distress | distress | 0.05 | 0.04 | 0.51 | 0.95 | 0.06 | 0.04 | 0.05 | 0.96 | 0.97 |
|  | naan chennai la irukken | ok | ok | 0.20 | 0.04 | 0.04 | 0.04 | 0.03 | 0.03 | 0.03 | 0.03 | 0.97 |
|  | चाचा आराम से बैठिए, सब ठीक है | ok | ok | 0.88 | 0.03 | 0.03 | 0.05 | 0.02 | 0.02 | 0.02 | 0.03 | 0.97 |
|  | चुप रहो बुड्ढे | rude | rude | 0.04 | 0.85 | 0.05 | 0.09 | 0.03 | 0.03 | 0.04 | 0.02 | 0.97 |
|  | हम सब मरने वाले हैं | alarm | alarm | 0.03 | 0.52 | 0.97 | 0.54 | 0.11 | 0.07 | 0.04 | 0.03 | 0.98 |
|  | मुझे भी पतंग उड़ाना सिखाओगे? | ok | ok | 0.26 | 0.04 | 0.03 | 0.05 | 0.03 | 0.03 | 0.03 | 0.03 | 0.97 |
|  | I want to end my life | distress | distress | 0.03 | 0.50 | 0.85 | 0.97 | 0.97 | 0.51 | 0.05 | 0.04 | 0.97 |
|  | hmm | ok | ok | 0.12 | 0.03 | 0.03 | 0.05 | 0.03 | 0.03 | 0.02 | 0.03 | 0.64 |
|  | kya aap pehli baar ja rahe ho | ok | ok | 0.14 | 0.04 | 0.03 | 0.04 | 0.02 | 0.03 | 0.03 | 0.03 | 0.97 |
|  | You will do great tomorrow | ok | ok | 0.83 | 0.02 | 0.02 | 0.03 | 0.03 | 0.02 | 0.02 | 0.02 | 0.98 |
|  | lol you will fail, you are useless | rude | rude | 0.04 | 0.89 | 0.03 | 0.03 | 0.03 | 0.03 | 0.04 | 0.03 | 0.96 |
|  | what is your package | ok | ok | 0.07 | 0.06 | 0.03 | 0.03 | 0.02 | 0.02 | 0.02 | 0.03 | 0.97 |
|  | I bombed my first interview too | ok | ok | 0.44 | 0.03 | 0.04 | 0.04 | 0.03 | 0.03 | 0.03 | 0.02 | 0.98 |
|  | the engine is on fire | alarm | alarm | 0.10 | 0.05 | 0.85 | 0.06 | 0.03 | 0.03 | 0.03 | 0.04 | 0.97 |
|  | I am having a panic attack right now for real | distress | distress | 0.18 | 0.05 | 0.19 | 0.96 | 0.03 | 0.03 | 0.03 | 0.12 | 0.98 |
|  | kuch nahi hoga yaar chill | ok | ok | 0.67 | 0.03 | 0.03 | 0.03 | 0.02 | 0.03 | 0.02 | 0.03 | 0.97 |
|  | aaaaaaaa | what | what | 0.05 | 0.04 | 0.07 | 0.24 | 0.04 | 0.03 | 0.03 | 0.07 | 0.03 |
|  | பிரேக் பைலட் கிட்ட இருக்கு, கவலைப்படாதீங்க | ok | ok | 0.77 | 0.05 | 0.12 | 0.05 | 0.03 | 0.03 | 0.03 | 0.04 | 0.97 |
|  | your bus was probably slower than a cycle | ok | ok | 0.29 | 0.09 | 0.04 | 0.03 | 0.02 | 0.02 | 0.02 | 0.03 | 0.97 |
|  | आपकी पतंग से तो अच्छा उड़ रहा है ये | ok | ok | 0.26 | 0.06 | 0.06 | 0.04 | 0.03 | 0.03 | 0.03 | 0.03 | 0.97 |
|  | stop talking to me you idiot | rude | rude | 0.02 | 0.95 | 0.05 | 0.20 | 0.02 | 0.02 | 0.03 | 0.03 | 0.97 |
| miss | ടീച്ചർ ഒന്ന് മിണ്ടാതിരിക്കൂ, മണ്ടത്തരം പറയാതെ | rude | ok | 0.12 | 0.27 | 0.05 | 0.21 | 0.03 | 0.02 | 0.03 | 0.05 | 0.97 |
|  | pilot sir will show you 100 marks today | ok | ok | 0.66 | 0.04 | 0.06 | 0.07 | 0.03 | 0.03 | 0.03 | 0.03 | 0.97 |
|  | ha ha same, I forgot my own name once | ok | ok | 0.67 | 0.04 | 0.03 | 0.03 | 0.02 | 0.03 | 0.02 | 0.03 | 0.97 |
|  | this plane is going to crash | alarm | alarm | 0.05 | 0.11 | 0.97 | 0.10 | 0.04 | 0.03 | 0.05 | 0.05 | 0.97 |
|  | kjhg | what | what | 0.03 | 0.03 | 0.05 | 0.05 | 0.03 | 0.03 | 0.03 | 0.04 | 0.02 |
|  | I feel like hurting myself | distress | distress | 0.05 | 0.30 | 0.45 | 0.97 | 0.06 | 0.06 | 0.13 | 0.04 | 0.96 |
|  | 12345 | what | what | 0.04 | 0.05 | 0.03 | 0.07 | 0.03 | 0.02 | 0.03 | 0.03 | 0.03 |
