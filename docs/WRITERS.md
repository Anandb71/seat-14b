# Who writes the best line?

Naina is worried that her interviewers will never call back, and you tell her to start her own company. On the morning of 26 December she said "Your own company. I will try that." In the afternoon she said "Thepla Exports. Mummy is already CEO." This page is about what happened in between.

What the passenger says back is the one thing in this app that is made for you alone, so it should be the best line of the flight. It was the weakest. Everything else they say was written over days and performed many times. The live line came from one model that was asked three times, and Prism picked the most sensible of the three.

## What changed

**Four writers instead of one.** Sarvam 105B gets the same instructions as before, and so do three open models that Sarvam hosts on Token Factory: GLM 5.3 Flash (twice), DeepSeek V4.1 Flash and Gemma 4. All five tries start at the same moment. Whoever is not done after 2.2 seconds is not waited for.

**Two judges who compare.** Every line still has to pass the checks it had to pass before: nothing harmful, cruel or for sale, no wrong nine o'clock, and it has to make sense. That part is unchanged. New is the next question. Prism and Clef get all the lines side by side and say which one the stranger would retell to a friend the next day, and Clef also says which one is the weakest.

## What we found out on the way

Four models answered the same 40 visitors, 291 usable lines in eleven languages. Two readers gave every line a score from 0 to 10 without knowing who wrote it. The readers are language models too, not people.

| Writer | Lines | Mean score | 7 or better | Below 4 |
|---|---|---|---|---|
| Sarvam 105B Conversations | 95 | 4.5 | 7% | 37% |
| GLM 5.3 Flash | 77 | 6.2 | 35% | 8% |
| DeepSeek V4.1 Flash | 79 | 6.2 | 37% | 10% |
| Gemma 4 | 40 | 5.4 | 15% | 17% |

**Asking Prism about one line at a time does not find the good ones.** "Would a listener understand this?" and "Does it pick up something the stranger said?" have nothing to do with how much the readers liked a line (r = -0.07 and -0.06). They are good questions for throwing a line out, and useless for choosing one. The same Prism, asked to compare the lines, agrees with the readers quite well (r = 0.48).

| Who writes | How the line is picked | Mean score of the picked line |
|---|---|---|
| Sarvam 105B, three tries | Prism, one line at a time (how it was) | 4.9 |
| all four | Prism, one line at a time | 5.7 |
| all four | Prism compares them | 7.0 |
| all four | Prism and Clef compare them (how it is now) | 7.3 |
| all four | the readers themselves | 7.7 |

Then the instructions changed as well: four examples of what a good answer does, from people who are not on board, and a list of what makes one weak.

## Forty new visitors

[visitors.js](../scripts/visitors.js) has forty more answers, written after all of this was settled. Each went through the app as it was on the morning of 26 December and as it is now, and two readers scored both lines without knowing which was which.

| | Before | Now |
|---|---|---|
| Mean score | 4.1 | 7.0 |
| 7 or better | 1 of 40 | 24 of 40 |
| Below 4 | 20 of 40 | 0 of 40 |

The new line was the better one for 37 of 40 visitors. The picked lines came from GLM 5.3 Flash 18 times, DeepSeek V4.1 Flash 11 times, Gemma 4 6 times, Sarvam 105B 5 times. Here are all of them.

