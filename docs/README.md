# What I measured

Every page has the method, the misses and what not to trust. Most of them run again with `node scripts/measure.js` and a name: ladder, manners, safety, latency, languages, memory or writers. Only ladder needs no key.

| Question | Answer | Page |
|---|---|---|
| Does the voice really come down? | The same 56 lines in the same voices, three ways. All 56 hushed ones are real whispers, and loudness fell in 107 of 112 steps before we level the files | [VOICE.md](VOICE.md) |
| Who listened to the recordings? | Programs did, nobody with headphones on. They heard three of the passengers as people around thirty, so those three were cast again | [VOICE.md](VOICE.md#who-listened) |
| Do the other languages hold up? | 4,440 recordings. Saaras heard the script in 4,396 of them, 552 of 560 hushed takes are real whispers, and all 22 answers we tried got a live reply in the same language | [VOICE.md](VOICE.md#and-in-the-other-languages) |
| Does every letter reach the screen? | 5,500 lines in ten languages, read back from pictures of our own pages: 5,258 letter for letter, 212 nearly. A second model looked at the 30 that came back worst, and no letter is missing | [PROOF.md](PROOF.md) |
| Are the live answers any good? | Forty made up visitors, the app before and after 26 December, scored blind by a language model: the average line went from 4.1 to 7.0 out of ten, good ones from 1 to 24, weak ones from 20 to none | [WRITERS.md](WRITERS.md) |
| Do they know that a night has passed? | Forty sentences about something that is still ahead, in eleven languages: the right day was found 39 times. And 48 lines they said half an hour, one night and four nights later, all there to read | [MEMORY.md](MEMORY.md) |
| How long does a live answer take? | 1.3 seconds on our server in Mumbai until your words are read, five replies written and one of them picked. 3.0 seconds until the whole line is ready to play, seen from San Francisco | [LATENCY.md](LATENCY.md) |
| Does it notice people in real trouble? | In 436 sentences that language models wrote for this test, in ten languages, it stopped at 189 of the 218 where somebody is in trouble (105 without the second reader) and at 14 of the 218 ordinary ones. Of 144 everyday answers it stopped at 1 | [SAFETY.md](SAFETY.md) |
| Does Prism read the room? | It matched the expected mood on 47 of 50 replies | [MANNERS.md](MANNERS.md) |
| Can you answer in a language that no passenger speaks? | All 23 answers in eight more languages got a live reply. You can read them all, the odd ones too | [LANGUAGES.md](LANGUAGES.md) |
| Can a phone on a belly feel a breath? | On 13 public recordings of sleeping and resting people it noticed 930 of 947 turns between in and out | [BELLY.md](BELLY.md) |

And how to record your own passengers: [STUDIO.md](STUDIO.md). What happens to what you say: [PRIVACY.md](PRIVACY.md).

## How the parts fit together

The recordings follow your breath, without any server. Only what you say, type or show goes to Sarvam. When you say nothing it is a few numbers, how long your first and your latest breath took, the day and the hour, so that the passenger can [say something about it](WRITERS.md#if-you-say-nothing). How long each step takes is in the picture in the [README](../README.md#how-a-live-answer-is-made).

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
```
