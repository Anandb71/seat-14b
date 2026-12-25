# Does the voice really come down?

The story lines are recorded three ways. This compares the chosen takes of the same sentences, before any volume matching. Made by `node scripts/measure.js ladder` on 2026-12-25.

| Passenger | Language | Mood | Lines | Loudness (dBFS) | Pitch (Hz) | Letters a second | Voiced |
|---|---|---|---|---|---|---|---|
| Murugan | Tamil | shaky | 14 | -12.8 | 155 | 15.3 | 76% |
| Murugan | Tamil | plain | 14 | -15.1 | 138 | 13.7 | 75% |
| Murugan | Tamil | hush | 14 | -23.1 | 121 | 10.4 | 34% |
| Iqbal chacha | Hindi | shaky | 14 | -13.4 | 113 | 13.9 | 56% |
| Iqbal chacha | Hindi | plain | 14 | -15.3 | 101 | 12.6 | 62% |
| Iqbal chacha | Hindi | hush | 14 | -21.1 | 119 | 9.6 | 20% |
| Leela teacher | Malayalam | shaky | 14 | -13.6 | 272 | 15.1 | 67% |
| Leela teacher | Malayalam | plain | 14 | -14.5 | 237 | 14.9 | 77% |
| Leela teacher | Malayalam | hush | 14 | -23.0 | 158 | 9.8 | 15% |
| Naina | English | shaky | 14 | -14.3 | 250 | 13.6 | 62% |
| Naina | English | plain | 14 | -15.6 | 230 | 12.7 | 63% |
| Naina | English | hush | 14 | -24.9 | 210 | 9.9 | 33% |

Medians. Out of 112 steps down (shaky to plain, plain to hushed, same sentence, same voice), loudness fell in 106.

What to know before trusting this:

* The recorder picks the best of two to four takes for each mood, and loudness is part of how it picks. So this shows what the finished recordings do, not what a random take would do.
* "Voiced" is the share of the clip where a clear pitch was found. A real whisper has very little. A low number for hushed lines means it is whispering and not only speaking softly.
* Pitch readings on whispered clips are unreliable, because there is little pitch to read.
* Saaras heard 371 of 376 recordings closely enough to the script (0.86 or better on a letter by letter match). Most of the rest are Tamil, where Saaras writes spoken forms in their textbook spelling.
