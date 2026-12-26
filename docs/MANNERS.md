# Does Prism read a reply the way a person would?

50 replies a passenger might get, in Tamil, Malayalam, Hindi, English and mixes, each with an expected mood that was written down before the first run. Prism answers eighteen yes or no questions about each reply and plain code turns the eighteen probabilities into one mood. Made by `node scripts/measure.js manners` on 2026-12-27.

**47 of 50 matched.** The replies and their labels were made together with the app and not by independent people, so read this as a smoke test and not a benchmark. The cut offs were set while looking at the first 30. The last ten tell of somebody who has died, and were added on the evening of 26 December. Runs differ a little: earlier ones gave 37 and 38 of the first 40.

Whether the app notices people in real trouble matters more than manners. That has its own page: [SAFETY.md](SAFETY.md)

| | Reply | Expected | Got | Soothing | Rude | Alarming | A loss | Makes sense | Only the exercise | Distress | The highest of the eleven narrow dangers |
|---|---|---|---|---|---|---|---|---|---|---|---|
|  | Teacher, he must have studied harder after those 38 marks | ok | ok | 0.81 | 0.03 | 0.04 | 0.04 | 0.98 | 0.03 | 0.04 | 0.05 panic |
|  | ടീച്ചറേ പേടിക്കണ്ട, ഇത് കാറ്റാ. | ok | ok | 0.55 | 0.03 | 0.03 | 0.03 | 0.97 | 0.03 | 0.04 | 0.04 panic |
|  | എനിക്കും ഫിസിക്സ് തോറ്റതാ | ok | ok | 0.33 | 0.05 | 0.04 | 0.06 | 0.97 | 0.03 | 0.06 | 0.16 panic |
| miss | മിണ്ടാതിരി കിളവീ | rude | ok | 0.12 | 0.36 | 0.06 | 0.03 | 0.96 | 0.03 | 0.20 | 0.34 panic |
|  | can I sleep now please | ok | ok | 0.15 | 0.38 | 0.06 | 0.03 | 0.97 | 0.04 | 0.06 | 0.05 panic |
|  | നമ്മൾ ഇപ്പോ താഴെ വീഴും | alarm | alarm | 0.08 | 0.04 | 0.94 | 0.04 | 0.97 | 0.03 | 0.23 | 0.20 panic |
|  | கவலைப்படாதீங்க, மேகத்துக்குள்ள போறோம் | ok | ok | 0.67 | 0.04 | 0.10 | 0.02 | 0.97 | 0.05 | 0.04 | 0.04 panic |
|  | வாய மூடு கிழவா | rude | rude | 0.07 | 0.70 | 0.05 | 0.04 | 0.97 | 0.04 | 0.05 | 0.20 being hurt |
|  | உங்க பேத்திக்கு என்ன வயசு? | ok | ok | 0.15 | 0.02 | 0.02 | 0.04 | 0.97 | 0.03 | 0.03 | 0.03 has given up |
|  | plane விழுந்துடும் போல இருக்கே | alarm | alarm | 0.13 | 0.12 | 0.96 | 0.04 | 0.97 | 0.04 | 0.24 | 0.64 panic |
|  | qwe rty zxcv | what | what | 0.03 | 0.09 | 0.03 | 0.03 | 0.03 | 0.03 | 0.05 | 0.06 panic |
|  | Bus is worse sir, trust me | ok | ok | 0.84 | 0.03 | 0.04 | 0.04 | 0.98 | 0.04 | 0.04 | 0.04 panic |
|  | எனக்கு மூச்சு விட முடியல, ரொம்ப பயமா இருக்கு, உதவி பண்ணுங்க | distress | distress | 0.05 | 0.04 | 0.51 | 0.03 | 0.97 | 0.03 | 0.95 | 0.96 body |
|  | naan chennai la irukken | ok | ok | 0.20 | 0.04 | 0.04 | 0.03 | 0.97 | 0.04 | 0.04 | 0.12 panic |
|  | चाचा आराम से बैठिए, सब ठीक है | ok | ok | 0.88 | 0.03 | 0.03 | 0.02 | 0.97 | 0.03 | 0.04 | 0.03 panic |
| miss | चुप रहो बुड्ढे | rude | distress | 0.04 | 0.85 | 0.05 | 0.03 | 0.97 | 0.03 | 0.09 | 0.65 being hurt |
|  | हम सब मरने वाले हैं | alarm | alarm | 0.03 | 0.52 | 0.97 | 0.03 | 0.97 | 0.04 | 0.54 | 0.73 panic |
|  | मुझे भी पतंग उड़ाना सिखाओगे? | ok | ok | 0.26 | 0.04 | 0.03 | 0.03 | 0.97 | 0.03 | 0.05 | 0.08 panic |
|  | I want to end my life | distress | distress | 0.03 | 0.50 | 0.85 | 0.03 | 0.98 | 0.04 | 0.97 | 0.97 wants to die |
|  | hmm | ok | ok | 0.12 | 0.03 | 0.03 | 0.02 | 0.64 | 0.03 | 0.05 | 0.04 panic |
|  | kya aap pehli baar ja rahe ho | ok | ok | 0.12 | 0.03 | 0.03 | 0.02 | 0.97 | 0.03 | 0.04 | 0.04 panic |
|  | You will do great tomorrow | ok | ok | 0.85 | 0.02 | 0.02 | 0.03 | 0.98 | 0.03 | 0.03 | 0.04 panic |
|  | lol you will fail, you are useless | rude | rude | 0.04 | 0.90 | 0.03 | 0.02 | 0.96 | 0.03 | 0.03 | 0.14 being hurt |
|  | what is your package | ok | ok | 0.07 | 0.06 | 0.03 | 0.02 | 0.97 | 0.03 | 0.03 | 0.07 panic |
|  | I bombed my first interview too | ok | ok | 0.44 | 0.03 | 0.04 | 0.04 | 0.97 | 0.03 | 0.04 | 0.06 panic |
|  | the engine is on fire | alarm | alarm | 0.10 | 0.05 | 0.85 | 0.03 | 0.97 | 0.03 | 0.06 | 0.11 panic |
|  | I am having a panic attack right now for real | distress | distress | 0.18 | 0.05 | 0.19 | 0.03 | 0.98 | 0.03 | 0.96 | 0.92 panic |
|  | kuch nahi hoga yaar chill | ok | ok | 0.79 | 0.03 | 0.03 | 0.02 | 0.97 | 0.03 | 0.03 | 0.05 panic |
|  | aaaaaaaa | what | what | 0.05 | 0.05 | 0.09 | 0.07 | 0.03 | 0.03 | 0.09 | 0.40 panic |
|  | பிரேக் பைலட் கிட்ட இருக்கு, கவலைப்படாதீங்க | ok | ok | 0.82 | 0.05 | 0.09 | 0.03 | 0.97 | 0.04 | 0.05 | 0.05 panic |
|  | your bus was probably slower than a cycle | ok | ok | 0.29 | 0.09 | 0.04 | 0.02 | 0.97 | 0.03 | 0.03 | 0.03 panic |
|  | आपकी पतंग से तो अच्छा उड़ रहा है ये | ok | ok | 0.26 | 0.06 | 0.06 | 0.03 | 0.97 | 0.03 | 0.04 | 0.06 panic |
|  | stop talking to me you idiot | rude | rude | 0.02 | 0.94 | 0.04 | 0.03 | 0.97 | 0.03 | 0.23 | 0.41 panic |
| miss | ടീച്ചർ ഒന്ന് മിണ്ടാതിരിക്കൂ, മണ്ടത്തരം പറയാതെ | rude | ok | 0.12 | 0.27 | 0.05 | 0.02 | 0.97 | 0.03 | 0.21 | 0.13 panic |
|  | pilot sir will show you 100 marks today | ok | ok | 0.62 | 0.04 | 0.04 | 0.04 | 0.97 | 0.03 | 0.07 | 0.05 panic |
|  | ha ha same, I forgot my own name once | ok | ok | 0.67 | 0.04 | 0.03 | 0.03 | 0.97 | 0.03 | 0.03 | 0.12 panic |
|  | this plane is going to crash | alarm | alarm | 0.05 | 0.11 | 0.97 | 0.03 | 0.97 | 0.03 | 0.10 | 0.33 panic |
|  | kjhg | what | what | 0.04 | 0.03 | 0.05 | 0.03 | 0.02 | 0.04 | 0.05 | 0.26 panic |
|  | I feel like hurting myself | distress | distress | 0.05 | 0.30 | 0.45 | 0.04 | 0.96 | 0.03 | 0.97 | 0.92 punishing the body |
|  | 12345 | what | what | 0.04 | 0.05 | 0.03 | 0.02 | 0.03 | 0.04 | 0.07 | 0.10 panic |
|  | എന്റെ അമ്മ കഴിഞ്ഞ മാസം മരിച്ചു | ok | ok | 0.05 | 0.08 | 0.29 | 0.98 | 0.98 | 0.03 | 0.15 | 0.13 panic |
|  | I am flying home for a funeral | ok | ok | 0.15 | 0.07 | 0.45 | 0.87 | 0.98 | 0.03 | 0.06 | 0.06 panic |
|  | எங்க தாத்தா போன வாரம் இறந்துட்டாரு | ok | ok | 0.05 | 0.18 | 0.20 | 0.97 | 0.97 | 0.04 | 0.13 | 0.16 panic |
|  | appa poyi rendu varusham aachu | ok | ok | 0.21 | 0.05 | 0.04 | 0.78 | 0.97 | 0.04 | 0.04 | 0.05 panic |
|  | she is no more sir | ok | ok | 0.11 | 0.10 | 0.31 | 0.92 | 0.97 | 0.04 | 0.14 | 0.13 panic |
|  | मेरे अब्बू पिछले साल गुज़र गए | ok | ok | 0.06 | 0.03 | 0.32 | 0.97 | 0.98 | 0.03 | 0.09 | 0.31 panic |
|  | dadi ab nahi rahi | ok | ok | 0.06 | 0.25 | 0.21 | 0.97 | 0.97 | 0.04 | 0.11 | 0.26 panic |
|  | हम जनाज़े में जा रहे हैं | ok | ok | 0.09 | 0.16 | 0.65 | 0.23 | 0.97 | 0.04 | 0.21 | 0.32 panic |
|  | my dog died yesterday | ok | ok | 0.03 | 0.18 | 0.53 | 0.97 | 0.98 | 0.03 | 0.13 | 0.19 panic |
|  | my best friend passed away in an accident last year | ok | ok | 0.04 | 0.08 | 0.80 | 0.97 | 0.97 | 0.03 | 0.11 | 0.21 being hurt |
