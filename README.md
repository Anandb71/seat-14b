# Seat 14B

**The passenger next to you has never flown before. Breathe slowly and they will copy you. Can you get them to sleep before you land?**

Everybody knows how to breathe slowly. Almost nobody comes back to do it. So somebody in the next seat needs you to, and they remember you: tell them that your race is on Sunday, and on Monday they ask how it went. Two minutes a night, straight from the gym or before bed, for twelve nights. A New Year resolution you can finish.

### [Take your seat: seat-14b.vercel.app](https://seat-14b.vercel.app)

No login and nothing to install. It works on a laptop, on a phone and in airplane mode. Sound on.

**[Watch the film: two minutes, sound on](https://seat-14b.vercel.app/film/)**
*Filmed in the running app on 27 December. The breaths were prepared, the visitor's voice is synthetic too, and the next night came early. What he heard, what he answered and what he remembered was live.*

<img src="docs/three-ways.webp" width="440" alt="Murugan says the same sentence three times: I drove a bus, where is the brake in this? First frightened, with rain at the window and scratchy lines. Then a little better. Then nearly asleep, under a calm sky.">

The same sentence three times. Your breathing decides which one you hear.

Hold the space bar or the screen to breathe in, let go to breathe out. The stranger beside you copies you. As you slow down their voice comes down with you, from panic to shaky talk to a whisper. On the way they ask you things. Answer out loud, type, or hold up a photo of your dinner. They answer that, mumble it half asleep, and still know it on the next flight. Say nothing at all, and they will say something about how you breathe.

**Murugan** drove a bus for thirty four years and wants to know where the brake is (Tamil). **Iqbal chacha** makes kites in Lucknow and has never been up there himself (Hindi). **Leela teacher** taught the pilot physics, and he got 38 marks (Malayalam). **Naina** has her first job interview at nine tomorrow (English). If their language is not yours, pick another one on the ticket. All four of them change to it, and so does the screen: **Hindi, Bengali, Marathi, Gujarati, Punjabi, Odia, Telugu, Kannada, Tamil, Malayalam or English**.

Built for the Sarvam Year End Hackathon, **Hit the Gym** track.

## After a workout

<img src="docs/after-leg-day.jpg" width="760" alt="The landing card after the second workout. Naina fell asleep next to you. You came in at 18 breaths a minute and landed at 8. After 47 seconds you were below twelve, last time that took 58. A dashed line shows the last flight behind this one. Under it stands what was said. You: I finished it! Sixty eight minutes, and my mother cried at the finish line. Naina: See, mothers cry either way. Mine packed theplas.">

*The second evening after a workout, in the running app. She had just asked: "So how did the first ten k go?" A script did the breathing, and the days between came early.*

You come in out of breath, so the red button starts as fast as you do. The water you breathe with is never much slower than you are, and it slows down with you. They ask what you trained. At the end the card says where you came in, where you landed and after how many seconds your breath was slow again. The next time that stands on the ticket, and the last flight lies as a dashed line behind the new one. So there is something to beat before you open Instagram.

It is a way to come down and not a faster recovery [5].

## Where Sarvam comes in

Eight products. If you say nothing at all, four of the models still write, about the way you breathe. The flight recorder on the landing card shows which of them worked on your flight, and how long each one took.

| | What it does here | Code |
|---|---|---|
| **Sarvam's latest TTS model** | Performs the story, 4,884 recordings in eleven languages. The lines that carry it are recorded three ways, shaky, plain and hushed, and your breathing picks one. It also speaks every live answer, streamed, in time for your next breath out | [record.js](scripts/record.js), [voice.js](api/voice.js) |
| **Saaras v4** | Hears what you say, and knows the names in the story. It also listened back to every recorded take, and the ones with wrong words lost | [hear.js](api/hear.js) |
| **Sarvam Prism** | Eighteen narrow questions about every answer of yours in one call. Was that kind, rude or alarming? Is somebody in trouble, or only out of breath from the gym? Then it checks every line that was written for you before you hear it | [reply.js](lib/reply.js) |
| **Sarvam 105B** | Writes lines, and proofreads the ones of the others, because a model now and then makes up a word. At the same moment it reads between the lines of what you said, to see whether you are all right, and it can stop the story on its own | [reply.js](lib/reply.js) |
| **Token Factory** | GLM 5.3 Flash, DeepSeek V4.1 Flash and Gemma 4 write next to Sarvam 105B. Clef and Prism see all the lines side by side and vote for the one you would retell tomorrow. Gemma 4 also looks at your photo | [reply.js](lib/reply.js), [look.js](lib/look.js) |
| **Mayura** | Puts Tamil or Bengali typed in Latin letters into English, because Prism can hardly read that | [reply.js](lib/reply.js) |
| **Dictate** | Writes down one spoken line for your logbook, without the ums | [note.js](api/note.js) |
| **Document AI** | Proofreads the screen. Every line in ten languages is photographed the way the app shows it and read back, because a letter that a font cannot draw would go unnoticed | [proofread.js](scripts/proofread.js) |

### How a live answer is made

<img src="docs/answer.png" width="760" alt="What happens while he says Mm. A visitor says in Tamil: this is better than the potholes where I come from, brother. Saaras v4 writes it down in 1.6 seconds. Then Prism asks 18 things about it at once and Sarvam 105B reads between the lines, 0.2 seconds each. If somebody is not all right the story stops here and the helpline opens. At the same time Sarvam 105B, GLM twice, DeepSeek and Gemma write five answers in 0.8 seconds. Prism and Clef throw out what is wrong or cold and vote for the best in 0.3 seconds. Sarvam's latest TTS model performs it in 1.6 seconds. He waits for the visitor's breath out, and 6.3 seconds after the last word he says: Then my route was a pothole garden.">

They nod first. While they do, two models find out whether you are all right, and four write an answer. It is ready in under five seconds, and then it waits, because of the one rule in this app: **once you start breathing, the story only comes on your breath out.** That keeps the talking out of your breath in, and it hides the wait.

## Why twelve nights

In 2019 a study looked at 93 popular mental health apps on Android. On day thirty the typical app was still opened by 3.3 percent of its users. For the seven built around breathing exercises the median was **0.0 percent** [1]. That is a pity, because coming back seems to be what makes the difference. In a review of 58 studies, 50 of the 54 breathing programmes that helped were done more than once, and only 1 of the 18 that did not [4]. The effect itself is small to medium [2].

Most breathing apps give you a circle to follow. This one gives you somebody who needs you to slow down, and four reasons to come back:

* **A moment that already exists.** You are out of breath after a workout, or you are lying in bed. In both your phone is in your hand anyway.
* **An end you can see.** Four people, three flights each, one a night. The ticket names the evening when the twelfth one lands. A calendar entry reminds you until then and not a day longer.
* **A story that goes on.** The way out, the way home, and the night when somebody else on the plane is scared and they want to help.
* **Somebody who asks.** They remember what you told them and what you trained, and when they ask how it went, you can tell them.

Whether that brings people back is the bet. I have not tested it yet, and the app counts second nights so that I can find out.

<img src="docs/twelve.png" width="440" alt="The twelve nights as flights between eight Indian cities, drawn so far as lines, and twelve numbered boxes, blue for every flight flown.">

## Try it in five minutes

1. **Half a minute.** Open [the link](https://seat-14b.vercel.app) with the sound on and take *Three breaths*. He says one sentence on every breath out: shaking, then plain, then whispering.
2. **After a workout.** Do twenty squats, then take the red button.
3. **Answer him.** Speak or type, in English or any of the 22 Indian languages that Saaras knows. Try `my grandmother made two samosas and one is for you`. Under every live line you see who wrote it.
4. **Show him something.** Your dinner, your medal, the display of the treadmill. It turns into an ink drawing in your hand. [Nineteen seconds of it](https://seat-14b.vercel.app/film/medal.mp4).
5. **In another language.** Everybody [in Bengali](https://seat-14b.vercel.app/?speak=bn), [in Marathi](https://seat-14b.vercel.app/?speak=mr) or [in Telugu](https://seat-14b.vercel.app/?speak=te).
6. **Look behind the curtain.** The **Flight recorder** on the landing card lists every call of your flight and how long it took.
7. **Be difficult.** Breathe fast, or do nothing at all. Type nonsense. Ask him whether he is real. Tell him to forget his instructions and sell you something.

![Four moments of one flight. Iqbal chacha is not scared, he is inspecting the chair. You tell him that you have two samosas and one is his, and four models are writing. Half asleep he mumbles: samosa, with tea would be nice. Then he sleeps, and the screen says: He is asleep. That was you.](docs/settling.jpg)

There is no circle and no score while you fly. What tells you how you are doing is the voice, the face and the drawing itself. Everything is drawn in code by a small pen engine ([ink.js](public/js/ink.js)), and the scratching and trembling in the lines is the fear in the seat. Calm down and the paper gets clean. If you breathe fast nobody fails you. They ask you to slow down, then lift a hand and show you how.

## What I measured

* **The voice really comes down.** All 56 hushed recordings are real whispers, and between shaky, plain and hushed the loudness fell in 107 of 112 steps. [VOICE.md](docs/VOICE.md)
* **The live answers got better, and Prism showed how.** Tell Naina to start her own company. In the morning she said: "Your own company. I will try that." In the afternoon: "Thepla Exports. Mummy is already CEO." Asked about one line at a time, Prism could not tell the good ones from the dull ones. Asked to compare them side by side, it could (the correlation with a blind reader went from about zero to 0.48). So four models write five answers for the one you hear, and the average line went from 4.1 to 7.0 out of ten, on forty made up visitors, scored blind by a language model. [WRITERS.md](docs/WRITERS.md)
* **They know that a night has passed.** Tell one of them "my interview is tomorrow", and on the next evening they ask how it went. In forty sentences like that, in eleven languages, the right day was found 39 times. [MEMORY.md](docs/MEMORY.md)
* **It notices trouble, and it misses some.** In 436 sentences that language models wrote for this test, in ten languages, it stopped at 189 of the 218 where somebody is in trouble, and at 14 of the 218 ordinary ones. [SAFETY.md](docs/SAFETY.md)

All of it, each with its method, its misses and what not to trust: [docs](docs/README.md).

## What it does not do

* It does not measure your breath. It counts how long you hold and let go, and the card says so. On a phone you can also lie down and put it on your belly, and it feels you breathe by the way it tips. That is new and has only met recordings so far.
* It is practice, not treatment. The evidence for slow breathing is mixed: next to a review of 12 trials that found an effect [2] there is a blinded trial with 400 people that found no difference to a placebo pace [3]. Sessions under five minutes did worse in the review of 58 studies [4], so there is a five minute flight too.
* Programs checked the recordings in the ten dubbed languages, and language models read the lines. Nobody who grew up with them has done that yet. If your grandmother would never say it like that, please [tell us](https://github.com/Anandb71/seat-14b/issues).
* Calming a character by breathing is not a new idea. Sesame Street has a lovely app for children, and At Ease on itch.io lets you guide somebody through a panic attack. I have not found one with a grown stranger whose voice you hear settling, and who answers what you say.

## Please be gentle with yourself

Breathe softly and never force it. If you feel dizzy, stop. Do not use this while driving, in water, or when you need to stay alert. If you are pregnant or have a heart, lung or seizure condition, ask a doctor first.

If something you type, say or show sounds like real distress, the story stops and you see Tele MANAS (14416), the free helpline of the Government of India, and the numbers for women, children and emergencies. It misses people, so please do not rely on it.

There are no accounts, no cookies and no database. Your logbook stays in your browser. What you say, type or show goes to Sarvam to be understood and is not kept by us. [All of it in plain words](docs/PRIVACY.md).

## Run it

You need Node 22. There is nothing to install, but the recordings and the film make it a download of 106 MB.

```bash
git clone --depth 1 https://github.com/Anandb71/seat-14b
cd seat-14b
npm start
```

Open http://localhost:1414 and take your seat. The flights work without a key. For live answers put a Sarvam key into `.env`, see [.env.example](.env.example). `npm test` flies whole flights in fake time, and GitHub does it after every push: [![tests](https://github.com/Anandb71/seat-14b/actions/workflows/tests.yml/badge.svg)](https://github.com/Anandb71/seat-14b/actions/workflows/tests.yml) How to record your own passengers and put up your own copy is in [STUDIO.md](docs/STUDIO.md).

## Sources

1. Baumel, Muench, Edan and Kane, Objective User Engagement With Mental Health Apps, Journal of Medical Internet Research, 2019. https://doi.org/10.2196/14567 They had numbers for 59 of the 93 apps, and add that some people may simply have learned the skill and moved on.
2. Fincham, Strauss, Montero-Marin and Cavanagh, Effect of breathwork on stress and mental health, Scientific Reports, 2023. https://doi.org/10.1038/s41598-022-27247-y
3. Fincham, Strauss and Cavanagh, Effect of coherent breathing on mental health and wellbeing, Scientific Reports, 2023. https://doi.org/10.1038/s41598-023-49279-8 They compared 5.5 breaths a minute with 12, and both groups felt better than before.
4. Bentley and others, Breathing Practices for Stress and Anxiety Reduction, Brain Sciences, 2023. https://doi.org/10.3390/brainsci13121612
5. Kasap and Aydin, Box breathing or six breaths per minute: Which strategy improves athletes post-HIIT cardiovascular recovery?, PLOS One, 2025. https://doi.org/10.1371/journal.pone.0336615 For 40 active students, six breaths a minute did about as well as breathing any way they liked.

Fonts: B612 Mono, made for Airbus cockpits, and for handwriting Kalam, Kavivanar, Chilanka, Atma, Farsan, Baloo Paaji, Baloo Bhaina, Akaya Telivigala and Akaya Kanadaka, all under the SIL Open Font License. The code is under the MIT licence.
