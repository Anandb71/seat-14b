# Does every letter reach the screen?

The app is written in ten Indian languages, in hand lettered fonts, and nobody here can read all of them. A font that cannot draw one conjunct would go unnoticed. So a program puts every line on a page the way the app shows it, takes a picture, and Sarvam's Document AI reads the picture back. Saaras does the same for the recordings. Made by `node scripts/proofread.js` on 27 December 2026. A page costs half a rupee, so the whole round is about 204 rupees.

**5,258 of 5,500 lines came back letter for letter, and 212 more with nine letters of ten or better.**

| Language | Pages | Lines | Letter for letter | Nearly | To look at |
|---|---|---|---|---|---|
| Hindi | 39 | 544 | 533 | 8 | 3 |
| Bengali | 39 | 548 | 544 | 2 | 2 |
| Marathi | 39 | 548 | 535 | 11 | 2 |
| Gujarati | 39 | 551 | 542 | 9 | 0 |
| Punjabi | 39 | 550 | 546 | 4 | 0 |
| Odia | 39 | 544 | 495 | 47 | 2 |
| Telugu | 42 | 556 | 533 | 20 | 3 |
| Kannada | 41 | 551 | 485 | 57 | 9 |
| Tamil | 46 | 551 | 534 | 15 | 2 |
| Malayalam | 44 | 557 | 511 | 39 | 7 |

On 28 December the words for the plan, the telephone, the film and that evening went through the same: 1,044 new lines, 1,015 letter for letter, the other 29 with nine letters of ten or better. One of them had come back worse at first. The font drew a stacked Malayalam letter correctly, but so small that hardly anybody would have read it, so that line now says the same with an easier word.

On 29 December the words for weights and machines, fixed days, typed calls and the code for your phone followed: 246 new lines, 227 letter for letter and 18 nearly. In one Tamil line it read "always" where the picture says "when".

## What it read differently

A reader makes mistakes too, so the worst lines were not taken for broken ones. The 30 lines in the last column were drawn again, large, and looked at letter by letter, by a second model that can see and not by a person. **Nothing is missing in any of them.** What trips the reader:

* **Odia, 37 lines.** ନିଶ୍ୱାସ comes back as ନିଶ୍ବାସ or as ନିଶ୍ଵାସ. Under another letter the three look the same, so there is nothing to see.
* **Kannada, 29 lines.** The small letter that hangs under another one, like the ತ in ಆಗ್ತಿದೆ. Akaya Kanadaka draws it small and slanted, and the reader drops it. In ಉಸ್ಸಪ್ಪಾ and ಮುಚ್ಚಿದ್ದೆ two of them touch each other. That is ornate and not wrong, but if it bothers you, please [tell us](https://github.com/Anandb71/seat-14b/issues).
* **Malayalam, 7 lines.** The double ച്ച in Chilanka is one letter with two loops, the way people write it by hand. The reader takes it for യ or for a single ച.

This says that the letters are there. It does not say that the sentences are good. Nobody who grew up with these languages has read them yet.
