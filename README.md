# Seat 14B

**The passenger next to you has never flown before. Breathe slowly and they will copy you.**

![Four moments of one flight. Iqbal chacha is not scared, he is inspecting the chair. A little later he is telling you about his kites. Then he mumbles your own words back to you. Then he is asleep.](docs/settling.jpg)

Seat 14B is a breathing exercise that takes about two minutes. You sit next to someone who is frightened and too proud to say so. Hold the space bar to breathe in, let go to breathe out. They copy you. As you slow down their voice comes down with you, from panic to shaky talk to a sigh to a whisper, and then they fall asleep in the next seat.

On the way they tell you why they are flying.

* **Murugan** drove a bus for thirty four years and wants to know where the brake is. (Tamil)
* **Iqbal chacha** makes kites in Lucknow and has never been up there himself. (Hindi)
* **Leela teacher** taught physics. The pilot is her old student. He got 38 marks. (Malayalam)
* **Naina** has her first job interview at nine tomorrow. (English)

[Watch one whole flight](docs/flight.mp4), two minutes, sound on. The picture above is from it.

Built for the Sarvam Year End Hackathon, Hit the Gym track.

## Why I made this

Slow breathing is easy to do and hard to keep doing. In 2019 a study looked at 93 popular mental health apps on Android. The typical one had 3.3 percent of its users left after thirty days. Seven of them were built around breathing exercises, and the typical one of those had **0.0 percent**. [1] The authors add that some people may simply have learned the skill and moved on.

Most breathing apps give you a shape to follow. I wanted to try giving people a person who needs them to slow down, and a story that moves with their breathing. Every passenger has three flights: the way out, the way home, and the night somebody else on the plane is scared and they want to help. They remember what you told them last time.

Whether that really keeps people coming back is something I have not tested yet. It is the bet.

## Run it in a minute

You need Node 22. There is nothing to install.

```bash
git clone https://github.com/Anandb71/seat-14b
cd seat-14b
npm start
```

Open http://localhost:1414 and take your seat. The flights work without a key, because the story lines are recorded. To let passengers answer what you type or say, add a Sarvam key:

```bash
cp .env.example .env     # put your SARVAM_API_KEY inside
npm start
```

In a hurry? The small numbers at the top of the ticket open any of the three flights. In the third one the passenger is the calm one.

`npm test` flies whole flights in fake time, without a browser. To try it on a phone in the same Wi Fi, start it with `HOST=0.0.0.0 npm start`. Browsers only allow the microphone on https, so there you can type but not talk.

## The one rule

**Once you start breathing, the story only comes on your breath out.**

Hold, and the hand next to yours closes with you. Let go, and the next line comes. Every recorded line is nine words or fewer so that it fits inside one slow breath. That single rule makes the copying obvious without explaining it, keeps the talking from running over your breathing, and hides the wait for live answers behind your next breath in.

There is no circle and no score on the screen while you fly. What tells you how you are doing is the voice, the face, and the drawing itself. Everything is drawn in code by a small pen engine ([ink.js](public/js/ink.js)), and the amount of scratching and trembling in the lines is the amount of fear in the seat. Calm down and the paper gets clean.

If you breathe fast, nobody fails you. They ask you to slow down, then lift a hand and show you how. If it still does not work tonight they close their eyes anyway and say that they are only resting.

## Where Sarvam comes in

The voice is the interface, so most of this project is Sarvam.

| What happens | Sarvam product | Where |
|---|---|---|
| The heart of each story, four or five lines a flight, is performed three ways: shaky, plain and hushed. Your breathing picks which one you hear | Sarvam's latest TTS model, recorded ahead of time | [record.js](scripts/record.js), [cast/](public/js/cast) |
| Every take is listened to again. The closest match to the script wins, and anything doubtful is flagged to be checked by ear | Saaras v4 | [record.js](scripts/record.js) |
| You answer out loud, in English or any of 22 Indian languages | Saaras v4 | [hear.js](api/hear.js) |
| Was that kind, rude, alarming, or is the person themselves in trouble? | Sarvam Prism, five questions in one call | [reply.js](lib/reply.js) |
| They reply to what you really said, and mumble it back while falling asleep | Sarvam 105B Conversations | [reply.js](lib/reply.js) |
| Is that new line fit to say? Nothing harmful, cruel, or for sale | Sarvam Prism again, six questions | [reply.js](lib/reply.js) |
| The new line is performed in time for your next breath out | Sarvam text to speech, streamed | [voice.js](api/voice.js) |
| After landing you can say one line for your logbook, and get it back without the ums | Dictate | [note.js](api/note.js) |

After a flight, open the **Flight recorder** on the landing card. It lists the live calls, what came back, how long they took, and which recording your breathing picked for each line. Just above it you can play one line all three ways.

