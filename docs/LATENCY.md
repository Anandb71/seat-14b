# How long does a live answer take?

16 typed answers in four languages on 2026-12-26, spoken by Sarvam's latest TTS model, sent to the live app at https://seat-14b.vercel.app from a cloud machine whose requests reach Vercel in San Francisco. Median, then fastest to slowest.

| | |
|---|---|
| On our server in Mumbai: Prism and Sarvam 105B have read your words, four models have written five replies, and Prism and Clef have read those and picked one, with new English under it if that was off | 1336 ms (745 to 2022) |
| The same, as seen from far away, with the way there and back | 1831 ms (1317 to 2425) |
| First sound of the new line | 2467 ms (1828 to 4007) |
| Whole line ready to play | 3005 ms (2084 to 4560) |
| Whole line ready to play when the answer was typed in an Indian language in Latin letters (8 answers), so that Mayura had to put it into English first | 2955 ms (2589 to 3787) |

24 of 24 got a reply that passed our own checks (right script, short enough, roles not swapped, makes sense, fit to say). For the others a recorded line is used.

The passenger says "hmm" at once and answers on your next breath out, which is usually four seconds or more away, so most of this hides behind your own breath. A spoken answer adds the time Saaras needs to write it down, 0.65 seconds for the middle one of 60 short recordings sent straight to Sarvam on 26 December. Three of those 60 got no answer within 30 seconds. So when nothing has come back after 1.7 seconds the app sends the recording again, and the first answer counts.

This was measured without a browser. In the app, the flight recorder on the landing card shows the real times of your own flight.
