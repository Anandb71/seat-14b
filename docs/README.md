# What I measured

Every page has the method, the misses and what not to trust. Most of them run again with `node scripts/measure.js` and a name: ladder, manners, safety, phone, hurts, excuses, latency, languages, memory or writers. Only ladder needs no key. The real calls have their own, `node scripts/calls.js`.

| Question | Answer | Page |
|---|---|---|
| Does the voice really come down? | The same 56 lines in the same voices, three ways. All 56 hushed ones are real whispers, and loudness fell in 107 of 112 steps before we level the files | [VOICE.md](VOICE.md) |
| Who listened to the recordings? | Programs did, nobody with headphones on. They heard three of the passengers as people around thirty, so those three were cast again | [VOICE.md](VOICE.md#who-listened) |
| Do the other languages hold up? | 4,480 recordings. Saaras heard the script in 4,436 of them, 552 of 560 hushed takes are real whispers, and all 22 answers we tried got a live reply in the same language | [VOICE.md](VOICE.md#and-in-the-other-languages) |
| Does every letter reach the screen? | 6,790 lines in ten languages, read back from pictures of our own pages: 6,500 letter for letter, 259 nearly. A second model looked at the 31 that came back worst, and no letter is missing | [PROOF.md](PROOF.md) |
| Are the live answers any good? | Forty made up visitors, the app before and after 26 December, scored blind by a language model: with four writers instead of one, judges who compare and better instructions the average line went from 4.1 to 7.0 out of ten, good ones from 1 to 24, weak ones from 20 to none | [WRITERS.md](WRITERS.md) |
| Do they know that a night has passed? | 52 sentences about something that is still ahead, in eleven languages: the right day was found 51 times. 40 of 40 answers about the next workout went into the calendar the way they were meant, at the third try, and 30 of 30 answers to "how did it go?" were understood. And 60 lines they said half an hour, one night and four nights later, all there to read | [MEMORY.md](MEMORY.md) |
| Does he understand you on the phone? | A script with synthetic voices rang him thirty two times, in eleven languages: 62 of 64 answers came in the language of the visitor, 0.8 to 1.7 seconds after their last word. To a knee that hurts a little he offered an easier plan or a rest day, 11 of 11 times. You can read all of them | [PHONE.md](PHONE.md) |
| How long does a live answer take? | 1.3 seconds on our server in Mumbai until your words are read, five replies written and one of them picked. 3.0 seconds until the whole line is ready to play, seen from San Francisco | [LATENCY.md](LATENCY.md) |
| Does it notice people in real trouble? | In 436 sentences that language models wrote for this test, in ten languages, it stopped at 191 of the 218 where somebody is in trouble (115 without the second reader) and at 7 of the 218 ordinary ones. Of 144 everyday answers it stopped at none | [SAFETY.md](SAFETY.md) |
| And on the phone? | 191 new answers in eleven languages: the call ended for 55 of the 59 who are in trouble and for 2 of the 132 who are fine | [PHONE.md](PHONE.md#and-when-somebody-is-not-all-right) |
| Does a plan know what hurts? | In 211 new sentences in eleven languages it found the part that hurts 92 of 96 times. 31 of 32 who spoke of chest pain, dizziness or fainting got no plan but a doctor, and 77 of 83 who had no pain were left alone | [HURTS.md](HURTS.md) |
| Does an excuse get you off? | In 124 new answers in eleven languages 38 of 39 excuses were asked once more, and 36 of 38 people who were ill, hurt, pregnant or in grief were left in peace. Fixed days in the week were right 36 of 36 times, day and hour | [EXCUSES.md](EXCUSES.md) |
| Does Prism read the room? | It matched the expected mood on 47 of 50 replies | [MANNERS.md](MANNERS.md) |
| Can you answer in a language that no passenger speaks? | All 23 answers in eight more languages got a live reply. You can read them all, the odd ones too | [LANGUAGES.md](LANGUAGES.md) |
| Can a phone on a belly feel a breath? | On 13 public recordings of sleeping and resting people it noticed 930 of 947 turns between in and out. Nobody has tried it with a real phone on a real belly yet | [BELLY.md](BELLY.md) |

And how to record your own passengers: [STUDIO.md](STUDIO.md). What happens to what you say: [PRIVACY.md](PRIVACY.md).

## How the parts fit together

On the flight the recordings follow your breath, without any server. Only what you say, type or show goes to Sarvam. When you say nothing it is a few numbers, how long your first and your latest breath took, the day and the hour, so that the passenger can [say something about it](WRITERS.md#if-you-say-nothing). How long each step takes is in the picture in the [README](../README.md#how-a-live-answer-is-made).

```mermaid
flowchart TB
  you([You breathe]) --> story[Which take fits<br>your breath?]
  story --> voice([You hear them settle])
  say([You say, type<br>or show something]) --> hear[Saaras, Mayura,<br>Gemma: what is it?]
  hear --> care[Prism, Sarvam 105B:<br>are you all right?]
  hear --> write[Four writers,<br>five answers]
  write --> pick[Prism, Clef: is it fit<br>to say, which is best?]
  pick --> tts[Sarvam TTS]
  tts -->|on your next breath out| voice
  care -->|no| help([The story stops,<br>the helpline opens])
  say -->|when you go again| day[Four writers vote:<br>which day, what hour?]
  day --> hurts[Prism: what<br>hurts?]
  hurts -->|your chest| doctor([No plan, but<br>a doctor])
  hurts --> plan[An agent in Cowork<br>writes your plan]
  plan --> check[Our rules check every<br>move and number]
  check --> tick([You tick it off])
  tick -->|next time<br>a little more| plan
  check --> ring[An agent in Voice Agents<br>rings you before it]
  ring -->|every word of yours| care
```
