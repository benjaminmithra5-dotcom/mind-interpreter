// Background Christmas music: one royalty-free Jingle Bells recording
// (public/jingle-bells.mp3), looping. Paused rather than reset, so it picks up
// where it left off.
const SRC = "/jingle-bells.mp3";
const LEVEL = 0.5; // the recording is mastered loud; half volume suits a background
const FADE_MS = 1200;

export function createChristmasMusic() {
  let audio = null;
  let playing = false;
  let fade = null;
  let stopAsked = false;

  const element = () => {
    if (!audio) {
      audio = new Audio(SRC);
      audio.loop = true;
      audio.preload = "auto";
      audio.volume = 0;
    }
    return audio;
  };
  const rampTo = (target, ms, then) => {
    clearInterval(fade);
    const from = audio.volume, steps = Math.max(1, Math.round(ms / 50));
    let i = 0;
    fade = setInterval(() => {
      i += 1;
      audio.volume = Math.min(1, Math.max(0, from + (target - from) * (i / steps)));
      if (i >= steps) { clearInterval(fade); fade = null; then?.(); }
    }, 50);
  };

  return {
    get playing() { return playing; },
    // Starts the music; rejects (and stays silent) if the browser hasn't
    // allowed sound yet.
    async start() {
      if (playing) return;
      stopAsked = false;
      const a = element();
      await a.play();
      if (stopAsked) { a.pause(); throw new Error("Stopped"); }
      playing = true;
      rampTo(LEVEL, FADE_MS);
    },
    stop() {
      stopAsked = true;
      if (!playing) return;
      playing = false;
      rampTo(0, 400, () => { if (!playing) audio.pause(); });
    },
  };
}
