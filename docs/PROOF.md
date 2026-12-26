# Does every letter reach the screen?

The app is written in ten Indian languages, in hand lettered fonts, and nobody here can read all of them. A font that cannot draw one conjunct would go unnoticed. So a program puts every line on a page the way the app shows it, takes a picture, and Sarvam's Document AI reads the picture back. Saaras does the same for the recordings. Made by `node scripts/proofread.js` on 26 December 2026. A page costs half a rupee, so the whole round is about 162 rupees.

**4252 of 4458 lines came back letter for letter, and 186 more with nine letters of ten or better.**

| Language | Pages | Lines | Letter for letter | Nearly | To look at |
|---|---|---|---|---|---|
| Hindi | 31 | 441 | 432 | 7 | 2 |
| Bengali | 31 | 446 | 445 | 1 | 0 |
| Marathi | 31 | 444 | 429 | 15 | 0 |
| Gujarati | 31 | 446 | 440 | 6 | 0 |
| Punjabi | 31 | 446 | 444 | 2 | 0 |
| Odia | 31 | 442 | 409 | 31 | 2 |
| Telugu | 33 | 450 | 430 | 19 | 1 |
| Kannada | 32 | 447 | 391 | 50 | 6 |
| Tamil | 37 | 447 | 432 | 15 | 0 |
| Malayalam | 35 | 449 | 400 | 40 | 9 |

## What it read differently

A reader makes mistakes too, so the worst lines were not taken for broken ones. The three languages with the lowest numbers were read a second time, and the 22 lines that came back worst in either round were drawn again, large, and looked at letter by letter, by a second model that can see and not by a person. **Nothing is missing in any of them.** What trips the reader:

* **Malayalam, 25 times.** The double ച്ച in Chilanka is one letter with two loops, the way people write it by hand. The reader takes it for യ or for a single ച.
* **Kannada, 25 times.** The small letter that hangs under another one, like the ತ in ಆಗ್ತಿದೆ. Akaya Kanadaka draws it small and slanted, and the reader drops it. In ಉಸ್ಸಪ್ಪಾ and ಹಿಡಿದಿಟ್ಟಿದ್ದೀನಿ two of them touch each other. That is ornate and not wrong, but if it bothers you, please [tell us](https://github.com/Anandb71/seat-14b/issues).
* **Odia, 22 times.** ନିଶ୍ୱାସ comes back as ନିଶ୍ବାସ. Under another letter the two look exactly the same, so there is nothing to see.

This says that the letters are there. It does not say that the sentences are good. Nobody who grew up with these languages has read them yet.
