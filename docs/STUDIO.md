# Your own cast, your own copy

## Recording your own cast

Passengers live in [public/js/cast](../public/js/cast), one file each. Change a line, then:

```bash
node scripts/record.js murugan
```

The studio records two to four takes of each new or changed line, and more if a hushed line is not a whisper yet. Saaras listens back, loudness, pitch and speed are measured, and the take that fits the mood is trimmed and kept. Lines you did not touch keep their recordings. If you like another take better, `--take=relief:2` swaps it. It needs ffmpeg and a key.

The committed default is the public Bulbul v4 Flash voice, which speaks the lines but does not act them, so the studio will not put it over the acted recordings unless you add `--flat`. If your account has Sarvam's latest TTS model, [.env.example](../.env.example) shows where its name and acting directions go.

**In another language.** What everybody says in Bengali is in [tongues/bn.js](../public/js/cast/tongues/bn.js), and there is a file like that for every language. The keys say who says it and when: `murugan.1.job` is Murugan on his first flight, `page.board` is the big button. Correct a line, then `node scripts/record.js bn` records it for everybody who says it, or `murugan.bn` only for him. Whoever speaks the language anyway keeps their own lines and is not dubbed. These files are smaller than the others (about 36 instead of 64 kbit/s), because there are ten times as many of them.

**Can everybody read it?** `node scripts/proofread.js bn` puts every Bengali line on pages in the font of the app, takes pictures of them, and lets Sarvam's Document AI read them back. It needs Chrome and a key, and a page costs half a rupee. [What it found](PROOF.md).

**And a film?** `node scripts/dub.js film.mp4 folder hi,ta` gives any film to Sarvam's Content Studio and brings back one film and the subtitles for each language. A minute costs 40 rupees per language. What is only written on the screen it cannot know, so put a narrator into the film first.

Before a new voice goes in, read [who listened to the ones that are there](VOICE.md#who-listened).

## Your own agents

Both are optional. Without them everybody gets the plain plan from the same list, and nobody rings.

**The one that writes the plan.** Make an agent in Sarvam Cowork, paste the text from [flight-plan.md](../agents/flight-plan.md), switch off web search and every skill, and publish it for your workspace. Its id and a key go into `.env`, see [.env.example](../.env.example). The moves it may choose from are in [moves.js](../public/js/moves.js): add one there, and it knows it on the next question. It also needs a picture: two poses in [figures.js](../public/js/figures.js), how the move begins and how it ends, and the elbows and knees follow from that. `npm test` tells you when a picture is missing, an arm is too short or somebody leaves the frame.

**The one that rings.** Make an agent in Sarvam Voice Agents with the settings and the text from [murugan-rings.md](../agents/murugan-rings.md), and commit a version. The ids of your organisation and workspace, a key and the id of the agent go into `.env`. What he says first is in [lib/ring.js](../lib/ring.js), once for every language, and who has a telephone is `PHONES` in [ring.js](../public/js/ring.js). Your browser may only talk to addresses that stand in `Content-Security-Policy` in [vercel.json](../vercel.json).

**So that it rings while the page is closed.** `node scripts/bell.js` prints a key, and that line goes into `.env` as `BELL_KEY`. On Vercel its queue waits for the right minute, see `experimentalTriggers` in [vercel.json](../vercel.json), and your project may use it without setting anything up. Anywhere else the server waits itself, as long as it runs. Without the key nobody offers to ring, and the link for the calendar stays.

## Putting it online

It is a folder of static files and a few small functions, set up for Vercel, where https://seat-14b.vercel.app runs. For your own copy, run `npm run stamp` and `vercel deploy`, and set `SARVAM_API_KEY` as an environment variable. The stamp tells browsers that kept an older version for airplane mode that there is a new one.

The key never reaches the browser. The functions turn other websites away and slow down heavy use on each server, and the voice function speaks a line only if our own server wrote and signed it a moment ago, and only once. None of that is a hard ceiling. The real one is the credit on the key.

## On your own machine

`npm start` serves it on http://localhost:1414, and `HOST=0.0.0.0 npm start` also shows it to a phone in the same Wi Fi. Browsers only allow the microphone on https, so there you can type but not talk.

`npm test` flies whole flights in fake time, without a browser, a network or a key.

## Fonts

B612 Mono, made for Airbus cockpits, and for handwriting Kalam, Kavivanar, Chilanka, Atma, Farsan, Baloo Paaji, Baloo Bhaina, Akaya Telivigala and Akaya Kanadaka. All of them are under the SIL Open Font License.
