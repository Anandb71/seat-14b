# Seat 14B

**The passenger next to you has never flown before. Breathe slowly and they will copy you.**

![Murugan is not scared. He is checking the armrest.](docs/flight.png)

Seat 14B is a breathing exercise that takes about a hundred seconds. You sit next to someone who is frightened and too proud to say so. Hold the space bar to breathe in, let go to breathe out. They copy you. As you slow down their voice comes down with you, from panic to shaky talk to a sigh to a whisper, and then they fall asleep in the next seat.

On the way they tell you why they are flying.

* **Murugan** drove a bus for thirty four years and wants to know where the brake is. (Tamil)
* **Iqbal chacha** makes kites in Lucknow and has never been up there himself. (Hindi)
* **Leela teacher** taught physics. The pilot is her old student. He got 38 marks. (Malayalam)
* **Naina** has her first job interview at nine tomorrow. (English)

Built for the Sarvam Year End Hackathon, Hit the Gym track.

**Try it:** live link goes here after the first deploy
**Watch it:** demo video goes here

## Why I made this

Slow breathing is easy to do and hard to keep doing. In 2019 a study looked at 93 popular mental health apps on Android. Seven of them were built around breathing exercises, and the typical one had **0.0 percent** of its users left after thirty days. [1]

Most breathing apps give you a shape to follow. I wanted to try giving people a person who needs them to slow down, and a story that only moves when they do. Every passenger has three flights: the way out, the way home, and the night somebody else on the plane is scared and they want to help. They remember what you told them last time.

Whether that really keeps people coming back is something I have not tested yet. It is the bet.

## Run it in a minute

You need Node 20 or newer. There is nothing to install.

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

`npm test` flies whole flights in fake time, without a browser.

## The one rule

**They only speak on your breath out.**

Hold, and the hand next to yours closes with you. Let go, and the next line comes. Every line is nine words or fewer so it fits inside one slow breath. That single rule makes the copying obvious without explaining it, keeps the talking from running over your breathing, and hides the wait for live answers behind your next breath in.

There is no circle and no score on the screen while you fly. What tells you how you are doing is the voice, the face, and the drawing itself. Everything is drawn in code by a small pen engine ([ink.js](public/js/ink.js)), and the amount of scratching and trembling in the lines is the amount of fear in the seat. Calm down and the paper gets clean.

## Where Sarvam comes in

The voice is the interface, so most of this project is Sarvam.

| What happens | Sarvam product | Where |
|---|---|---|
| Every story line is performed three ways: shaky, plain and hushed. Your breathing picks which one you hear | Sarvam's latest TTS model, recorded ahead of time | [record.js](scripts/record.js), [cast/](public/js/cast) |
| Each recording is listened to again, and takes with wrong words are thrown out | Saaras v4 | [record.js](scripts/record.js) |
| You answer out loud in any language | Saaras v4 | [hear.js](api/hear.js) |
| Was that kind, rude, alarming, or is the person themselves in trouble? | Sarvam Prism, five questions in one call | [reply.js](lib/reply.js) |
| They reply to what you really said, and mumble your words back while falling asleep | Sarvam 105B Conversations | [reply.js](lib/reply.js) |
| That new line is spoken on your next breath out | Sarvam text to speech, streamed | [voice.js](api/voice.js) |

After a flight, open the **Flight recorder** on the landing card. It lists every live call, what came back and how long it took.

```mermaid
flowchart LR
  you([You hold and let go]) --> breath[breath.js<br>pace]
  breath --> director[director.js<br>fear, story, timing]
  director -->|shaky, plain or hushed| voice[(Recorded lines)]
  director --> scene[ink.js, scene.js<br>face, hands, storm]
  voice --> ears([You hear them settle])
  you -->|say or type an answer| saaras[Saaras v4]
  saaras --> prism[Sarvam Prism<br>was that soothing?]
  saaras --> writer[Sarvam 105B<br>their reply]
  prism --> director
  writer --> tts[Sarvam TTS]
  tts -->|on your next breath out| ears
```

