# Seat 14B

**The passenger next to you has never flown before. Breathe slowly and they will copy you.**

### [Take your seat: seat-14b.vercel.app](https://seat-14b.vercel.app)

**[Demo video: a hundred seconds, sound on](https://seat-14b.vercel.app/film/)**

About two minutes, sound on. No login, on a laptop or a phone. It works in airplane mode too.

Made with Sarvam AI. Saaras hears you in any of 22 Indian languages or English, Prism notices how you are, Sarvam 105B answers, and Sarvam's latest TTS model gives every passenger a voice that can be terrified and can whisper.

<img src="docs/three-ways.webp" width="440" alt="Murugan says the same sentence three times: I drove a bus, where is the brake in this? First frightened, with rain at the window and scratchy lines. Then a little better. Then nearly asleep, under a calm sky.">

The same sentence three times. Your breathing decides which one you hear.

Seat 14B is a breathing exercise that takes about two minutes. You sit next to someone who is frightened and too proud to say so. Hold the space bar to breathe in, let go to breathe out. They copy you. As you slow down their voice comes down with you, from panic to shaky talk to a sigh to a whisper, and then they fall asleep in the next seat.

**On a phone there is nothing to press.** Lie down, put it on your belly and close your eyes. The phone feels your belly rise and fall, and they copy your real breath.

On the way they tell you why they are flying.

* **Murugan** drove a bus for thirty four years and wants to know where the brake is. (Tamil)
* **Iqbal chacha** makes kites in Lucknow and has never been up there himself. (Hindi)
* **Leela teacher** taught physics. The pilot is her old student. He got 38 marks. (Malayalam)
* **Naina** has her first job interview at nine tomorrow. (English)

They ask you things. Answer in your own words, typed or spoken, and they answer that, mumble it half asleep, and still know it on the next flight.

**Four languages out, twelve in.** You can answer any of them in Tamil, Hindi, Malayalam or English, and also in Telugu, Kannada, Bengali, Marathi, Gujarati, Punjabi, Odia or Urdu, in its own script or in Latin letters. Tell Murugan in Bengali that your mother has cooked hilsa, and he says in Tamil that she should add a little tamarind. [More of these](docs/LANGUAGES.md)

![Four moments of one flight. Iqbal chacha is not scared, he is inspecting the chair. You tell him you have two samosas and one is his. Half asleep he mumbles about samosas. Then he sleeps.](docs/settling.jpg)

The same thing with sound is in [the demo video](https://seat-14b.vercel.app/film/). It was filmed in the running app. The breathing and the typed lines in it are scripted, and what he answers was written and spoken live. It is cut, but never sped up.

Built for the Sarvam Year End Hackathon, Hit the Gym track.

## Why I made this

It is for the two minutes before sleep, an exam or an interview, when you know that breathing slowly would help and you are not going to do it.

Slow breathing is easy to do and hard to keep doing. In 2019 a study looked at 93 popular mental health apps on Android. Among the 59 with numbers on it, the typical app was still opened by 3.3 percent of its users on day thirty. For the ones built around breathing exercises that was **0.0 percent**. [1] The authors add that some people may simply have learned the skill and moved on.

Most breathing apps I found give you a shape to follow. I wanted to try giving people a person who needs them to slow down, and a story that moves with their breathing. Every passenger has three flights: the way out, the way home, and the night somebody else on the plane is scared and they want to help. They remember what you told them last time.

Whether that really keeps people coming back is something I have not tested yet. It is the bet.

## In airplane mode

Of course it has to work there. After one visit the app opens without a network, with the voices of the flight you were on and the one after it. **Pack for airplane mode** on the ticket keeps everybody, about 11 MB. Up there you answer by borrowing a line, because nobody can write a new one without a network. On an iPhone, add it to your home screen first, so that Safari does not tidy it away.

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

In a hurry? The small numbers at the top of the ticket open any of the three flights. On the second one they remember what you said. On the third one they try to be the calm one, for somebody smaller.

`npm test` flies whole flights in fake time, without a browser. To try it on a phone in the same Wi Fi, start it with `HOST=0.0.0.0 npm start`. Browsers only allow the microphone on https, so there you can type but not talk.

## The one rule

**Once you start breathing, the story only comes on your breath out.**

Hold, and your hand on the armrest rises, and a moment later so does theirs. Let go, and the next line comes. Every line of theirs is nine words or fewer so that it fits inside one slow breath. That single rule ties the voice to your breathing, keeps most of the talking out of your breath in, and hides the wait for live answers.

There is no circle and no score on the screen while you fly. What tells you how you are doing is the voice, the face, and the drawing itself. Everything is drawn in code by a small pen engine ([ink.js](public/js/ink.js)), and the amount of scratching and trembling in the lines is the amount of fear in the seat. Calm down and the paper gets clean.

If you breathe fast, nobody fails you. They ask you to slow down, then lift a hand and show you how. If it still does not work tonight they close their eyes anyway and say that they are only resting. If you do nothing at all they manage a little alone, and never get as far as the whisper.

## Where Sarvam comes in

The voice is the interface, so most of this project is Sarvam.

| What happens | Sarvam product | Where |
|---|---|---|
| The heart of each story, four or five lines a flight, is performed three ways: shaky, plain and hushed. Your breathing picks which one you hear. When your eyes are closed, the cabin crew tells you what to do | Sarvam's latest TTS model, recorded ahead of time | [record.js](scripts/record.js), [cast/](public/js/cast) |
| Every take is listened to again. A take with the wrong words loses, the best acted of the rest is kept, and anything doubtful is flagged to be checked by ear | Saaras v4 | [record.js](scripts/record.js) |
| You answer out loud, in English or any of 22 Indian languages | Saaras v4 | [hear.js](api/hear.js) |
| Was that kind, rude, alarming, or is the person themselves in trouble? | Sarvam Prism, nine questions in one call | [reply.js](lib/reply.js) |
| You typed Bengali, Telugu or Tamil in Latin letters? Prism can hardly read that, so your words are put into English first and it judges both | Mayura | [reply.js](lib/reply.js) |
| They reply to what you really said, mumble it back while falling asleep, and bring it up again on the next flight | Sarvam 105B Conversations, three tries at the same moment. Each one first notes down what it understood | [reply.js](lib/reply.js) |
| Which of the three makes sense, really listened, and got your nine o'clock right? Is it fit to say? Nothing harmful, cruel, or for sale, and nobody mumbles your own worry back at you | Sarvam Prism again, nine or ten questions about each line in one call | [reply.js](lib/reply.js) |
| The new line is performed in time for your next breath out | Sarvam text to speech, streamed | [voice.js](api/voice.js) |
| After landing you can say one line for your logbook, and get it back without the ums | Dictate | [note.js](api/note.js) |

After a flight the landing card says what was live and how fast. You can play one line all three ways, and the **Flight recorder** at the bottom lists every call and which recording your breathing picked for each line. They ask you twice. The first time you can borrow a line, and that answer is recorded. The second time ("Who is waiting for you there?") every answer is written and spoken for you alone, even if you only tap "Nobody".

```mermaid
flowchart LR
  you([You hold and let go]) --> breath[breath.js<br>pace]
  belly([Your belly tips the phone]) --> feel[belly.js<br>in or out?] --> breath
  breath --> director[director.js<br>fear, story, timing]
  director -->|shaky, plain or hushed| bank[(Recorded lines)]
  director --> scene[ink.js, scene.js<br>face, hands, storm]
  bank --> ears([You hear them settle])
  you -->|say an answer| saaras[Saaras v4]
  you -->|type an answer| words[your words]
  saaras --> words
  words --> prism[Sarvam Prism<br>how did that land?]
  words -->|typed in Latin letters| mayura[Mayura<br>into English] --> prism
  words --> writer[Sarvam 105B<br>three replies]
  prism --> director
  writer --> check[Sarvam Prism<br>the best one, if it is fit to say]
  check --> tts[Sarvam TTS]
  tts -->|on your next breath out| ears
```

## What I measured

Run these again with `node scripts/measure.js ladder`, `manners`, `languages` or `latency`. The first needs no key.

* **Does the voice really come down?** The same 56 lines in the same voices, three ways. The hushed ones are real whispers: in each of the 56, a clear pitch is gone from more than 60 percent of the clip. Before we level the files, loudness also fell in 106 of 112 steps from shaky to plain to hushed. Part of the drop is by request. [docs/VOICE.md](docs/VOICE.md)
* **How long does a live answer take?** On the live site, a reply was judged, written three times, read and picked in a median of 339 ms (16 answers in four languages, on our server in Mumbai). A new line was ready to play after a median of 1.8 seconds, asked from the other side of the world. If you type an Indian language in Latin letters it takes about a second more, because Mayura goes first. The passenger says "hmm" at once, and your own breath hides the rest. [docs/LATENCY.md](docs/LATENCY.md)
* **Can a phone on a belly feel a breath?** On 13 public recordings of sleeping and resting people it noticed 930 of 947 turns between in and out, half a second after they happened. Nobody has tried it on a real belly yet, that comes next. [docs/BELLY.md](docs/BELLY.md)
* **Does Prism read the room?** It matched the expected mood on 38 of 40 replies. The two misses were Malayalam insults that it found too polite. The cut offs were set while looking at the first 30, so treat it as a smoke test. [docs/MANNERS.md](docs/MANNERS.md)
* **Can you answer in a language that no passenger speaks?** 23 answers in eight more languages, typed in both scripts and spoken by a synthetic voice. 22 got a live reply. All of them are in [docs/LANGUAGES.md](docs/LANGUAGES.md), the odd ones too.
* **Does it notice people in real trouble?** 165 sentences in English and eleven Indian languages, from "nobody would miss me" to being beaten at home, all stop the story. 117 from people who are only scared, sad or joking all let it go on. Those were the sentences it was tuned with, so the ones it had never seen say more: it noticed 16 of 18 in the four languages of the passengers, and 22 of 24 in eight others. For those eight it was 14 before Mayura put words typed in Latin letters into English for Prism. [docs/MANNERS.md](docs/MANNERS.md)

## What it does not do

* With the space bar it does not measure your breath. It counts how long you hold and let go, and says so on the landing card. With the phone on your belly it reads the tilt of the phone. That is a real breath, but a simple measurement and not a medical one.
* It is practice, not treatment. The evidence for slow breathing is mixed. A review of 12 trials found a small to medium effect on stress compared with doing no breathwork [2]. A blinded trial with 400 people, the largest of its kind according to its authors, found that breathing 5.5 times a minute did no better than a placebo pace of 12 [3]. Both groups felt better than when they started.
* Two minutes is a taster. A review of 58 trials linked sessions under five minutes with weaker results [4], so there is a five minute flight too, where you go on breathing next to someone who talks in their sleep.
* The passengers are fictional and the voices are AI generated. I speak Tamil, Malayalam, Hindi and English, which is why those are the four languages here.
* Calming a character by breathing is not a new idea. Sesame Street has a lovely app where children calm a monster this way. At Ease on itch.io lets you guide somebody through a panic attack, and other games there use the same hold and let go control. Feeling a breath with a phone on the belly is not new either, BellyBio did it on iPhones years ago. In a short search I have not found one with a grown stranger whose voice you hear settling, and who answers what you say.

## Please be gentle with yourself

Breathe softly and never force it. If you feel dizzy, stop and breathe the way you normally do. Do not use this while driving, in water, or when you need to stay alert. If you are pregnant or have a heart, lung or seizure condition, ask a doctor before starting any breathing practice.

The app looks for signs of real distress in what you type or say, first with a list of words in your browser and then with Prism, in English and eleven Indian languages. When it notices any, the story stops and it shows Tele MANAS (14416), the free helpline of the Government of India, and the numbers for women, children and emergencies. If the words are worrying and nobody can judge them, it stops as well. It can miss things, so please do not rely on it.

## Privacy

There are no accounts and there is no database. Your logbook stays in your browser, and you can tear it up there. The tilt of your phone never leaves the page. If you answer a passenger, your words or your voice clip go to Sarvam to be understood, and your last answer is sent again on the next flight so that the passenger can remember it. If you lie down and have allowed the microphone before, it listens for a few seconds after a question, and you hear a soft note first. If you speak a line for your logbook, that clip goes to Sarvam to be written down. If you type it, it stays with you. How long Sarvam keeps it depends on the data policy of the account behind the key. The site counts how many flights take off, get past the third breath, get an answer and land, and how often somebody comes back on another night, by fetching a [tiny file](public/js/count.js). There are no cookies and no ids, and nothing about you or your words is in it.

## Recording your own cast

Passengers live in [public/js/cast](public/js/cast), one file each. Change a line, then:

```bash
node scripts/record.js murugan
```

The studio records two to four takes of each new or changed line, and more if a hushed line is not a whisper yet. Saaras listens back, loudness, pitch and speed are measured, and the take that fits the mood is trimmed and kept. Lines you did not touch keep their recordings. It needs ffmpeg and a key. The committed default is the public Bulbul v4 Flash voice, which speaks the lines but does not act them, so the studio will not put it over the acted recordings unless you add `--flat`. If your account has Sarvam's latest TTS model, [.env.example](.env.example) shows where its name and acting directions go.

## Putting it online

It is a folder of static files and four small functions, set up for Vercel, where https://seat-14b.vercel.app runs. For your own copy, run `npm run stamp` and `vercel deploy`, and set `SARVAM_API_KEY` as an environment variable. The stamp tells browsers that kept an older version for airplane mode that there is a new one. The key never reaches the browser. The functions turn other websites away and slow down heavy use on each server, and the voice function speaks a line only if our own server wrote and signed it a moment ago, and only once. None of that is a hard ceiling. The real one is the credit on the key.

## Sources

1. Baumel, Muench, Edan and Kane, Objective User Engagement With Mental Health Apps, Journal of Medical Internet Research, 2019. https://doi.org/10.2196/14567
2. Fincham, Strauss, Montero-Marin and Cavanagh, Effect of breathwork on stress and mental health, Scientific Reports, 2023. https://doi.org/10.1038/s41598-022-27247-y
3. Fincham, Strauss and Cavanagh, Effect of coherent breathing on mental health and wellbeing, Scientific Reports, 2023. https://doi.org/10.1038/s41598-023-49279-8
4. Bentley and others, Breathing Practices for Stress and Anxiety Reduction, Brain Sciences, 2023. https://doi.org/10.3390/brainsci13121612

Fonts: B612 Mono, made for Airbus cockpits, and Kalam, Kavivanar and Chilanka for handwriting. All under the SIL Open Font License.

MIT licence.
