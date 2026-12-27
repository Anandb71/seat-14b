// Runs in the thread that makes the sound: takes what the microphone hears, turns it into 16,000 numbers a second,
// and hands them over in pieces of 40 thousandths of a second. That is how a voice agent wants to hear you, see line.js.
const RATE = 16000, PIECE = 640;

class Ear extends AudioWorkletProcessor {
  constructor() {
    super();
    Object.assign(this, { sum: 0, n: 0, seen: 0, next: sampleRate / RATE, piece: new Int16Array(PIECE), long: 0 });
  }

  process([[heard]]) {
    if (heard) for (const x of heard) {
      this.sum += x;
      this.n++;
      if (++this.seen < this.next) continue;
      this.piece[this.long++] = Math.max(-1, Math.min(1, this.sum / this.n)) * 32767; // the average of everything in between, so that no high whistle comes back as a low one
      this.sum = this.n = 0;
      this.next += sampleRate / RATE;
      if (this.long === PIECE) { this.port.postMessage(this.piece.slice()); this.long = 0; }
    }
    return true;
  }
}
registerProcessor('ear', Ear);