## What I measured

Everything here can be run again with `node scripts/measure.js`.

* **Does the voice really come down?** [docs/VOICE.md](docs/VOICE.md) compares the same sentences in all three moods: loudness, pitch, speed, and how much of it is truly whispered.
* **How long does a live answer take?** The passenger's new line was ready to play a median of 1.1 seconds after sending it, over 16 answers in four languages. [docs/LATENCY.md](docs/LATENCY.md)
* **Does Prism read the room?** It matched my label on 37 of 40 replies. All three misses were insults, two in Malayalam and one in Tamil, that it found too polite. [docs/MANNERS.md](docs/MANNERS.md)

## What it does not do

* It does not measure your breath. It counts how long you hold and let go, and says so next to every number.
* It is practice, not treatment. The evidence for slow breathing is mixed. A review of 12 trials found a small to medium effect on stress compared with doing no breathwork [2]. A blinded trial with 400 people, the largest of its kind according to its authors, found that breathing 5.5 times a minute did no better than a placebo pace of 12 [3]. Both groups felt better than when they started.
* A hundred seconds is a taster. A review of 58 trials linked sessions under five minutes with weaker results [4], so there is a five minute flight too.
* The passengers are fictional and the voices are AI generated. I speak Tamil, Malayalam, Hindi and English, which is why those are the four languages here.
* Calming a character by breathing is not a new idea. Sesame Street has a lovely app where children calm a monster this way, and there are breathing games on itch.io with the same hold and let go control. What I have not found elsewhere is a grown stranger whose voice you hear settling, and who answers what you say.

## Please be gentle with yourself

Breathe softly and never force it. If you feel dizzy, stop and breathe normally. Do not use this while driving, in water, or when you need to stay alert. If you are pregnant or have a heart, lung or seizure condition, ask a doctor before starting breathing practice. If someone types or says that they are in real distress, the story stops and the app shows Tele MANAS (14416), the free helpline of the Government of India.

## Privacy

Your flight log stays in your browser. If you answer a passenger, your words or your voice clip go to Sarvam to be understood. This app does not store them. On a later flight your browser sends your last answer again so the passenger can remember it.

## Recording your own cast

Passengers live in [public/js/cast](public/js/cast), one file each. Change a line, then:

```bash
node scripts/record.js murugan
```

The studio records two to four takes of each new line, has Saaras listen back, measures loudness, pitch and speed, keeps the take that fits the mood and trims it. It needs ffmpeg. The committed default is the public Bulbul v4 Flash voice. If your account has Sarvam's latest TTS model, set `TTS_MODEL` and `TTS_TAGS=1` in `.env` so the acting directions are used.

## Putting it online

It is a folder of static files and four small functions, ready for Vercel. Set `SARVAM_API_KEY` (and the two voice settings if you have them) as environment variables. The key never reaches the browser. The functions only answer their own page, limit how often each visitor can call them, and the voice function only speaks lines that our own server wrote and signed.

## Sources

1. Baumel, Muench, Edan and Kane, Objective User Engagement With Mental Health Apps, Journal of Medical Internet Research, 2019. https://doi.org/10.2196/14567
2. Fincham, Strauss, Montero Marin and Cavanagh, Effect of breathwork on stress and mental health, Scientific Reports, 2023. https://doi.org/10.1038/s41598-022-27247-y
3. Fincham, Strauss and Cavanagh, Effect of coherent breathing on mental health and wellbeing, Scientific Reports, 2023. https://doi.org/10.1038/s41598-023-49279-8
4. Bentley and others, Breathing Practices for Stress and Anxiety Reduction, Brain Sciences, 2023. https://doi.org/10.3390/brainsci13121612

Fonts: B612 Mono, made for Airbus cockpits, and Kalam, Kavivanar and Chilanka for handwriting. All under the SIL Open Font License.

MIT licence.
