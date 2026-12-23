let ctx: AudioContext | undefined;

/** Two short beeps. Only ever called from a click or a key press. */
export function honk() {
  try {
    ctx ??= new AudioContext();
    void ctx.resume();
    for (const [at, len] of [[0, 0.11], [0.17, 0.26]]) {
      for (const hz of [415, 523]) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = ctx.currentTime + at;
        osc.type = "square";
        osc.frequency.value = hz;
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.045, t + 0.015);
        gain.gain.setValueAtTime(0.045, t + len - 0.03);
        gain.gain.linearRampToValueAtTime(0, t + len);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + len);
      }
    }
  } catch {
    /* no audio device: the horn is a joke, not a feature */
  }
}
