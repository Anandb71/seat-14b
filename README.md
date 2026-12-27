# Seat 14B

**A gym resolution does not end at the gym. It ends on the evening you skip and nobody asks. In seat 14A sits somebody who asks.**

### [Take your seat: seat-14b.vercel.app](https://seat-14b.vercel.app)

No login, nothing to install, everything is switched on. Laptop or phone, sound on. **[Or watch the film first](https://seat-14b.vercel.app/film/)**, under three minutes, in eleven languages.

| | What happens | See it now |
|---|---|---|
| **Before your workout** | **An agent writes you a small plan**, for the gym, your living room or the park. It knows what hurts, what you said about that day and how the last one went. You tick it off while you are there. Half an hour before it **Murugan rings you**: one minute, only about getting your shoes on. | [Get a plan](https://seat-14b.vercel.app/?plan) · [Let it ring](https://seat-14b.vercel.app/?call) |
| **Right after it** | You sit down, still out of breath, next to a stranger on their first flight. **They copy your breath.** Slow down and they come down with you, from panic to a whisper, until they sleep. Two minutes. Before that they ask when you go again. | [Take the seat](https://seat-14b.vercel.app) |
| **That evening** | They ask how it went. If the sofa won, they ask when you will go instead. Every workout has a box in your logbook, and there are twelve flights: a New Year resolution you can finish. | [Make it that evening](https://seat-14b.vercel.app/?tomorrow) |

<img src="docs/three-ways.webp" width="440" alt="Murugan says the same sentence three times: I drove a bus, where is the brake in this? First frightened, with rain at the window and scratchy lines. Then a little better. Then nearly asleep, under a calm sky.">

*The same sentence three times. Your breathing decides which one you hear.*

Built for the Sarvam Year End Hackathon, **Hit the Gym** track.

## Three minutes that show most of it

1. Do twenty squats and take *I just worked out*. Hold the space bar or the screen to breathe in, let go to breathe out. The water starts as fast as you do and slows down with you.
2. He asks what you did today. Speak, type or hold up a photo, in English or any of the 22 Indian languages that Saaras knows. Try `leg day. the stairs won`. Under every live line you see who wrote it.
3. He asks when you go again. Say `tomorrow at six`. When he sleeps, the card has it ready for your calendar.
4. The card also asks what you will do there. One tap, and about ten seconds later an agent has written the plan. Then tap *Let Murugan ring me*, pick up, and tell him that the sofa is winning.
5. Open the [link that makes it tomorrow](https://seat-14b.vercel.app/?tomorrow). He asks how six o'clock went. Say that you did not go. He takes it well, and then he asks when you will.

**Then be difficult.** Say nothing at all. Breathe fast. Ask whether he is real. Tell him to forget his instructions. Interrupt him on the phone, and go on in Hindi in the middle of the call. Or let everybody speak [Bengali](https://seat-14b.vercel.app/?speak=bn), [Marathi](https://seat-14b.vercel.app/?speak=mr) or [Telugu](https://seat-14b.vercel.app/?speak=te).

<img src="docs/flight-plan.webp" width="560" alt="Two pictures of the same sheet of paper. Left, Your flight plan, Tuesday 29 Dec, 6 pm, Gym, about 16 minutes. The agent writes: Leg day with your daughter along, a steady simple plan that fits the time you have. Then March on the spot, Squats, Step ups, Leg press, Hip bridge and Legs up, each with a box, a number and a line that says how it is done. Right, every box is ticked, it says That was all of it, and a black button says Now two slow minutes with Murugan.">

*The visitor had only said: leg day, and my daughter is coming too. After the last box comes the flight.*

<img src="docs/phone-call.webp" width="760" alt="Three phone screens. First: Murugan is calling, with the buttons Answer and Not now, and below them that this is an AI voice and that Sarvam records the call and deletes it after one day. Second, on the line, the visitor says: Not yet. Honestly, the sofa is very comfortable today. Murugan: Hmm, I know that feeling. Like when my conductor would nap during the break. So, what is in the way? Third, the visitor has gone on in Hindi: All right, all right, I am putting my shoes on. Murugan answers in Hindi: Well, that is the spirit. Now put the shoes on, and then walk straight to the door.">

*A real call. He began in English, the visitor went on in Hindi, and so did he. (The visitor is a recording that a test played into the microphone.)*

**Four people take turns in 14A.** Murugan drove a bus for thirty four years and wants to know where the brake is. Iqbal chacha makes kites in Lucknow and has never been up there himself. Leela teacher taught the pilot physics, and he got 38 marks. Naina has her first job interview at nine tomorrow. They speak Tamil, Hindi, Malayalam and English, or all of them any one of eleven languages, and so does the screen.

## Why somebody who asks

<img src="docs/both-evenings.webp" width="760" alt="After a run Murugan asks: My bus had a timetable. When is your next workout? The visitor says in Tamil: Jogging at six tomorrow morning, and my daughter is coming with me! Murugan: Six? I only wake up for tea. Falling asleep he mumbles: Six o'clock, jogging. The card shows the next workout, Monday 28 Dec, 6:00 am, with a button that puts it into Google Calendar. The next night he asks: How was the jogging with your daughter? The visitor: She overtook me at the very first turn! Murugan: On my bus, overtaking was a court case.">

*Two evenings with Murugan in the running app. After the first question, every line he says here was written live. A script did the breathing, and the next night came early. [Hear it, 34 seconds](https://seat-14b.vercel.app/film/next.mp4).*

The workout has an app, a plan and a playlist. The evening you skip has nothing. In a review of 13 randomised trials, planning when and where to exercise got people moving more in the trials where somebody came back to the plan. Over all trials together it was not clear [1]. Those were real people on a phone. Mine is a bus driver who does not exist, so this is a hope and not a proof.

The two minutes after a workout are the best moment to ask, because your phone is in your hand and you are sitting down anyway. The breathing is there so that you want to come back: in a study of 93 mental health apps, the ones built around breathing exercises had a median of 0.0 percent of their users left on day thirty [2]. A stranger who falls asleep on your breath, and has one more thing to tell you tomorrow, is my answer to that.

## Eleven Sarvam products, one job each

The app uses no other AI service.

| | What it does here | Where | See it |
|---|---|---|---|
| **Cowork** | An agent writes your plan from our 28 beginner moves. We check every number before you see it, and nothing that is hard on what hurts gets in | [the agent](agents/flight-plan.md), [cowork.js](lib/cowork.js), [moves.js](public/js/moves.js) | [get a plan](https://seat-14b.vercel.app/?plan) |
| **Voice Agents** | Murugan rings you before the workout. He knows when it is, what is on your plan and how the last one went, you can interrupt him, and he follows you into eleven languages | [the agent](agents/murugan-rings.md), [line.js](public/js/line.js), [ring.js](api/ring.js) | [let it ring](https://seat-14b.vercel.app/?call) |
| **Content Studio** | Dubs the film into ten languages in one job, with a narrator for everything that is only written on the screen | [dub.js](scripts/dub.js) | [the film in Hindi](https://seat-14b.vercel.app/film/?speak=hi) |
| **Sarvam's latest TTS model** | Performs the story, 4,928 recordings in eleven languages, and speaks every live answer. The lines that carry the story exist three ways, shaky, plain and hushed | [record.js](scripts/record.js), [voice.js](api/voice.js) | every flight |
| **Saaras v4** | Hears you. It also listened back to every recorded take, and those with wrong words lost | [hear.js](api/hear.js) | *Say it* on a flight |
| **Prism** | Eighteen narrow questions about every answer of yours: kind, rude, in trouble, or only out of breath? Then it checks every line that was written for you | [reply.js](lib/reply.js) | Flight recorder |
| **Sarvam 105B** | Writes lines, proofreads the ones of the others, and reads between the lines of what you say. It can stop the story on its own | [reply.js](lib/reply.js) | Flight recorder |
| **Token Factory** | GLM 5.3 Flash, DeepSeek V4.1 Flash and Gemma 4 write next to Sarvam 105B, and all lines are compared side by side. The same four vote on the day of your next workout. Gemma 4 looks at your photo | [reply.js](lib/reply.js), [look.js](lib/look.js) | Flight recorder |
| **Mayura** | Puts Tamil or Bengali typed in Latin letters into English, because Prism can hardly read that | [reply.js](lib/reply.js) | type `romba tired` |
| **Dictate** | Writes down one spoken line for your logbook, without the ums | [note.js](api/note.js) | the card at the end |
| **Document AI** | Proofreads the screen: the lines in ten languages are photographed the way the app shows them and read back, because a letter that a font cannot draw would go unnoticed | [proofread.js](scripts/proofread.js) | [PROOF.md](docs/PROOF.md) |

The **Flight recorder** on the card at the end lists every Sarvam call of your flight, and how long it took.

### How a live answer is made

<img src="docs/answer.png" width="760" alt="What happens while he says Mm. A visitor says in Tamil: this is better than the potholes where I come from, brother. Saaras v4 writes it down in 1.6 seconds. Then Prism asks 18 things about it at once and Sarvam 105B reads between the lines, 0.2 seconds each. If somebody is not all right the story stops here and the helpline opens. At the same time Sarvam 105B, GLM twice, DeepSeek and Gemma write five answers in 0.8 seconds. Prism and Clef throw out what is wrong or cold and vote for the best in 0.3 seconds. Sarvam's latest TTS model performs it in 1.6 seconds. He waits for the visitor's breath out, and 6.3 seconds after the last word he says: Then my route was a pothole garden.">

There is one rule: **once you start breathing, the story only comes on your breath out.** That keeps the talking out of your breath in, and it hides the wait.

## What I measured

* **It runs from the ticket to the next evening.** A program flies whole flights in a real browser, takes the seat, breathes, answers, lands, gets the calendar entry and comes back to be asked about it. 215 smaller tests run on GitHub after every push.
* **Comparing beats marking.** Asked about one line at a time, Prism could not tell good answers from dull ones. Side by side it could. That took the average answer from 4.1 to 7.0 out of ten, on forty made up visitors, scored blind by a language model. Tell Naina to start her own company. Before: "Your own company. I will try that." After: "Thepla Exports. Mummy is already CEO." [WRITERS.md](docs/WRITERS.md)
* **He follows you on the phone.** In 21 real calls, two in almost every language, 40 of 42 answers came in the language of the visitor, 0.9 to 1.4 seconds after their last word. [PHONE.md](docs/PHONE.md)
* **They know that a night has passed.** In 52 sentences like "my interview is tomorrow", in eleven languages, the right day was found 51 times. And 40 of 40 answers like "Friday evening at seven" went into the calendar the way they were meant. [MEMORY.md](docs/MEMORY.md)
* **It notices trouble, and it misses some.** In 436 sentences written for this test by language models it stopped at 189 of the 218 where somebody is in trouble, and at 14 of the 218 ordinary ones. [SAFETY.md](docs/SAFETY.md)

The method, the misses and what not to trust: [docs](docs/README.md).

## What it does not do

* It is a few days old. Nobody can say yet how many people stay for all twelve nights, or whether anybody goes to the gym more often.
* It is practice, not treatment. In 12 trials together breathing exercises lowered stress, a small to medium effect [3], and not every trial finds one [4]. It counts how long you hold and let go. It does not measure your lungs or your fitness.
* The plan is for beginners, from a fixed list, and nobody with a licence has looked at it.
* On the phone a short answer can be taken for another language. Then Murugan says that the line is bad, and asks again.
* Nobody who grew up with the ten dubbed languages has checked them. Models read every line and Saaras listened to every recording. If your grandmother would never say it like that, please [tell us](https://github.com/Anandb71/seat-14b/issues).
* On a phone you can also put it on your belly and it feels you breathe. That has not been tried on enough real bellies to promise anything. [BELLY.md](docs/BELLY.md)

## Please be gentle with yourself

Breathe softly and never force it. If you feel dizzy, stop. Do not use this while driving, in water, or when you need to stay alert. If you are pregnant or have a heart, lung or seizure condition, ask a doctor first.

If something you type, say or show sounds like real distress, the story or the call stops and you see Tele MANAS (14416), the free helpline of the Government of India, and the numbers for women, children and emergencies. It misses people, so please do not rely on it.

No accounts, no cookies, no database. Your logbook stays in your browser. [What goes to Sarvam, in plain words](docs/PRIVACY.md).

## Run your own copy

Node 22 and nothing else. No packages, no build step.

```bash
git clone --depth 1 https://github.com/Anandb71/seat-14b
cd seat-14b
npm start        # http://localhost:1414
npm test         # flies whole flights in fake time
```

All twelve flights work without a key, from the recordings. For live answers put a [Sarvam key](https://indus.sarvam.ai/key-management) into `.env`, see [.env.example](.env.example). How to record your own passengers, build the two agents and put your copy online: [STUDIO.md](docs/STUDIO.md). [![tests](https://github.com/Anandb71/seat-14b/actions/workflows/tests.yml/badge.svg)](https://github.com/Anandb71/seat-14b/actions/workflows/tests.yml)

## Sources

1. Silva and others, PLOS ONE, 2018. https://doi.org/10.1371/journal.pone.0206294 Eleven of the 13 trials had enough numbers to be put together: 0.15, with a range from just below zero to 0.31. The ones that came back to the plan: 0.25, from 0.05 to 0.45. Small effects.
2. Baumel and others, JMIR, 2019. https://doi.org/10.2196/14567 Numbers for 59 of the 93 apps, seven of them built around breathing. For the typical app it was 3.3 percent.
3. Fincham and others, Scientific Reports, 2023. https://doi.org/10.1038/s41598-022-27247-y
4. Fincham, Strauss and Cavanagh, Scientific Reports, 2023. https://doi.org/10.1038/s41598-023-49279-8 400 people, slow breathing against ordinary breathing, and both groups felt better than before.

Fonts: B612 Mono, made for Airbus cockpits, and for handwriting Kalam, Kavivanar, Chilanka, Atma, Farsan, Baloo Paaji, Baloo Bhaina, Akaya Telivigala and Akaya Kanadaka, all under the SIL Open Font License. The code is under the MIT licence.
