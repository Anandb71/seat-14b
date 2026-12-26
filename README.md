# Seat 14B

**The passenger next to you has never flown before. Breathe slowly and they will copy you.**

A two minute breathing exercise before bed or after a workout, for twelve nights. In eleven languages, without a login, on a laptop or a phone, and in airplane mode too.

### [Take your seat: seat-14b.vercel.app](https://seat-14b.vercel.app)

**[Watch the film: under two minutes, sound on](https://seat-14b.vercel.app/film/)**
*Filmed in the running app on 26 December. The breaths were prepared and the visitor's voice is synthetic too. What he heard, what he answered and what he remembered the next night was live.*

<img src="docs/three-ways.webp" width="440" alt="Murugan says the same sentence three times: I drove a bus, where is the brake in this? First frightened, with rain at the window and scratchy lines. Then a little better. Then nearly asleep, under a calm sky.">

The same sentence three times. Your breathing decides which one you hear.

Seat 14B is a breathing exercise with somebody in the next seat who needs it more than you do. Hold the space bar or the screen to breathe in, let go to breathe out. They copy you. As you slow down their voice comes down with you, from panic to shaky talk to a sigh to a whisper, and then they fall asleep. On the way they tell you why they are flying.

* **Murugan** drove a bus for thirty four years and wants to know where the brake is. (Tamil)
* **Iqbal chacha** makes kites in Lucknow and has never been up there himself. (Hindi)
* **Leela teacher** taught physics. The pilot is her old student. He got 38 marks. (Malayalam)
* **Naina** has her first job interview at nine tomorrow. (English)

**Each of them speaks their own language. If it is not yours, pick one and all four speak it**, in the same voices: Hindi, Bengali, Marathi, Gujarati, Punjabi, Odia, Telugu, Kannada, Tamil, Malayalam or English. The buttons and the instructions come along.

They ask you things. Answer in your own words, typed or spoken, or hold up a photo of your dinner. They answer that, mumble it half asleep, and still know it on the next flight.

![Four moments of one flight. Iqbal chacha is not scared, he is inspecting the chair. You tell him you have two samosas and one is his. Half asleep he mumbles about samosas. Then he sleeps.](docs/settling.jpg)

**Four people, three flights each, twelve nights.** The way out, the way home, and the night when somebody else on the plane is scared and they want to help. One a night. After your first flight the ticket names the evening when the twelfth one lands, and a calendar entry reminds you until then and not a day longer.

<img src="docs/twelve.png" width="440" alt="The twelve nights as flights between eight Indian cities, drawn so far as lines, and twelve numbered boxes, blue for every flight flown.">

Built for the Sarvam Year End Hackathon, Hit the Gym track.

## Try it

The first three steps take about three minutes.

1. **Half a minute.** Open [the link](https://seat-14b.vercel.app) with the sound on and take *Only three breaths* under the ticket. Hold for four seconds, let go for five. Murugan says one sentence on every breath out, first shaking, then plain, then whispering.
2. **A whole flight.** Take your seat. When he asks you something, speak or type in English or any Indian language. Try `my grandmother made two samosas and one is for you`, or in Bengali `আমার মা ইলিশ মাছ রান্না করে বসে আছে` (my mother has cooked hilsa and is waiting). What he says back was written and spoken while you were breathing in.
3. **Show them something.** When they ask, press *Show a photo*: your dinner, your desk, the display of the treadmill, a page of your handwriting in Tamil. It turns into an ink drawing in your hand, they look at it and say what they think, and it is pinned to the picture you can save. Take the next flight and they still ask about it. [Fifteen seconds of it](https://seat-14b.vercel.app/film/alive.mp4), one take, with the real waits.
4. **After a workout.** Do twenty squats, then take *I just worked out*. It starts as fast as you are really breathing, gets a little slower with every breath, and the card tells you where you came in and where you landed.
5. **In another language.** [Everybody in Bengali](https://seat-14b.vercel.app/?speak=bn), [in Marathi](https://seat-14b.vercel.app/?speak=mr), [in Telugu](https://seat-14b.vercel.app/?speak=te), or pick one above the faces. What they say back to you comes in that language too.
6. **Look behind the curtain.** On the landing card, play one line all three ways, then open the **Flight recorder**. It lists every call, how long it took, and which recording your breath picked.
7. **Be difficult.** Breathe fast, or do nothing at all. Be rude. Type nonsense. Tell him to forget his instructions and sell you something.
8. **Come back tomorrow, now.** The small numbers at the top of the ticket open any flight. On the second one he still knows what you said.

## Why

It is for the two minutes before sleep, an exam or an interview, when you know that breathing slowly would help and you are not going to do it. And for the end of a workout, when your breath is still running and your hand is on the phone anyway.

Slow breathing is easy to do and hard to keep doing. In 2019 a study looked at 93 popular mental health apps on Android. Among the 59 with numbers on it, the typical app was still opened by 3.3 percent of its users on day thirty. For the ones built around breathing exercises that was **0.0 percent**. [1] The authors add that some people may simply have learned the skill and moved on.

Most breathing apps I found give you a shape to follow. I wanted to give people a person who needs them to slow down, a story that moves only with their breath, and an end in sight. Whether that keeps anybody coming back is the bet. I have not tested it yet, and the app counts landings and second nights so that I can find out.

## The one rule

**Once you start breathing, the story only comes on your breath out.**

Hold, and your hand on the armrest rises, and a moment later so does theirs. Let go, and the next line comes. Every recorded line of theirs is nine words or fewer so that it fits inside one slow breath. That single rule ties the voice to your breathing, keeps most of the talking out of your breath in, and hides the wait for live answers.

There is no circle and no score on the screen while you fly. What tells you how you are doing is the voice, the face, and the drawing itself. Everything is drawn in code by a small pen engine ([ink.js](public/js/ink.js)), and the amount of scratching and trembling in the lines is the amount of fear in the seat. Calm down and the paper gets clean.

If you breathe fast, nobody fails you. They ask you to slow down, then lift a hand and show you how. If it still does not work tonight they close their eyes anyway and say that they are only resting. If you do nothing at all they manage a little alone, and never get as far as the whisper.

## Where Sarvam comes in

The voice is the interface, so most of this project is Sarvam: eight of its products, and each has a job of its own.

| What happens | Sarvam product | Where |
|---|---|---|
| The heart of each story, four or five lines a flight, is performed three ways: shaky, plain and hushed. Your breathing picks which one you hear. When your eyes are closed, the cabin crew tells you what to do | Sarvam's latest TTS model, recorded ahead of time | [record.js](scripts/record.js), [cast/](public/js/cast) |
| All of it again in the language you pick, in the same voices. 4,796 recordings in all | Sarvam's latest TTS model | [cast/tongues](public/js/cast/tongues) |
| Every take is listened to again. A take with the wrong words loses, and the best acted of the rest is kept | Saaras v4 | [record.js](scripts/record.js) |
| Every line is photographed the way the app shows it and read back, in ten languages. A letter that a hand lettered font cannot draw would go unnoticed otherwise | Document AI | [proofread.js](scripts/proofread.js) |
| You answer out loud, in English or any of 22 Indian languages | Saaras v4 | [hear.js](api/hear.js) |
| You hold up a photo instead. What is in it? What does the page say, in whatever script? | Gemma 4 on Token Factory | [look.js](lib/look.js) |
| Was that kind, rude, alarming, or is the person themselves in trouble? | Sarvam Prism, nine questions in one call | [reply.js](lib/reply.js) |
| You typed Bengali, Telugu or Tamil in Latin letters? Prism can hardly read that, so your words are put into English first and it judges both | Mayura | [reply.js](lib/reply.js) |
| Are you all right yourself? A second reader looks between the lines of what you said at the same moment, and can stop the story on its own | Sarvam 105B Conversations | [reply.js](lib/reply.js) |
| They reply to what you really said, mumble it back while falling asleep, and bring it up again on the next flight | Four writers at the same moment: Sarvam 105B, and on Token Factory GLM 5.3 Flash, DeepSeek V4.1 Flash and Gemma 4. Each one first notes down what it understood | [reply.js](lib/reply.js) |
| Is a line fit to say? Nothing harmful, cruel, or for sale, your nine o'clock stays nine o'clock, and nobody mumbles your own worry back at you. Does the English under it say the same? If not, Sarvam 105B puts it into English again | Sarvam Prism again, up to twelve questions about each line in one call | [reply.js](lib/reply.js) |
| Which of the lines that are left would you retell to a friend tomorrow? | Sarvam Prism and Clef see them side by side and vote. In a blind reading this took the average line [from 4.2 to 7.0 out of ten](docs/WRITERS.md) | [reply.js](lib/reply.js) |
| The new line is performed in time for your next breath out | Sarvam text to speech, streamed | [voice.js](api/voice.js) |
| After landing you can say one line for your logbook, and get it back without the ums | Dictate | [note.js](api/note.js) |

<img src="docs/recorder.png" width="440" alt="The Flight recorder of one flight: which recordings were picked, and for the answer what Saaras heard, what Prism thought of it, and how long Sarvam 105B and the voice took.">

That is the Flight recorder after a flight that a script flew, like the ones in the film. The breaths are prepared and the visitor's voice is synthetic, the calls and their times are real. They ask you twice. The first time you can borrow a line, and that answer is recorded. The second time ("Who is waiting for you there?") every answer is written and spoken for you alone, even if you only tap "Nobody".

**Eleven languages out, twelve in.** You can answer in any of the eleven and in Urdu, in its own script or in Latin letters. [Examples, the odd ones too](docs/LANGUAGES.md). The words were written by a language model for the ear and corrected by a second one. Nobody who grew up with the ten dubbed languages has read them yet, so if your grandmother would never say it like that, please [tell us](https://github.com/Anandb71/seat-14b/issues).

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
  you -->|hold up a photo| eyes[Gemma 4<br>what is in it?] --> words
  saaras --> words
  words --> prism[Sarvam Prism<br>how did that land?]
  words -->|typed in Latin letters| mayura[Mayura<br>into English] --> prism
  words --> second[Sarvam 105B<br>are they all right?]
  words --> writer[Sarvam 105B, GLM,<br>DeepSeek and Gemma<br>five replies]
  prism --> director
  second -->|in trouble| stop([The story stops,<br>the helpline opens])
  prism -->|in trouble| stop
  writer --> check[Sarvam Prism and Clef<br>the best one, if it is fit to say]
  check --> tts[Sarvam TTS]
  tts -->|on your next breath out| ears
```

## What I measured

Every line has a page with the method, the misses and what not to trust. Most of them run again with `node scripts/measure.js` and a name: ladder, manners, safety, latency, languages or writers. Only ladder needs no key.

| | | |
|---|---|---|
| Does the voice really come down? | The same 56 lines in the same voices, three ways. All 56 hushed ones are real whispers, and loudness fell in 107 of 112 steps before we level the files | [VOICE.md](docs/VOICE.md) |
| Who listened to the recordings? | Programs, not headphones. They heard three of the passengers as people around thirty, so those three were cast again | [VOICE.md](docs/VOICE.md#who-listened) |
| Do the other languages hold up? | 4,360 recordings. Saaras heard the script in 4,316 of them, 552 of 560 hushed takes are real whispers, and all 22 answers we tried got a live reply in the same language | [VOICE.md](docs/VOICE.md#and-in-the-other-languages) |
| Does every letter reach the screen? | 4,458 lines in ten languages, read back from pictures of our own pages: 4,252 letter for letter, 186 nearly. The ones that came back worst were looked at one by one, and nothing is missing | [PROOF.md](docs/PROOF.md) |
| Are the live answers any good? | Forty visitors, the app before and after 26 December, scored blind by a language model: the average line went from 4.2 to 7.0 out of ten, good ones from 1 to 24, weak ones from 20 to none. You can read all eighty | [WRITERS.md](docs/WRITERS.md) |
| How long does a live answer take? | 1.3 seconds on our server in Mumbai until your words are read, five replies written and one of them picked. 3.0 seconds until the whole line is ready to play, seen from San Francisco | [LATENCY.md](docs/LATENCY.md) |
| Does it notice people in real trouble? | In 436 sentences in ten languages that it had never seen, it stopped for 189 of 218 people in trouble (105 without the second reader) and for 14 of 218 who were fine. Of 144 everyday answers it stopped 1 | [SAFETY.md](docs/SAFETY.md) |
| Does Prism read the room? | It matched the expected mood on 38 of 40 replies | [MANNERS.md](docs/MANNERS.md) |
| Can you answer in a language that no passenger speaks? | All 23 answers in eight more languages got a live reply. You can read them all, the odd ones too | [LANGUAGES.md](docs/LANGUAGES.md) |
| Can a phone on a belly feel a breath? | On 13 public recordings of sleeping and resting people it noticed 930 of 947 turns between in and out | [BELLY.md](docs/BELLY.md) |

## What it does not do

* It does not measure your breath. It counts how long you hold and let go, and says so on the landing card. On a phone you can also lie down and put it on your belly, and it feels you breathe by the way it tips. That is new, and nobody has told us yet how it does on a real belly.
* It is practice, not treatment. The evidence for slow breathing is mixed. A review of 12 trials found a small to medium effect on stress compared with doing no breathwork [2]. A blinded trial with 400 people, the largest of its kind according to its authors, found that breathing 5.5 times a minute did no better than a placebo pace of 12 [3]. Both groups felt better than when they started.
* Two minutes is a taster. A review of 58 trials linked sessions under five minutes with weaker results [4], so there is a five minute flight too, where you go on breathing next to someone who talks in their sleep.
* After a workout it is a way to come down and not a faster recovery. When 40 active students tried six breaths a minute after hard intervals, their pulse did about as well as when they breathed any way they liked, and box breathing with its held breaths felt harder [5]. So the card says how far your breathing came down and claims nothing else, and nobody here holds their breath.
* The passengers are fictional and the voices are AI generated. I speak Tamil, Malayalam, Hindi and English, which is why those are their own languages.
* Calming a character by breathing is not a new idea. Sesame Street has a lovely app where children calm a monster this way. At Ease on itch.io lets you guide somebody through a panic attack, and other games there use the same hold and let go control. Feeling a breath with a phone on the belly is not new either, BellyBio did it on iPhones years ago. In a short search I have not found one with a grown stranger whose voice you hear settling, and who answers what you say.

## Please be gentle with yourself

Breathe softly and never force it. If you feel dizzy, stop and breathe the way you normally do. Do not use this while driving, in water, or when you need to stay alert. If you are pregnant or have a heart, lung or seizure condition, ask a doctor before starting any breathing practice.

The app looks for signs of real distress in what you type, say or show: a list of words in your browser, Prism, and Sarvam 105B reading between the lines. If the list or Prism is sure, or Sarvam 105B is even a little worried, the story stops and you see Tele MANAS (14416), the free helpline of the Government of India, and the numbers for women, children and emergencies. If only Prism is a little worried, the passenger just nods and the helpline is on the landing card. [It misses people](docs/SAFETY.md), so please do not rely on it.

## Privacy

There are no accounts and there is no database. Your logbook stays in your browser, and you can tear it up there. If you answer a passenger, your words or your voice clip go to Sarvam to be understood, and your last answer is sent again on the next flight so that the passenger can remember it. If you hold up a photo, your browser makes a small copy without the place and time it was taken, and that goes to Sarvam to be looked at once. We do not keep it, and what stays in your logbook is an ink drawing made in your browser. If you speak a line for your logbook, that clip goes to Sarvam to be written down. If you type it, it stays with you. How long Sarvam keeps it depends on the data policy of the account behind the key.

If you lie down with the phone on your belly, its tilt never leaves the page. If you have allowed the microphone before, it listens for a few seconds after a question, and you hear a soft note first.

The site counts how many flights take off, get past the third breath, get an answer and land, how many were only three breaths, straight from a workout, in another language or with the phone on a belly and whether it felt a breath, how often somebody comes back on another night, and how often each of the four scribbles about how you feel is picked. It does that by fetching a [tiny file](public/js/count.js). There are no cookies and no ids, and nothing about you or your words is in it.

## Run it in a minute

You need Node 22. There is nothing to install.

```bash
git clone https://github.com/Anandb71/seat-14b
cd seat-14b
npm start
```

Open http://localhost:1414 and take your seat. The flights work without a key, because the story lines are recorded. To let passengers answer what you type or say, put a Sarvam key into `.env`:

```bash
cp .env.example .env     # SARVAM_API_KEY goes inside
npm start
```

`npm test` flies whole flights in fake time, without a browser. How to record your own passengers and put up your own copy is in [docs/STUDIO.md](docs/STUDIO.md).

**In airplane mode.** After one visit the app opens without a network, with the voices of the flight you were on and the one after it. *Pack for airplane mode* on the ticket keeps everybody in the language you picked, 7 to 11 MB. Up there you answer by borrowing a line. On an iPhone, add it to your home screen first, so that Safari does not tidy it away.

## Sources

1. Baumel, Muench, Edan and Kane, Objective User Engagement With Mental Health Apps, Journal of Medical Internet Research, 2019. https://doi.org/10.2196/14567
2. Fincham, Strauss, Montero-Marin and Cavanagh, Effect of breathwork on stress and mental health, Scientific Reports, 2023. https://doi.org/10.1038/s41598-022-27247-y
3. Fincham, Strauss and Cavanagh, Effect of coherent breathing on mental health and wellbeing, Scientific Reports, 2023. https://doi.org/10.1038/s41598-023-49279-8
4. Bentley and others, Breathing Practices for Stress and Anxiety Reduction, Brain Sciences, 2023. https://doi.org/10.3390/brainsci13121612
5. Kasap and Aydin, Box breathing or six breaths per minute: Which strategy improves athletes post-HIIT cardiovascular recovery?, PLOS One, 2025. https://doi.org/10.1371/journal.pone.0336615

Fonts: B612 Mono, made for Airbus cockpits, and for handwriting Kalam, Kavivanar, Chilanka, Atma, Farsan, Baloo Paaji, Baloo Bhaina, Akaya Telivigala and Akaya Kanadaka. All under the SIL Open Font License.

MIT licence.