```mermaid
flowchart LR
  you([You hold and let go]) --> breath[breath.js<br>pace]
  breath --> director[director.js<br>fear, story, timing]
  director -->|shaky, plain or hushed| bank[(Recorded lines)]
  director --> scene[ink.js, scene.js<br>face, hands, storm]
  bank --> ears([You hear them settle])
  you -->|say an answer| saaras[Saaras v4]
  you -->|type an answer| words[your words]
  saaras --> words
  words --> prism[Sarvam Prism<br>how did that land?]
  words --> writer[Sarvam 105B<br>their reply]
  prism --> director
  writer --> check[Sarvam Prism<br>fit to say?]
  check --> tts[Sarvam TTS]
  tts -->|on your next breath out| ears
```

## What I measured

Run these again with `node scripts/measure.js ladder`, `manners` or `latency`. The first needs no key.

* **Does the voice really come down?** Each of these lines exists in all three moods, in the same voice. From shaky to plain to hushed the loudness fell in 106 of 112 steps, and in the hushed takes most of the voicing is gone, which is what a whisper is. Part of the drop is by request. [docs/VOICE.md](docs/VOICE.md)
* **How long does a live answer take?** A new line was judged, written, checked and performed in a median of 1.6 seconds on our server, over 16 answers in four languages. The passenger says "hmm" at once, and your own breath hides the rest. [docs/LATENCY.md](docs/LATENCY.md)
* **Does Prism read the room?** It matched the expected mood on 38 of 40 replies. Both misses were Malayalam insults that it found too polite. The cut offs were set while looking at the first 30, so treat it as a smoke test. [docs/MANNERS.md](docs/MANNERS.md)

## What it does not do

* It does not measure your breath. It counts how long you hold and let go, and says so on the landing card.
* It is practice, not treatment. The evidence for slow breathing is mixed. A review of 12 trials found a small to medium effect on stress compared with doing no breathwork [2]. A blinded trial with 400 people, the largest of its kind according to its authors, found that breathing 5.5 times a minute did no better than a placebo pace of 12 [3]. Both groups felt better than when they started.
* Two minutes is a taster. A review of 58 trials linked sessions under five minutes with weaker results [4], so there is a five minute flight too, where you go on breathing next to someone who talks in their sleep.
* The passengers are fictional and the voices are AI generated. I speak Tamil, Malayalam, Hindi and English, which is why those are the four languages here.
* Calming a character by breathing is not a new idea. Sesame Street has a lovely app where children calm a monster this way, and there are breathing games on itch.io with the same hold and let go control. What I have not found elsewhere is a grown stranger whose voice you hear settling, and who answers what you say.

## Please be gentle with yourself

Breathe softly and never force it. If you feel dizzy, stop and breathe the way you normally do. Do not use this while driving, in water, or when you need to stay alert. If you are pregnant or have a heart, lung or seizure condition, ask a doctor before starting any breathing practice.

The app looks for signs of real distress in what you type or say. When it notices any, the story stops and it shows Tele MANAS (14416), the free helpline of the Government of India. It can miss things, so please do not rely on it.

## Privacy

There are no accounts and there is no database. Your logbook stays in your browser, and you can tear it up there. If you answer a passenger, your words or your voice clip go to Sarvam to be understood, and your last answer is sent again on the next flight so that the passenger can remember it. How long Sarvam keeps it depends on the data policy of the account behind the key.

## Recording your own cast

Passengers live in [public/js/cast](public/js/cast), one file each. Change a line, then:

```bash
node scripts/record.js murugan
```

The studio records two to four takes of each new or changed line, has Saaras listen back, measures loudness, pitch and speed, keeps the take that fits the mood and trims it. Lines you did not touch keep their recordings. It needs ffmpeg and a key. The committed default is the public Bulbul v4 Flash voice, which speaks the lines but does not act them. If your account has Sarvam's latest TTS model, [.env.example](.env.example) shows where its name and acting directions go.

## Putting it online

It is a folder of static files and four small functions, ready for Vercel. Set `SARVAM_API_KEY` as an environment variable there. The key never reaches the browser. The functions only answer their own page, limit how often each visitor can call them and how much a day can cost, and the voice function only speaks lines that our own server wrote and signed a moment ago.

## Sources

1. Baumel, Muench, Edan and Kane, Objective User Engagement With Mental Health Apps, Journal of Medical Internet Research, 2019. https://doi.org/10.2196/14567
2. Fincham, Strauss, Montero Marin and Cavanagh, Effect of breathwork on stress and mental health, Scientific Reports, 2023. https://doi.org/10.1038/s41598-022-27247-y
3. Fincham, Strauss and Cavanagh, Effect of coherent breathing on mental health and wellbeing, Scientific Reports, 2023. https://doi.org/10.1038/s41598-023-49279-8
4. Bentley and others, Breathing Practices for Stress and Anxiety Reduction, Brain Sciences, 2023. https://doi.org/10.3390/brainsci13121612

Fonts: B612 Mono, made for Airbus cockpits, and Kalam, Kavivanar and Chilanka for handwriting. All under the SIL Open Font License.

MIT licence.
