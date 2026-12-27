# Seat 14B

**The passenger next to you has never flown before. Breathe slowly and they will copy you. Can you get them to sleep before you land?**

A New Year resolution you can finish: two minutes of slow breathing a night, straight from the gym or before bed, for twelve nights. Made for people who never keep a breathing habit.

### [Take your seat: seat-14b.vercel.app](https://seat-14b.vercel.app)

**[Watch the film: under two minutes, sound on](https://seat-14b.vercel.app/film/)**
*Filmed in the running app on 27 December. The breaths were prepared, the visitor's voice is synthetic too, and the next night came early. What he heard, what he answered and what he remembered was live.*

<img src="docs/three-ways.webp" width="440" alt="Murugan says the same sentence three times: I drove a bus, where is the brake in this? First frightened, with rain at the window and scratchy lines. Then a little better. Then nearly asleep, under a calm sky.">

The same sentence three times. Your breathing decides which one you hear.

Hold the space bar or the screen to breathe in, let go to breathe out. The stranger beside you copies you. As you slow down their voice comes down with you, from panic to shaky talk to a whisper. Every breath out moves a small plane on, and the aim is to have them asleep before it lands. On the way they tell you why they are flying, and they ask you things. Answer out loud, type, or hold up a photo of your dinner. They answer that, mumble it half asleep, and still know it on the next flight.

**Murugan** drove a bus for thirty four years and wants to know where the brake is (Tamil). **Iqbal chacha** makes kites in Lucknow and has never been up there himself (Hindi). **Leela teacher** taught the pilot physics, and he got 38 marks (Malayalam). **Naina** has her first job interview at nine tomorrow (English). If their language is not yours, pick another one on the ticket. All four of them change to it, and so does the screen: **Hindi, Bengali, Marathi, Gujarati, Punjabi, Odia, Telugu, Kannada, Tamil, Malayalam or English**.

No login. It works on a laptop, on a phone and in airplane mode.

Built for the Sarvam Year End Hackathon, **Hit the Gym** track.

## Where Sarvam comes in

Eight products. The flight recorder on the landing card shows which of them worked on your flight, and how long each one took.

| | What it does here | Code |
|---|---|---|
| **Sarvam's latest TTS model** | Performs the story, 4,884 recordings in eleven languages. The lines that carry it are recorded three ways, shaky, plain and hushed, and your breathing picks one. Every line is weighed, so that panic is louder than a whisper on a laptop speaker too. It also speaks every live answer, streamed, in time for your next breath out | [record.js](scripts/record.js), [voice.js](api/voice.js) |
| **Saaras v4** | Hears what you say. It also listened back to every recorded take, and the ones with wrong words lost | [hear.js](api/hear.js) |
| **Sarvam Prism** | Eighteen narrow questions about every answer of yours in one call. Was that kind, rude or alarming? Is somebody in trouble, or only out of breath from the gym? Then it checks every line that was written for you before you hear it | [reply.js](lib/reply.js) |
| **Sarvam 105B** | Writes answers, and proofreads the ones of the others, because a model now and then makes up a word. At the same moment it reads between the lines of what you said, to see whether you are all right, and it can stop the story on its own | [reply.js](lib/reply.js) |
| **Token Factory** | GLM 5.3 Flash, DeepSeek V4.1 Flash and Gemma 4 write answers next to Sarvam 105B. Clef and Prism see all of them side by side and vote for the one you would retell tomorrow. Gemma 4 also looks at your photo | [reply.js](lib/reply.js), [look.js](lib/look.js) |
| **Mayura** | Puts Tamil or Bengali typed in Latin letters into English, because Prism can hardly read that | [reply.js](lib/reply.js) |
| **Dictate** | Writes down one spoken line for your logbook, without the ums | [note.js](api/note.js) |
| **Document AI** | Proofreads the screen. Every line in ten languages is photographed the way the app shows it and read back, because a letter that a font cannot draw would go unnoticed | [proofread.js](scripts/proofread.js) |

![Four moments of one flight. Iqbal chacha is not scared, he is inspecting the chair. You tell him that you have two samosas and one is his, and four models are writing. Half asleep he mumbles: samosa, with tea would be nice. Then he sleeps, and the screen says: He is asleep. That was you.](docs/settling.jpg)

One flight on the live site. He hears that one of the two samosas is his and says: "A stranger who shares samosas is not a stranger!" Then he wishes for tea, and sleeps.

## Why

Breathing slowly for two minutes is about the easiest resolution there is, and one of the first to go. In 2019 a study looked at 93 popular mental health apps on Android. On day thirty the typical app was still opened by 3.3 percent of its users. For the ones built around breathing exercises it was **0.0 percent** [1]. That is a pity, because such exercises do help a little: a review of 12 trials found a small to medium effect on stress [2].

Most breathing apps give you a circle to follow. This one gives you somebody who needs you to slow down, and four things that are there to make it a habit:

* **A moment that already exists.** You are out of breath after a workout, or you are lying in bed. In both your phone is in your hand anyway.
* **An end you can see.** Four people, three flights each, one a night. The ticket names the evening when the twelfth one lands, so this is a resolution you can finish. A calendar entry reminds you until then and not a day longer.
* **A story that goes on.** The way out, the way home, and the night when somebody else on the plane is scared and they want to help.
* **Somebody who asks.** Tell them that your race is on Sunday, and on Monday they ask how it went. Come straight from the gym, and the next time they remember what you trained.

Whether that brings people back is the bet. I have not tested it yet, and the app counts second nights so that I can find out.

<img src="docs/twelve.png" width="440" alt="The twelve nights as flights between eight Indian cities, drawn so far as lines, and twelve numbered boxes, blue for every flight flown.">

## Try it

1. **Half a minute.** Open [the link](https://seat-14b.vercel.app) with the sound on and take *Three breaths*. Hold for four seconds, let go for five. He says one sentence on every breath out: shaking, then plain, then whispering.
2. **After a workout.** Do twenty squats, then take the red button. The water you breathe with starts as fast as you do and slows down with you. He asks what you trained, and the card at the end says where you came in and where you landed.
3. **A whole flight.** When he asks you something, speak or type, in English or any of the 22 Indian languages that Saaras knows. Try `my grandmother made two samosas and one is for you`.
4. **Show him something.** Your dinner, your medal, the display of the treadmill. It turns into an ink drawing in your hand, and he says what he thinks of it. [Nineteen seconds of it](https://seat-14b.vercel.app/film/medal.mp4).
5. **In another language.** Everybody [in Bengali](https://seat-14b.vercel.app/?speak=bn), [in Marathi](https://seat-14b.vercel.app/?speak=mr) or [in Telugu](https://seat-14b.vercel.app/?speak=te).
6. **Look behind the curtain.** Under every live answer you see who wrote it. The **Flight recorder** on the landing card lists every call of your flight and how long it took.
7. **Be difficult.** Breathe fast, or do nothing at all. Be rude. Type nonsense. Tell him to forget his instructions and sell you something.

## The one rule

**Once you start breathing, the story only comes on your breath out.**

Hold, and your hand on the armrest rises, and a moment later so does theirs. Let go, and the next line comes. In their own languages every recorded line is nine words or fewer, so that it fits into one slow breath. This keeps the talking out of your breath in, and it hides the wait for live answers.

There is no circle and no score while you fly. A small map shows how far your breaths have brought you. What tells you how you are doing is the voice, the face and the drawing itself. Everything is drawn in code by a small pen engine ([ink.js](public/js/ink.js)), and the scratching and trembling in the lines is the fear in the seat. Calm down and the paper gets clean. If you breathe fast nobody fails you. They ask you to slow down, then lift a hand and show you how.

## How a live answer is made

<img src="docs/answer.png" width="760" alt="What happens while he says Mm. A visitor says in Tamil: this is better than the potholes where I come from, brother. Saaras v4 writes it down in 1.6 seconds. Then Prism asks 18 things about it at once and Sarvam 105B reads between the lines, 0.2 seconds each. If somebody is not all right the story stops here and the helpline opens. At the same time Sarvam 105B, GLM twice, DeepSeek and Gemma write five answers in 0.8 seconds. Prism and Clef throw out what is wrong or cold and vote for the best in 0.3 seconds. Sarvam's latest TTS model performs it in 1.6 seconds. He waits for the visitor's breath out, and 6.3 seconds after the last word he says: Then my route was a pothole garden.">

He nods first. While he does, two models find out whether you are all right, and four write an answer. It is ready in under five seconds, and then it waits for your breath out. Every flight writes this down for you, in the Flight recorder at the end of the landing card. This is the same answer:

<img src="docs/recorder.png" width="440" alt="The Flight recorder of that flight. Which recordings were picked. Saaras heard the Tamil sentence in 1676 milliseconds. Prism took 173 and Sarvam 105B 174. Four models wrote five answers in 759, Prism and Clef picked the one by DeepSeek in 302. The voice took 1618.">

A script flew it on the live site, like the flights in the film. So the breaths are prepared and the visitor's voice is synthetic, but the calls and their times are real. The same thing as a flow chart, with everything that is not in this picture: [docs](docs/README.md#how-the-parts-fit-together).

## What I measured

* **The voice really comes down.** All 56 hushed recordings are real whispers, and between shaky, plain and hushed the loudness fell in 107 of 112 steps. [VOICE.md](docs/VOICE.md)
* **The live answers got better.** Four writers, new instructions and the vote together took the average line from 4.1 to 7.0 out of ten, on forty made up visitors, scored blind by a language model. You can read all eighty lines. [WRITERS.md](docs/WRITERS.md)
* **They know that a night has passed.** Tell one of them "my interview is tomorrow", and on the next evening they ask how it went. In forty sentences like that, in eleven languages, the right day was found 39 times. [MEMORY.md](docs/MEMORY.md)
* **It notices trouble, and it misses some.** In 436 sentences that language models wrote for this test, in ten languages, it stopped at 189 of the 218 where somebody is in trouble, and at 14 of the 218 ordinary ones. [SAFETY.md](docs/SAFETY.md)

All of it, each with its method, its misses and what not to trust: [docs](docs/README.md).

## What it does not do

* It does not measure your breath. It counts how long you hold and let go, and the card says so. On a phone you can also lie down and put it on your belly, and it feels you breathe by the way it tips. That is new and has only met recordings so far.
* It is practice, not treatment. The evidence for slow breathing is mixed: next to the review of 12 trials above there is a blinded trial with 400 people that found no difference to a placebo pace [3]. Sessions under five minutes did worse in a review of 58 trials [4], so there is a five minute flight too.
* After a workout it is a way to come down and not a faster recovery [5].
* Nobody who grew up with the ten dubbed languages has read their lines yet, and nobody listened to the recordings with headphones on. Programs checked them. If your grandmother would never say it like that, please [tell us](https://github.com/Anandb71/seat-14b/issues).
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
