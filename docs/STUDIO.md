# Your own cast, your own copy

## Recording your own cast

Passengers live in [public/js/cast](../public/js/cast), one file each. Change a line, then:

```bash
node scripts/record.js murugan
```

The studio records two to four takes of each new or changed line, and more if a hushed line is not a whisper yet. Saaras listens back, loudness, pitch and speed are measured, and the take that fits the mood is trimmed and kept. Lines you did not touch keep their recordings. If you like another take better, `--take=relief:2` swaps it. It needs ffmpeg and a key.

The committed default is the public Bulbul v4 Flash voice, which speaks the lines but does not act them, so the studio will not put it over the acted recordings unless you add `--flat`. If your account has Sarvam's latest TTS model, [.env.example](../.env.example) shows where its name and acting directions go.

Before a new voice goes in, read [who listened to the ones that are there](VOICE.md#who-listened).

## Putting it online

It is a folder of static files and four small functions, set up for Vercel, where https://seat-14b.vercel.app runs. For your own copy, run `npm run stamp` and `vercel deploy`, and set `SARVAM_API_KEY` as an environment variable. The stamp tells browsers that kept an older version for airplane mode that there is a new one.

The key never reaches the browser. The functions turn other websites away and slow down heavy use on each server, and the voice function speaks a line only if our own server wrote and signed it a moment ago, and only once. None of that is a hard ceiling. The real one is the credit on the key.

## On your own machine

`npm start` serves it on http://localhost:1414, and `HOST=0.0.0.0 npm start` also shows it to a phone in the same Wi Fi. Browsers only allow the microphone on https, so there you can type but not talk.

`npm test` flies whole flights in fake time, without a browser, a network or a key.
