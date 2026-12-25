/** Hands over what the microphone hears as 16-bit samples, 16 000 a second, 30 milliseconds at a time. */
const RATE = 16_000;
const PIECE = RATE * 0.03;

class Mic extends AudioWorkletProcessor {
  piece = new Int16Array(PIECE);
  filled = 0;
  sum = 0;
  count = 0;
  due = 0;

  process([[heard]]) {
    for (const v of heard ?? []) {
      this.sum += v;
      this.count++;
      this.due += RATE / sampleRate;
      if (this.due < 1) continue;
      this.due--;
      this.piece[this.filled++] = Math.max(-1, Math.min(1, this.sum / this.count)) * 32767;
      this.sum = this.count = 0;
      if (this.filled < PIECE) continue;
      this.port.postMessage(this.piece.slice());
      this.filled = 0;
    }
    return true;
  }
}
registerProcessor("mic", Mic);
