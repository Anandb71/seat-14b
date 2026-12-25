# Does the voice really come down?

The story lines are recorded three ways. This compares the chosen takes of the same sentences, before any volume matching. Made by `node scripts/measure.js ladder` on 2026-12-25.

| Passenger | Language | Mood | Lines | Loudness (dBFS) | Pitch (Hz) | Letters a second | Voiced |
|---|---|---|---|---|---|---|---|
| Murugan | Tamil | shaky | 14 | -13.3 | 161 | 16.7 | 76% |
| Murugan | Tamil | plain | 14 | -15.1 | 138 | 14.8 | 74% |
| Murugan | Tamil | hush | 14 | -23.5 | 125 | 10.9 | 20% |
| Iqbal chacha | Hindi | shaky | 14 | -13.6 | 117 | 13.0 | 58% |
| Iqbal chacha | Hindi | plain | 14 | -15.3 | 102 | 12.3 | 63% |
| Iqbal chacha | Hindi | hush | 14 | -21.3 | 112 | 9.9 | 15% |
| Leela teacher | Malayalam | shaky | 14 | -13.6 | 278 | 15.4 | 64% |
| Leela teacher | Malayalam | plain | 14 | -14.5 | 225 | 15.1 | 72% |
| Leela teacher | Malayalam | hush | 14 | -21.7 | 207 | 11.2 | 18% |
| Naina | English | shaky | 14 | -13.9 | 252 | 13.8 | 62% |
| Naina | English | plain | 14 | -15.8 | 230 | 13.0 | 63% |
| Naina | English | hush | 14 | -26.3 | 207 | 10.1 | 22% |

Medians. 56 of the 56 hushed takes are whispers, counted as a clear pitch in less than 40 percent of the clip. Out of 112 steps down (shaky to plain, plain to hushed, same sentence, same voice), loudness fell in 106.

What to know before trusting this:

* The recorder picks the best of two to four takes for each mood, and of up to twelve for a hushed line that is not a whisper yet. Loudness is part of how it picks. So this shows what the finished recordings do, not what a random take would do.
* "Voiced" is the share of the clip where a clear pitch was found. A real whisper has very little. A low number for hushed lines means it is whispering and not only speaking softly.
* Pitch readings on whispered clips are unreliable, because there is little pitch to read.
* Part of the drop is by request. Each calmer mood is also asked for at a slower pace (0.98, 0.92, 0.82) and a little less loudness (0.95, 0.92, 0.9).
* The files you hear are levelled afterwards by us, to 17, 18 and 21 dB below full scale, so that a whisper survives a phone speaker. That brings the three closer together and also puts the steps that did not fall in the right order. What stays easy to hear is the voicing, the speed and the breath in the voice.
* Saaras heard 412 of 416 recordings closely enough to the script (0.86 or better on a letter by letter match). The recorder asks for the rest to be checked by ear. The usual reason is a spoken form written in its textbook spelling.