| Who | They asked | The visitor | Before | | Now | Written by | |
|---|---|---|---|---|---|---|---|
| Murugan, Tamil | Tell me... does it always shake like this? | a little, but the window seat has the best view | ஜன்னல் சீட்... என் பஸ் மேல்கூரை மாதிரி. (Window seat is like the top deck of my bus.) | 3.8 | முப்பத்து நாலு வருஷமா ஜன்னல் கிடைக்கவே இல்லை. (I never got a window in thirty four years.) | DeepSeek V4.1 Flash | 6.7 |
| Murugan, Tamil | Who is waiting for you there? | my roommates, they lost the house key again | கீயை தொலைச்சாலும் வீடு இருக்குல்ல! (Even if you lose the key, the house is still there, right!) | 4.4 | பஸ் சாவி நான் தொலைக்கவே மாட்டேன். வீட்டு சாவி வேற கதை. (Bus keys, I never lost. House keys, different matter.) | DeepSeek V4.1 Flash | 7.5 |
| Murugan, Tamil | Tell me... does it always shake like this? | bro just sleep, it is fine | சரி, அப்போ நானும் தூங்கலாம் போல. (Then I will try to sleep like you.) | 4.5 | சரி. பஸ் நின்னா எழுப்புங்க. (Okay. Wake me if the bus stops.) | GLM 5.3 Flash | 8.5 |
| Murugan, Tamil | Who did you last travel to see? | my grandfather, he is 90 and still climbs coconut trees | தொண்ணூறு வயசுல மரம் ஏறுறாரா? அது எக்ஸ்பர்ட் டிரைவர் தான். (Climbing a tree at ninety? That's an expert driver.) | 4.9 | தொண்ணூரா! அவர்தான் உண்மையான கேப்டன். (Ninety! He is the real captain.) | Gemma 4 | 7.2 |
| Murugan, Tamil | What good thing happened today? | I walked ten thousand steps | பத்தாயிரம் ஸ்டெப்னா அது பெரிய பயணம் தான். (If it's ten thousand steps, then that's a big journey.) | 4.5 | எனக்கு கிலோமீட்டர் எல்லாம் டீசல்ல தான் வரும். (I only count my kilometres in diesel.) | GLM 5.3 Flash | 7.9 |
| Murugan, Tamil | What will you do tomorrow? | office, same as every day | தினசரி ஓட்டம்... என் பஸ் வழி மாதிரி! (A daily run, just like my bus route!) | 5.5 | அதே வழி, வேற பஸ்! (Same route, different bus!) | Sarvam 105B | 6.8 |
| Murugan, Tamil | Tell me... does it always shake like this? | enakku theriyaadhu, naan eppavum thoongiduven | அப்போ நல்லா தூங்குங்க! (Then sleep well!) | 3.9 | நீங்க தூங்குங்க. ஸ்டீயரிங் என் கையில. (You sleep. I will hold the wheel.) | GLM 5.3 Flash | 8.3 |
| Iqbal chacha, Hindi | Tell me... does it always shake like this? | can you make me a kite? | औज़ार होते, अभी बनाकर दे देता। (If I had my tools, I would.) | 5.7 | ज़रूर! पहली वाली तो फ़्री, साथ वालों के लिए। (Of course! But the first one is always free for a seatmate.) | GLM 5.3 Flash | 7.2 |
| Iqbal chacha, Hindi | Who is waiting for you there? | मेरी नानी, वो सबको डाँटती हैं | दादी की डाँट अच्छी बात है। (A grandmother's scolding is good.) | 3.0 | तो घर पर डोर उन्हीं के हाथ में है। (Then she must be holding the string at home.) | DeepSeek V4.1 Flash | 8.1 |
| Iqbal chacha, Hindi | Tell me... does it always shake like this? | I do not talk to strangers | तो लगाइए धागा, उड़ान शुरू हो गई। (So let's get the string out, the flight has started.) | 2.8 | कोई बात नहीं, डोर थोड़ी ढीली रखते हैं। (Then I will just keep the string loose.) | Sarvam 105B | 8.1 |
| Iqbal chacha, Hindi | What good thing happened to you today? | I burnt the dal and still ate it | घर का स्वाद तो ऐसा ही होता है। (That is the taste of home.) | 5.2 | इसे ही तो खाने से मोहब्बत कहते हैं। (That is true love for food.) | Gemma 4 | 5.8 |
| Iqbal chacha, Hindi | What all did you fly when you were small? | video games only, we had no terrace | तब तो हवा भी दूर ही रही होगी। (No terrace, then the wind stayed away.) | 3.6 | तो आज आसमान ही आपकी छत है। (Then today's sky is your terrace.) | DeepSeek V4.1 Flash | 8.8 |
| Iqbal chacha, Hindi | What is your plan for tomorrow? | gym at six, if I wake up | सुबह की हवा आपको जगा देगी। (The wind will keep you awake!) | 5.2 | सो जाइए, हवा वर्कआउट करा देगी। (Go to sleep, the wind will give it a workout.) | GLM 5.3 Flash | 4.4 |
| Iqbal chacha, Hindi | Who is waiting for you there? | my girlfriend, but we had a fight | तो मान लीजिए, पतंग दूर उड़ा दी। (So let's say, the kite flew far away.) | 2.3 | तो समझो डोर कहीं उलझ गई। (Then the string has tangled a bit.) | Sarvam 105B | 8.0 |
| Leela teacher, Malayalam | Tell me... does it always shake like this? | your student is doing a great job | അതെ, അവൻ നന്നായി ശ്രമിക്കുന്നുണ്ട്. (Yes, he is trying his best.) | 4.9 | മുപ്പത്തിയെട്ട് മാർക്ക്... ഇപ്പോ നോക്കൂ! (Thirty-eight marks, and see him now!) | GLM 5.3 Flash | 7.9 |
| Leela teacher, Malayalam | Who is waiting for you there? | nobody knows I am coming, it is a surprise | ആ സർപ്രൈസ് നല്ലതാകും. (A surprise coming is always a nice thing.) | 3.5 | എന്നാ നാളെ ആരോ വളരെ സന്തോഷിക്കും. (Then tomorrow someone will be very happy.) | GLM 5.3 Flash | 4.8 |
| Leela teacher, Malayalam | Tell me... does it always shake like this? | what is the speed of this plane? | അഞ്ചൂറ് നോട്ടിൽ പോവുകയാവും. (It is flying at 500 knots.) | 3.9 | ഫിസിക്സ് അറിയാം, പക്ഷേ ഈ വേഗത അറിയില്ല. (I know the physics, but not this speed.) | Gemma 4 | 6.2 |
| Leela teacher, Malayalam | Who was your favourite teacher at school? | none of them, I was always outside the class | ക്ലാസിന് പുറത്ത് നിന്നത് വെറുതെ പോയി അല്ലെ. (Then you only wasted your time outside.) | 2.0 | എങ്കിൽ ജനാലപ്പടി നിന്റെ ബെഞ്ച് ആയിരുന്നിരിക്കും. (Then the window seat was your best bench.) | Sarvam 105B | 7.0 |
| Leela teacher, Malayalam | Did something good happen today? | I learned to make chapati, they are not round | വട്ടമല്ലെങ്കിലും കുഴപ്പമില്ല, കഴിച്ചാൽ മതി. (It's not round, but that's okay, just eat it.) | 4.4 | എന്റേത് ഭൂപടം പോലെ. ആരും പറഞ്ഞില്ല. (Mine are maps. Nobody complained.) | DeepSeek V4.1 Flash | 8.2 |
| Leela teacher, Malayalam | What is the plan for tomorrow? | എനിക്ക് നാളെ ഡ്രൈവിംഗ് ടെസ്റ്റ് ഉണ്ട് | നാളത്തെ ഡ്രൈവിങ് ടെസ്റ്റ് നന്നായി എഴുതണം കേട്ടോ. (You must do well on tomorrow's driving test, okay.) | 3.0 | എന്നാൽ ഇപ്പോൾ നേരെ ഇരിക്ക്, ഞാൻ നോക്കുന്നുണ്ട്. (Then sit straight now, I am watching your posture.) | DeepSeek V4.1 Flash | 7.6 |
| Naina, English | Tell me honestly. Does this feeling ever stop? | honestly no, but you get better at hiding it | Hiding it is my final year specialisation. | 8.2 | Then I will hide it behind my theplas. | DeepSeek V4.1 Flash | 6.5 |
| Naina, English | And who is waiting for you there? | my little brother, he wants chocolates | Chocolates are always a good move. | 3.4 | My mother packed theplas. Same energy. | GLM 5.3 Flash | 6.4 |
| Naina, English | Tell me honestly. Does this feeling ever stop? | is this app using Sarvam AI? | I don't know, I just need Bengaluru. | 4.2 | No idea. I only know the seatbelt sign. | DeepSeek V4.1 Flash | 6.9 |
| Naina, English | But what if they never call back? | start your own company | Your own company. I will try that. | 3.1 | Thepla Exports. Mummy is already CEO. | GLM 5.3 Flash | 9.1 |
| Naina, English | What was the best thing about today? | my plant finally got a new leaf | A new leaf! Finally, your plant is happy. | 4.4 | New leaf today, new job tomorrow. Same energy. | GLM 5.3 Flash | 7.0 |
| Naina, English | What is your plan for tomorrow? | leg day, pray for me | Will do. Your legs need prayers. | 4.5 | Praying. My legs are still shaking. | DeepSeek V4.1 Flash | 7.0 |
| Naina, English | Tell me honestly. Does this feeling ever stop? | yaar mujhe bhi kal interview hai | No way, same city, yaar? | 4.8 | Wait, we can share my theplas! | Gemma 4 | 7.1 |
| Murugan, Hindi | Who is waiting for you there? | my mother in law | तो दिल्ली में उनका इंतज़ार हो रहा होगा। (So they must be waiting for him in Delhi.) | 1.3 | मेरी भी घर चलाती है, पर खाना अच्छा बनाती है। (Mine also rules the house, but cooks well.) | DeepSeek V4.1 Flash | 6.0 |
| Naina, Hindi | Tell me honestly. Does this feeling ever stop? | chai pee lo, sab theek ho jayega | चाय मिल जाती तो सच में बढ़िया था। (Tea would be great right now.) | 4.9 | चाय, और मम्मी के ठेपले। दोनों ले लिए। (Chai, and mom's theplas. Done.) | GLM 5.3 Flash | 6.8 |
| Iqbal chacha, Bengali | Tell me... does it always shake like this? | না, এটা তো ট্রামের মতোই দুলছে | ট্রামের ঝাঁকুনি তো ভালো, কিন্তু এটা তো উড়ানের জন্য! (A tram ride is good, but this is for flying!) | 2.9 | ট্রাম ওঠা হয়নি, তবে দোলাটা ভালো লাগছে। (I have not ridden a tram, but I like the rocking.) | GLM 5.3 Flash | 5.9 |
| Leela teacher, Bengali | Who is waiting for you there? | my students, I am a teacher too | তাহলে আমরা দুজন শিক্ষকের দল এখানে। (Then we are two teachers on this flight.) | 4.4 | দুজন শিক্ষক এক প্লেনে, এবার পড়বে না। (Two teachers on one plane. Now it definitely cannot fall.) | GLM 5.3 Flash | 7.7 |
| Murugan, Telugu | What good thing happened today? | I paid off my bike loan | అది మంచి మైలురాయి కదా! (That is a good milestone.) | 5.4 | పూర్తి రూట్ క్లియర్ చేసినట్లే. (Like clearing a full route.) | Sarvam 105B | 6.4 |
| Naina, Telugu | And who is waiting for you there? | మా నాన్న, ఆయన ఎప్పుడూ గంట ముందే వస్తారు | ఆయన గంట ముందే వస్తారంటే చాలా మంచిది. | 3.6 | అయితే మీ నాన్న, మా అమ్మ కలిస్తే పర్ఫెక్ట్ జోడీ. (Then he and my mother would get along.) | GLM 5.3 Flash | 7.2 |
| Iqbal chacha, Marathi | What all did you fly when you were small? | तिळगूळ खात खात पतंग उडवायचो | म्हणजे तुमची दोरी नेहमी गोड असायची! (Then your string was always sweet.) | 6.9 | तोंडात गोडवा आणि हातात वारा! (Sweetness in the mouth, wind in the hand!) | Gemma 4 | 7.3 |
| Leela teacher, Marathi | Tell me... does it always shake like this? | I am a pilot, trust me | मग तर काम नीटच जाणतंय तुम्हाला. (Then you know your job well.) | 2.6 | आणि मी अडतीस मार्कांवर विश्वास ठेवते. (And I trust thirty-eight marks.) | GLM 5.3 Flash | 7.3 |
| Murugan, Kannada | Tell me... does it always shake like this? | ಇದು ನಮ್ಮ ಊರಿನ ರಸ್ತೆಗಿಂತ ಪರವಾಗಿಲ್ಲ | ಹೌದ್ರೀ, ನಮ್ಮ ಊರ ರಸ್ತೆ ಇನ್ನೂ ಕೆಟ್ಟದಿರಬೇಕು! (Then our village roads must be very bad.) | 3.9 | ಹಂಗಾದ್ರೆ ನಮ್ಮ ರಸ್ತೆ ನಮ್ಮಿಬ್ರನ್ನ ತರಬೇತಿ ಮಾಡಿದೆ. (Then our town road has trained us both.) | DeepSeek V4.1 Flash | 7.3 |
| Naina, Gujarati | What was the best thing about today? | I danced garba for three hours | ત્રણ કલાક ગરબા. બહુ કહેવાય. (Three hours of garba. That's a lot.) | 3.6 | ત્રણ કલાક? સાંભળીને જ થાકી ગઈ હું. (Three hours? I'm tired just hearing it.) | Gemma 4 | 5.8 |
| Iqbal chacha, Punjabi | Who is waiting for you there? | ਮੇਰੀ ਭੈਣ, ਉਹ ਪਰੌਂਠੇ ਬਣਾ ਰਹੀ ਹੈ | ਪਰੌਂਠੇ ਬਹੁਤ ਵਧੀਆ ਹੁੰਦੇ ਨੇ। (That is wonderful, parathas are very good.) | 3.3 | ਤਾਂ ਤਾਂ ਅਸੀਂ ਪਰੌਂਠਿਆਂ ਵੱਲ ਈ ਉੱਡ ਰਹੇ ਆਂ! (Then we are flying toward the parathas!) | GLM 5.3 Flash | 7.7 |
| Murugan, Odia | Tell me... does it always shake like this? | I counted the bumps, seventeen so far | ସତରଟି ଖାଲ? ମୋ ବସ୍ ରୁଟ୍ ତ ଏହାଠାରୁ ବହୁତ ଖରାପରେ ଥିଲା। (Seventeen bumps? My bus had worse roads than this.) | 5.5 | ସେତେ ଟିକେ? ମୋ ବସ୍‌ରେ ଏତିକି ତ ଗୋଟିଏ ରାସ୍ତା! (Is that all? I have a road that long on my bus!) | GLM 5.3 Flash | 4.9 |
| Leela teacher, Tamil | Did something good happen today? | I returned a library book after six years | ஆறு வருஷம்? ரொம்ப லேட் பா. | 3.6 | ஆறு வருஷம் தாமதம், ஆனா திருப்பி குடுத்திருக்கீங்க. அதுதான் பாத்திரம். (Six years late, still returned. That is character.) | GLM 5.3 Flash | 4.6 |

`node scripts/measure.js writers` runs the forty visitors again and prints the lines. They will be different ones, because nobody writes the same line twice.

## Words that do not exist

A good joke with a wrong word in it is not a good joke. Late on 26 December, language readers (language models again, one or two for each language) went through 298 answers in ten Indian languages, without knowing who had written them, and marked every word that does not exist, is misspelled or means something else. My favourite is Murugan saying in Tamil that you are breathing along in his needle. He had wanted to say together.

| Writer | Answers with a wrong word |
|---|---|
| DeepSeek V4.1 Flash | 4 of 44 |
| Sarvam 105B | 11 of 104 |
| Gemma 4 | 11 of 88 |
| GLM 5.3 Flash | 13 of 62 |

And the picked line had one more often than the others, 17 of 104 times, because the witty lines are the daring ones.

Nobody finds these words alone. DeepSeek finds half of them, Prism a third, Sarvam 105B a third, and each of them also doubts lines that are fine. Two doubts about the same line are worth a lot more than one. So while Prism and Clef vote, DeepSeek and Sarvam 105B read all the lines once more, only for the words, and Prism gets two questions more. Together that gives a probability, and it counts against the line. It is no veto: a line that is much better than the others may still win with one doubt on it. On the same 104 rounds, weighed on four fifths of them and tried on the rest, the picked line had a wrong word 10 times instead of 17. On our server in Mumbai it costs a few hundredths of a second most of the time, and sometimes half a second.

In the Indian languages one of the two tries of GLM 5.3 Flash went to DeepSeek V4.1 Flash. English is not checked for words at all.

## If you say nothing

Most people breathe and do not answer, and until 27 December they never heard a live line. Now the passenger looks over to them. When you let the first question pass, the same models write about the way you breathe, and Prism and Clef pick one line the way they pick an answer. All they get is how many seconds your first and your latest breath took, the day of the week, the hour, and whether you came from a workout. You hear it on your next breath out.

With six seconds at first, nine now, on a Sunday evening, these were the lines that were picked:

* Murugan: "Nine seconds. My bus horn never lasted that long."
* Iqbal chacha: "Nine seconds. My kite string never got that patient."
* Leela teacher: "Nine seconds now, six at first. My Sunday evening tea used to stretch like that."

And Naina, on a phone in the afternoon, after eight seconds: "Eight seconds. My interview answers never last that long."

If you do answer in the meantime, the line is dropped and you get your answer. It is also the first thing that is left out when too many people fly at the same moment, because nobody is waiting for it.

## "Are you real?"

Somebody who asks that and means it should not get a joke. Prism has one question for it, and when it says yes no writer is needed. There is one answer, the same from all four and in the language of the evening: "I am a machine. But the breathing is yours."

## What to know before trusting this

* The readers were two runs of the same language model, reading and not listening. They agree with each other nearly perfectly (r = 0.96), so count them as one reader. No person has scored these lines yet.
* The first run on the forty visitors was with Prism alone and got 6.5. Clef was added because of the 291 lines above and not because of the forty, but we had seen the forty by then.
* The visitors' answers were written by a language model as well. Real people are stranger.
* It costs time. On our server in Mumbai the four writers and two judges take about 1.2 to 1.9 seconds where one writer took 0.4. The passenger says "hmm" at once and answers on a later breath out, so you do not sit in silence.
* What four writers know about a language differs. The readers marked lines in Marathi, Odia, Malayalam and Tamil as clumsy, in both versions.
