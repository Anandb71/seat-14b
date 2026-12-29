# Seat 14B

**You calm him down. He gets you to the gym.**

A free web app for people who mean to go to the gym and then do not. It writes you a small workout, calls you before it, slows your breath down after it, and asks that evening how it went.

[<img src="docs/first-page.webp" width="760" alt="The first page. On the left Murugan in seat 14A, with wide eyes, drops of sweat and rain at the window. On the right a paper ticket: You calm him down. He gets you to the gym. Breathe slowly and he will copy you. Can you get him to sleep before you land? Next to that a very small Murugan pulls down the bar of a lat pulldown. Below it four numbered steps. 1, Take seat 14B, 2 minutes. 2, Plan my next workout. 3, Let Murugan ring me before it. 4, That evening he asks how it went, see it now.">](https://seat-14b.vercel.app)

A workout has an app, a plan and a playlist. The evening you skip has nobody who asks. Here somebody does: the stranger next to you on a night flight, who is scared of flying and copies your breath until you are both calm.

### [Take your seat: seat-14b.vercel.app](https://seat-14b.vercel.app)

No login, nothing to install, everything is switched on. Laptop or phone, sound on. **[Or watch the film first](https://seat-14b.vercel.app/film/)**, under three minutes, in eleven languages.

https://github.com/user-attachments/assets/a32db975-ac9c-42c6-994b-b8fbea786975

| | What happens | See it now |
|---|---|---|
| **Before your workout** | You say where, how long and what hurts, and **an agent writes you a small plan**. Whoever sits next to you shows every move on it, and you tick them off while you are there. The next time one tap brings the same plan back, with a little more of what you ticked, or the agent writes a new one. Planned on a laptop, it goes to your phone as a QR code. Half an hour before you go **Murugan rings, also when the page is closed**: one minute, only about getting your shoes on. It is your browser that rings, so nobody needs your number. Say `every Tuesday and Friday at six` once, or tap the days, and he rings on both. With the page closed that reaches two weeks ahead, and every time you open it, it is two weeks again. Whoever says that they do not go to any gym is offered ten easy minutes at home. | [Get a plan](https://seat-14b.vercel.app/?plan) · [Let it ring](https://seat-14b.vercel.app/?call) |
| **Right after it** | You sit down, still out of breath, next to somebody on their first flight. **They copy your breath.** Slow down and their voice comes down with you, from panic to a whisper, until they sleep. Two minutes. On the way they ask when you go again, and what you say is in the book at once. An excuse gets one friendly question back: "The sofa will not run away. Tomorrow or Thursday?" | [Take the seat](https://seat-14b.vercel.app) |
| **That evening** | They ask how it went. One tap on *Done* or *Skipped* is enough, and **they answer you aloud, with a line written for that moment**. To a leg day Murugan said: "My legs only knew the brake pedal." If the sofa won, they ask when you will go instead, and one tap on a day is enough. | [Make it that evening](https://seat-14b.vercel.app/?tomorrow) |

<img src="docs/safety-card.webp" width="760" alt="A card like the one in the seat pocket. In the unlikely event of a workout. The person in 14A will now show you all thirty six moves. Below it thirty six small drawings that move, from March on the spot, Squats and Leg press to Lat pulldown, Up the stairs and Slow walk home. Murugan, Iqbal chacha, Leela teacher and Naina take turns showing them.">

*All 36 moves that the agent can choose from. In the app each one moves next to its line on your plan, and a tap shows it again. They are drawn with the same pen as the four passengers ([figures.js](public/js/figures.js)).*

<img src="docs/three-ways.webp" width="440" alt="Murugan says the same sentence three times: I drove a bus, where is the brake in this? First frightened, with rain at the window and scratchy lines. Then a little better. Then nearly asleep, under a calm sky.">

*The same sentence three times. Your breathing decides which one you hear.*

Built for the Sarvam Year End Hackathon, **Hit the Gym** track.

## Ten minutes that show all of it

The first three steps are one flight and take about three minutes.

1. Do twenty squats and take *I just worked out*. Hold the space bar or the screen to breathe in, let go to breathe out. The water starts fast, finds your pace after the first breath and slows down with you.
2. He asks what you did today. Speak, type or hold up a photo, in English or any of the 22 Indian languages that Saaras knows. Try `leg day. the stairs won`.
3. He asks when you go again. Make an excuse, and he asks once more. Then say `every Tuesday and Friday at six in the evening`. When he sleeps, the card has both days, and the next of the four steps is the dark button.
4. That is *Plan my next workout*. Pick a place and a length, and an agent writes the plan, in about ten seconds. Murugan shows you every move on it. On a laptop there is *Take it to your phone*: point the camera at the code, and the same plan opens there. All of it is in the code, so nothing goes through our server.
5. Then *Let Murugan ring me before it*. Let it ring, and tell him that the sofa is winning, or ask what to do about a sore knee. No microphone? Type, and a voice says it for you. After that take *Try it* and close the page: in one minute he rings anyway.
6. Then *That evening he asks how it went*. Tap *Skipped*. He takes it well, says something about it, and the ticket asks when you go instead. Nothing of that evening is kept, and *Back to today* takes you back.
7. Open your plan again, tick everything and plan the one after it. *The same again, a little more* brings the same moves back at once. Or let the agent write a new plan, and see what it remembers.

**Then be difficult.** Say nothing at all. Ask whether he is real. Tell him that your knee hurts and look at the next plan. Lie down and put the phone on your belly, an [experiment](docs/BELLY.md): it feels you breathe. Interrupt him on the phone, and go on in Hindi in the middle of the call. Or let everybody speak [Bengali](https://seat-14b.vercel.app/?speak=bn), [Marathi](https://seat-14b.vercel.app/?speak=mr) or [Telugu](https://seat-14b.vercel.app/?speak=te).

<img src="docs/flight-plan.webp" width="560" alt="Two plans side by side, and next to every line a small Murugan shows the move. Left, Monday 28 Dec, leg day, gym, about 18 minutes, with every box ticked: March on the spot, Leg press, light, 3 × 12 with 40 kg, Squats with a dumbbell, light, 2 × 10 with 8 kg, Heel raises, 2 × 15. Right, Wednesday 30 Dec, about 17 minutes. The agent writes: A steady leg day at the gym, weights in the middle, an easy start and finish. Leg press, light, 3 × 13, last time 3 × 12 with 40 kg. Squats with a dumbbell, light, 2 × 11, last time 2 × 10 with 8 kg.">

*Monday and Wednesday, both written by the agent. The small step up is our rule and not the model's idea. After the last box comes the flight.*

<img src="docs/he-rings.webp" width="760" alt="A browser on a computer. A series is on, One more episode, and the next one begins in nine seconds. Seat 14B is not open in any tab. In the corner a message slides in, with Murugan's face and a receiver at his ear: Murugan is calling. Your workout is at 6:00 pm. Are the shoes on? Answer, or Not now. A click on Answer opens the app, and there the telephone is ringing.">

*The page is closed, and he rings anyway. Filmed on the live site, only the series is made up.* A queue waits for the right minute and then wakes your browser with an empty message. Who rings and why is written in your own browser, so nobody on the way learns about your workout ([bell.js](lib/bell.js), [sw.js](public/sw.js)).

<img src="docs/phone-call.webp" width="760" alt="Three phone screens. First: Murugan is calling, with the buttons Answer and Not now, and Answer and type for whoever has no microphone. Below them stands that this is an AI voice, that Sarvam records the call, and that we have set it to be deleted after one day but it can take longer. Second, on the line, the visitor says: Not yet. Honestly, the sofa is very comfortable today. Murugan: Hmm, I know that feeling. Like when my conductor would nap during the break. So, what is in the way? Third, the visitor has gone on in Hindi: All right, all right, I am putting my shoes on. Murugan answers in Hindi: Well, that is the spirit. Now put the shoes on, and then walk straight to the door.">

*A real call. He began in English, the visitor went on in Hindi, and so did he. (The visitor is a recording that a test played into the microphone.) [Hear another one, in Tamil, 37 seconds](https://seat-14b.vercel.app/film/call.mp4).*

**Four people take turns in 14A.** Murugan drove a bus for thirty four years and wants to know where the brake is. Iqbal chacha makes kites in Lucknow. Leela teacher taught the pilot physics, and he got 38 marks. Naina has her first job interview at nine tomorrow. They speak Tamil, Hindi, Malayalam and English, or all of them any one of eleven languages, and so does the screen.

## Why somebody who asks

**Could a chatbot not do that?** Somebody on the hackathon's Discord asked me this. For the plan, yes. But a chatbot waits until you write to it, and on the evening you skip you write to nobody. Murugan asks first. He rings before the workout, and that evening he wants to know how it went.

<img src="docs/both-evenings.webp" width="760" alt="After a run Murugan asks: My bus had a timetable. When is your next workout? The visitor says in Tamil: Jogging at six tomorrow morning, and my daughter is coming with me! Murugan: Six? I only wake up for tea. Falling asleep he mumbles: Six o'clock, jogging. The card shows the next workout, Monday 28 Dec, 6:00 am, with a button that puts it into Google Calendar. The next night he asks: How was the jogging with your daughter? The visitor: She overtook me at the very first turn! Murugan: On my bus, overtaking was a court case.">

*Two evenings with Murugan in the running app. After the first question, every line he says here was written live. A script did the breathing, and the next night came early. [Hear it, 34 seconds](https://seat-14b.vercel.app/film/next.mp4).*

In a review of 13 randomised trials, planning when and where to exercise made no clear difference over all of them together. Where somebody came back to the plan, by phone, by text message or in person, people moved a little more [1]. My bus driver does not exist, so this is a hope and not a proof.

The two minutes after a workout are the best moment to ask, because your phone is in your hand and you are sitting down anyway. The breathing is there so that you want to come back. In a study of 93 mental health apps, the ones built around breathing exercises had a median of 0.0 percent of their users left on day thirty [2]. A stranger who falls asleep on your breath, and has one more thing to tell you tomorrow, is my answer to that.

## Eleven Sarvam products, one job each

The app uses no other AI service.

| | What it does here | Where | See it |
|---|---|---|---|
| **Cowork** | An agent writes your plan from our 36 beginner moves, in a gym always with light weights among them, and it knows which of them you ticked the last time. Our code checks every number before you see it | [the agent](agents/flight-plan.md), [cowork.js](lib/cowork.js), [moves.js](public/js/moves.js) | [get a plan](https://seat-14b.vercel.app/?plan) |
| **Voice Agents** | Murugan on the phone. He knows when your workout is, what is on the plan and how the last one went. You can interrupt him, and he follows you into eleven languages. Without a microphone you type, a public Bulbul voice says it on the line, and for him you are a caller like any other | [the agent](agents/murugan-rings.md), [line.js](public/js/line.js), [ring.js](api/ring.js) | [let it ring](https://seat-14b.vercel.app/?call) |
| **Sarvam's latest TTS model** | Performs the story, 4,928 recordings in eleven languages, and speaks every live answer. The lines that carry the story exist three ways, shaky, plain and hushed | [record.js](scripts/record.js), [voice.js](api/voice.js) | every flight |
| **Saaras v4** | Hears you. It also listened back to every recorded take, and those with wrong words lost | [hear.js](api/hear.js) | *Say it* on a flight |
| **Prism** | Eighteen narrow questions about every answer of yours: kind, rude, in trouble, or only out of breath? Seven more before a plan: what hurts? And it checks every line that was written for you | [reply.js](lib/reply.js), [aches.js](lib/aches.js) | Flight recorder |
| **Sarvam 105B** | Reads between the lines of what you say, and can stop the story on its own. It also writes lines, and proofreads the ones of the others | [reply.js](lib/reply.js) | Flight recorder |
| **Token Factory** | GLM 5.3 Flash, DeepSeek V4.1 Flash and Gemma 4 write next to Sarvam 105B, and all lines are compared side by side. The same four vote on the day of your next workout, and on the days on which you always go. Gemma 4 looks at your photo | [reply.js](lib/reply.js), [look.js](lib/look.js) | Flight recorder |
| **Mayura** | Puts Tamil or Bengali typed in Latin letters into English, because Prism can hardly read that | [reply.js](lib/reply.js) | type `romba tired` |
| **Dictate** | Writes down one spoken line for your logbook, without the ums | [note.js](api/note.js) | the card at the end |
| **Content Studio** | Dubbed the film into ten languages in one job, with a narrator for everything that is only written on the screen | [dub.js](scripts/dub.js) | [the film in Hindi](https://seat-14b.vercel.app/film/?speak=hi) |
| **Document AI** | Proofread the screen before it went online: the lines in ten languages, photographed the way the app shows them and read back, because a letter that a font cannot draw would go unnoticed | [proofread.js](scripts/proofread.js) | [PROOF.md](docs/PROOF.md) |

The last two did their work while this was built. The other nine run while you use it, and the **Flight recorder** on the card at the end shows what ran on your flight and how long it took.

### How a live answer is made

<img src="docs/answer.png" width="760" alt="What happens while he says Mm. A visitor says in Tamil: this is better than the potholes where I come from, brother. Saaras v4 writes it down in 1.6 seconds. Then Prism asks 18 things about it at once and Sarvam 105B reads between the lines, 0.2 seconds each. If somebody is not all right the story stops here and the helpline opens. At the same time Sarvam 105B, GLM, DeepSeek twice and Gemma write five answers in 0.8 seconds. Prism and Clef throw out what is wrong or cold and vote for the best in 0.3 seconds. Sarvam's latest TTS model performs it in 1.6 seconds. He waits for the visitor's breath out, and 6.3 seconds after the last word he says: Then my route was a pothole garden.">

There is one rule: **once you start breathing, the story only comes on your breath out.** That keeps the talking out of your breath in, and it hides the wait.

## What I measured

Each page has the method, the misses and what not to trust. [All of them](docs/README.md)

* **It notices trouble, and it misses some.** In 436 sentences written for this test by language models it stopped at 191 of the 218 where somebody is in trouble, and at 7 of the 218 ordinary ones. [SAFETY.md](docs/SAFETY.md)
* **A plan knows what hurts.** In 211 sentences that were new to it, it found the knee, the back or whatever it was 92 of 96 times. After chest pain, dizziness or fainting there is no plan but a doctor, and it noticed that 31 of 32 times. [HURTS.md](docs/HURTS.md)
* **An excuse does not get you off, a broken arm does.** A language model wrote 124 answers to "when is your next workout?" for this, in eleven languages: 38 of 39 excuses were asked once more, and 36 of 38 people who were ill, hurt, pregnant or in grief were left in peace. "Every Tuesday and Friday at six" was right 36 of 36 times, day and hour. [EXCUSES.md](docs/EXCUSES.md)
* **He follows you on the phone.** A script with synthetic voices rang him 32 times in eleven languages: 62 of 64 answers came in the language of the visitor, half of them within 1.3 seconds. To a knee that hurts a little he offered an easier plan or a rest day, 11 of 11 times. [PHONE.md](docs/PHONE.md)
* **Comparing beats marking.** Asked about one line at a time, Prism could not tell good answers from dull ones. Side by side it could. With that, more writers and better instructions the average answer went from 4.1 to 7.0 out of ten, scored blind by a language model on forty made up visitors. Tell Naina to start her own company. Before: "Your own company. I will try that." After: "Thepla Exports. Mummy is already CEO." [WRITERS.md](docs/WRITERS.md)
* **They know that a night has passed.** In 52 sentences like "my interview is tomorrow", in eleven languages, the right day was found 51 times. [MEMORY.md](docs/MEMORY.md)

More than 200 tests run on GitHub after every push. They fly whole flights in fake time.

## What it does not do

* It is a few days old. Nobody can say yet how many people stay for all twelve nights, or whether anybody goes to the gym more often.
* It is practice, not treatment. In 12 trials together breathing exercises lowered stress, a small to medium effect [3], and not every trial finds one [4]. It counts how long you hold and let go. It does not measure your lungs or your fitness.
* The plan is for beginners, from a fixed list, and nobody with a licence has looked at it.
* Ringing while the page is closed was tried in Chrome on a computer and not on a real phone. An iPhone wants the app on its home screen for that. The link in your calendar works everywhere.
* Nobody who grew up with the ten dubbed languages has checked them. Models read every line and Saaras listened to every recording. If your grandmother would never say it like that, please [tell me](https://github.com/Anandb71/seat-14b/issues).

## Please be gentle with yourself

Breathe softly and never force it. If you feel dizzy, stop. If your chest hurts, stop and get help. Do not use this while driving, in water, or when you need to stay alert. If you are pregnant or have a heart, lung or seizure condition, ask a doctor first.

If something you type, say or show sounds like real distress, the story or the call stops and you see Tele MANAS (14416), the free helpline of the Government of India, and the numbers for women, children and emergencies. It misses people, so please do not rely on it.

No accounts, no cookies, no database. Your logbook stays in your browser. [What goes to Sarvam, in plain words](docs/PRIVACY.md).

## Run your own copy

Node 22 and nothing else. No packages, no build step. The recordings come along, so the first download takes a moment.

```bash
git clone --depth 1 https://github.com/Anandb71/seat-14b
cd seat-14b
npm start        # http://localhost:1414
npm test         # flies whole flights in fake time
```

All twelve flights work without a key, from the recordings. For live answers put a [Sarvam key](https://indus.sarvam.ai/key-management) into `.env`, see [.env.example](.env.example). Without early access to the new voice, set nothing else, and the live lines are spoken by the public one. How to record your own passengers, build the two agents and put your copy online: [STUDIO.md](docs/STUDIO.md). [![tests](https://github.com/Anandb71/seat-14b/actions/workflows/tests.yml/badge.svg)](https://github.com/Anandb71/seat-14b/actions/workflows/tests.yml)

## Sources

1. Silva and others, PLOS ONE, 2018. https://doi.org/10.1371/journal.pone.0206294 Eleven of the 13 trials had enough numbers to be put together: 0.15, with a range from just below zero to 0.31. The ones that came back to the plan: 0.25, from 0.05 to 0.45. Small effects.
2. Baumel and others, JMIR, 2019. https://doi.org/10.2196/14567 Numbers for 59 of the 93 apps, seven of them built around breathing. For the typical app it was 3.3 percent.
3. Fincham and others, Scientific Reports, 2023. https://doi.org/10.1038/s41598-022-27247-y
4. Fincham, Strauss and Cavanagh, Scientific Reports, 2023. https://doi.org/10.1038/s41598-023-49279-8 400 people, slow breathing against ordinary breathing, and both groups felt better than before.

The code is under the MIT licence, the [fonts](docs/STUDIO.md#fonts) under the SIL Open Font License.
