# How long does a live answer take?

16 typed answers in four languages on 2026-12-25, spoken by Sarvam's latest TTS model, sent to the live app at https://seat-14b.vercel.app from a cloud machine whose requests reach Vercel in San Francisco. Median, then fastest to slowest.

| | |
|---|---|
| On our server in Mumbai: Prism has judged your words, Sarvam 105B has written three replies, and Prism has read them and picked one | 339 ms (279 to 419) |
| The same, as seen from far away, with the way there and back | 800 ms (672 to 963) |
| First sound of the new line | 1392 ms (1235 to 1638) |
| Whole line ready to play | 1764 ms (1503 to 2082) |
| Whole line ready to play when the answer was typed in an Indian language in Latin letters (8 answers), so that Mayura had to put it into English first | 2772 ms (2486 to 3268) |

24 of 24 got a reply that passed our own checks (right script, short enough, roles not swapped, makes sense, fit to say). For the others a recorded line is used.

The passenger says "hmm" at once and answers on your next breath out, which is usually four seconds or more away, so most of this hides behind your own breath. A spoken answer adds the time Saaras needs to write it down.

This was measured without a browser. In the app, the flight recorder on the landing card shows the real times of your own flight.
