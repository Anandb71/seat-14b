# Does the voice really come down?

The story lines are recorded three ways. This compares the chosen takes of the same sentences, before any volume matching. Made by `node scripts/measure.js ladder` on 2026-12-29.

| Passenger | Language | Mood | Lines | Loudness (dBFS) | Pitch (Hz) | Letters a second | Voiced |
|---|---|---|---|---|---|---|---|
| Murugan | Tamil | shaky | 14 | -13.6 | 160 | 16.6 | 73% |
| Murugan | Tamil | plain | 14 | -15.6 | 107 | 15.9 | 46% |
| Murugan | Tamil | hush | 14 | -25.6 | 108 | 10.7 | 19% |
| Iqbal chacha | Hindi | shaky | 14 | -13.4 | 111 | 11.9 | 59% |
| Iqbal chacha | Hindi | plain | 14 | -15.9 | 90 | 10.1 | 47% |
| Iqbal chacha | Hindi | hush | 14 | -22.3 | 93 | 8.4 | 15% |
| Leela teacher | Malayalam | shaky | 14 | -14.4 | 213 | 16.9 | 66% |
| Leela teacher | Malayalam | plain | 14 | -14.8 | 198 | 16.3 | 68% |
| Leela teacher | Malayalam | hush | 14 | -21.1 | 189 | 12.4 | 29% |
| Naina | English | shaky | 14 | -13.9 | 252 | 14.1 | 58% |
| Naina | English | plain | 14 | -15.6 | 236 | 13.5 | 67% |
| Naina | English | hush | 14 | -24.9 | 207 | 10.3 | 29% |

Medians. 56 of the 56 hushed takes are whispers, counted as a clear pitch in less than 40 percent of the clip. Out of 112 steps down (shaky to plain, plain to hushed, same sentence, same voice), loudness fell in 107.

## And on a laptop?

A laptop or a phone plays next to nothing below 350 Hz, and that is where a frightened voice has most of its strength. A whisper has none of it there. So out of such a speaker the whisper used to be louder than the panic. Since 27 December every recording is weighed once, through a model of headphones and a model of a small speaker, and is played louder or softer so that it is right half way between the two. The low end of every voice also comes down by six decibels.

| | Shaky | Plain | Hushed | The whisper was as loud as the panic, or louder |
|---|---|---|---|---|
| Headphones, before | -17.2 | -17.9 | -19.0 | 0 of 56 |
| Headphones, now | -15.7 | -18.4 | -21.4 | 0 of 56 |
| Small speaker, before | -22.2 | -20.5 | -19.3 | 45 of 56 |
| Small speaker, now | -18.3 | -19.6 | -21.5 | 2 of 56 |

The same story lines as in the first table, medians, in dB as an ear weighs them. The small speaker is a filter that lets nothing through below 350 Hz. No real laptop was measured. The code is `lift()` in [sound.js](../public/js/sound.js).

## And in the other languages?

Everybody can also speak the language you pick, in the same voice. The same lines, recorded and checked by the same program.

| Language | Recordings | Saaras heard the script | Hushed takes that are whispers | Steps down where loudness fell |
|---|---|---|---|---|
| English | 327 | 324 | 42 of 42 | 79 of 84 |
| Hindi | 339 | 338 | 42 of 42 | 78 of 84 |
| Bengali | 448 | 444 | 56 of 56 | 110 of 112 |
| Marathi | 448 | 443 | 55 of 56 | 106 of 112 |
| Gujarati | 448 | 441 | 56 of 56 | 108 of 112 |
| Punjabi | 448 | 446 | 56 of 56 | 106 of 112 |
| Odia | 448 | 442 | 55 of 56 | 100 of 112 |
| Telugu | 448 | 443 | 55 of 56 | 105 of 112 |
| Kannada | 448 | 447 | 54 of 56 | 107 of 112 |
| Tamil | 339 | 336 | 41 of 42 | 78 of 84 |
| Malayalam | 339 | 332 | 40 of 42 | 84 of 84 |
| All | 4480 | 4436 | 552 of 560 | 1061 of 1120 |

What to know before trusting this:

* The recorder picks the best of two to four takes for each mood, and of up to twelve for a hushed line that is not a whisper yet. Loudness is part of how it picks. So this shows what the finished recordings do, not what a random take would do.
* "Voiced" is the share of the clip where a clear pitch was found. A real whisper has very little. A low number for hushed lines means it is whispering and not only speaking softly.
* Pitch readings on whispered clips are unreliable, because there is little pitch to read.
* Part of the drop is by request. Each calmer mood is also asked for at a slower pace (0.98, 0.92, 0.82) and a little less loudness (0.95, 0.92, 0.9).
* The files you hear are levelled afterwards by us, to 17, 18 and 21 dB below full scale, so that a whisper survives a phone speaker, and then weighed as described above. That brings the three closer together and also puts the steps that did not fall in the right order. What stays easy to hear is the voicing, the speed and the breath in the voice.
* Saaras heard 428 of 436 recordings closely enough to the script (0.86 or better on a letter by letter match). The rest are the same words written differently, like the textbook "பார்க்க" for "பாக்க", the way Murugan says it, or "40" for a number in words.

## Who listened

Nobody chose these takes with headphones on. Programs did, and this is what they can and cannot hear.

* **Saaras v4** writes down every take. The wrong words lose.
* **Two models that guess how natural speech sounds** (NISQA and UTMOS) compared takes of the same line. They mark down trembling and whispering, so for a frightened or a hushed line they only decided between takes that were acted equally well.
* **A speaker model** (ECAPA) checked that a passenger is the same person in every line. It heard 428 recordings, the twelve of the cabin crew among them, and 424 are closest to their own speaker. Three of the other four are nothing but "hm". The twelve lines for somebody who comes from a workout were recorded later and were not part of this.
* **Two models that guess an age from a voice** ([one](https://huggingface.co/audeering/wav2vec2-large-robust-24-ft-age-gender), [two](https://huggingface.co/empiriolabsai/speaker-age)) are the reason for the new cast. On 25 December they heard Murugan, who has driven a bus for thirty four years, and Iqbal and Leela as people around thirty. So every voice that could fit read the same line, the best of them acted more lines in every mood, and three roles were cast and recorded again.

| | First model, before | First model, now | Second model, now |
|---|---|---|---|
| Murugan | 32 | 47 | 38 |
| Iqbal chacha | 31 | 50 | 40 |
| Leela teacher | 25 | 39 | 34 |
| Naina, who is 22 and kept her voice | 25 | 25 | 27 |

Means over the 104 recordings that each of them had by then. Both models guess old people too young: 15 clips of nine real people in their sixties got 50 on average from the first and 46 from the second, and single clips went from 19 to 71. Whispers confuse them.

**One word was wrong for three days.** Naina's "Mummy packed theplas" came out as "Mummy packed the plas". The check above compares letters without the spaces between them, so "the plas" passed for theplas. It was found on 28 December, when Saaras wrote the same takes down in Hindi letters ("द प्लस"). Written in Latin letters the voice got the word wrong in ten new takes out of ten, in its own script it knows it. The eight lines are recorded again, and live lines follow the same rule ([sarvam.js](../lib/sarvam.js)).

What none of them can hear is whether a joke lands or whether a word is one your grandmother would use. If you can, please [tell us](https://github.com/Anandb71/seat-14b/issues).
