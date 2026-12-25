# Can a phone on your belly feel you breathe?

Yes, by its tilt. When you breathe in the belly rises and the phone tips by a degree or two. The browser reports the tilt in steps of 0.1 degree or finer, and [belly.js](../public/js/belly.js) turns it into "a breath in begins" and "a breath out begins". Nothing about it leaves the page.

## How it knows which way is in

It depends on how the phone lies, so nobody can know in advance. The cabin crew leads two breaths ("Breathe in, slowly", "And out"), and whatever the phone does while you are asked to breathe in, is in. If you breathe at your own pace instead, the shape of your breath tells: in is quicker than out and the pause after it. If after three breaths it is still not sure, the crew says so and you just listen.

## What I tested it on

**Recordings of other people.** 13 public recordings: six people asleep with a sensor in their shirt, two sessions with a breathing belt, and five of a man lying down with a phone on his body. The detector got them one reading at a time, rounded like a browser rounds them. The yardstick is the same curve looked at afterwards, when you can see all of it.

| | |
|---|---|
| Turns noticed (a breath in or out begins) | 927 of 947, 97.9% |
| How late | 0.52 seconds, median |
| False alarms | 2.3 a minute, most of them in one man whose breathing stops and starts |
| Same answer about which way is in, after two breaths that somebody else leads, when it says it is sure | 387 of 388 |

For the last line, the breathing signal in the recordings played the part of the crew, followed 0.8 seconds late as people do. Five of the seven recordings do not say which direction of that signal is breathing in, so for those it only shows that the answer is always the same one.

**A simulated phone.** In Chrome's phone emulation the page gets the angles of a made up person who lies down, follows the crew a little late and then breathes on their own. The passenger's breath follows 0.5 to 1.2 seconds behind. A phone on a table, a phone without the sensor and a refused permission end in a flight you can listen to, or back at the gate.

**Not tested yet:** a real phone on a real belly. The numbers were also chosen while looking at the same recordings, so expect real life to be a little worse.

## Do it again

`node scripts/breath.js folder` runs the detector over CSV files with the columns t, ax, ay, az. The recordings are not in this repository because most of them come without a licence. Sources:

* Sleepers: Adelaide sleep database, https://figshare.com/articles/dataset/33399838 (from each file five minutes, one file left out because it is a copy of another)
* Phone, lying down: https://github.com/albertorumi/Breathing-and-heart-rate-monitoring-with-phone-accelerometer
* Breathing belt: https://github.com/bsplku/imu_respiration

## Not a new idea

BellyBio put an iPhone on people's bellies many years ago, and Breathscape turns the same tilt into music. Here it is a stranger in the next seat who follows it.
