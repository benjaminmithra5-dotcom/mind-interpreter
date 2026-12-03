// Soft background Christmas music: five old carols, played one after the
// other on a gentle music-box sound with a soft bass, then round again.
// The melodies are traditional and long out of copyright, and the
// arrangement is written here in code, so there's no recording to license.
//
// Each tune is written as "note:beats" pairs (R is a rest). The melody and
// bass lines of a tune add up to the same number of beats.
import * as Tone from "tone";

export const CAROLS = [
  {
    title: "Silent Night", bpm: 72,
    melody: "G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3 " +
      "A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 " +
      "D5:2 D5:1 F5:1.5 D5:.5 B4:1 C5:3 E5:3 C5:1 G4:1 E4:1 G4:1.5 F4:.5 D4:1 C4:6",
    bass: "C3:12 G2:6 C3:6 F2:6 C3:6 F2:6 C3:6 G2:6 C3:6 C3:3 G2:3 C3:6",
  },
  {
    title: "What Child Is This (Greensleeves)", bpm: 84,
    melody: "A4:1 C5:2 D5:1 E5:1.5 F5:.5 E5:1 D5:2 B4:1 G4:1.5 A4:.5 B4:1 C5:2 A4:1 A4:1.5 G#4:.5 A4:1 B4:2 G#4:1 E4:2 A4:1 " +
      "C5:2 D5:1 E5:1.5 F5:.5 E5:1 D5:2 B4:1 G4:1.5 A4:.5 B4:1 C5:1.5 B4:.5 A4:1 G#4:1.5 F#4:.5 G#4:1 A4:3 A4:3 " +
      "G5:3 G5:1.5 F#5:.5 E5:1 D5:2 B4:1 G4:1.5 A4:.5 B4:1 C5:2 A4:1 A4:1.5 G#4:.5 A4:1 B4:2 G#4:1 E4:3 " +
      "G5:3 G5:1.5 F#5:.5 E5:1 D5:2 B4:1 G4:1.5 A4:.5 B4:1 C5:1.5 B4:.5 A4:1 G#4:1.5 F#4:.5 G#4:1 A4:3 A4:3",
    bass: "R:1 A2:3 C3:3 G2:3 E2:3 A2:3 E2:3 E2:3 A2:3 A2:3 C3:3 G2:3 E2:3 A2:3 E2:3 A2:3 A2:3 " +
      "C3:3 C3:3 G2:3 E2:3 A2:3 E2:3 E2:3 E2:3 C3:3 C3:3 G2:3 E2:3 A2:3 E2:3 A2:3 A2:3",
  },
  {
    title: "The First Noel", bpm: 88,
    melody: "F#4:.5 E4:.5 D4:1.5 E4:.5 F#4:.5 G4:.5 A4:2 B4:.5 C#5:.5 D5:1 C#5:1 B4:1 A4:2 B4:.5 C#5:.5 D5:1 C#5:1 B4:1 " +
      "A4:1 B4:1 C#5:1 D5:1 A4:1 G4:1 F#4:2 F#4:.5 E4:.5 D4:1.5 E4:.5 F#4:.5 G4:.5 A4:2 B4:.5 C#5:.5 D5:1 C#5:1 B4:1 " +
      "A4:2 B4:.5 C#5:.5 D5:1 C#5:1 B4:1 A4:1 B4:1 C#5:1 D5:1 A4:1 G4:1 F#4:2 F#4:.5 E4:.5 " +
      "D4:1.5 E4:.5 F#4:.5 G4:.5 A4:2 D5:.5 C#5:.5 B4:2 B4:1 A4:3 D5:1 C#5:1 B4:1 A4:1 B4:1 C#5:1 D5:1 A4:1 G4:1 F#4:3",
    bass: "R:1 D3:3 D3:3 G2:3 D3:3 G2:3 A2:3 G2:3 D3:3 D3:3 D3:3 G2:3 D3:3 G2:3 A2:3 G2:3 D3:3 " +
      "D3:3 D3:3 G2:3 D3:3 G2:3 A2:3 G2:3 D3:3",
  },
  {
    title: "Good King Wenceslas", bpm: 84,
    melody: "G4:1 G4:1 G4:1 A4:1 G4:1 G4:1 D4:2 E4:1 D4:1 E4:1 F#4:1 G4:2 G4:2 " +
      "G4:1 G4:1 G4:1 A4:1 G4:1 G4:1 D4:2 E4:1 D4:1 E4:1 F#4:1 G4:2 G4:2 " +
      "D5:1 C5:1 B4:1 A4:1 B4:1 A4:1 G4:2 E4:1 D4:1 E4:1 F#4:1 G4:2 G4:2 " +
      "D4:1 D4:1 E4:1 F#4:1 G4:1 G4:1 A4:2 D5:1 C5:1 B4:1 A4:1 G4:2 C5:2 G4:4",
    bass: "G2:4 G2:4 C3:2 D3:2 G2:4 G2:4 G2:4 C3:2 D3:2 G2:4 G2:4 G2:2 D3:2 C3:2 D3:2 G2:4 " +
      "G2:4 G2:2 D3:2 G2:4 G2:2 C3:2 G2:4",
  },
  {
    title: "Auld Lang Syne", bpm: 76,
    melody: "C4:1 F4:1.5 F4:.5 F4:1 A4:1 G4:1.5 F4:.5 G4:1 A4:1 F4:1.5 F4:.5 A4:1 C5:1 D5:3 D5:1 " +
      "C5:1.5 A4:.5 A4:1 F4:1 G4:1.5 F4:.5 G4:1 A4:.5 G4:.5 F4:1.5 D4:.5 D4:1 C4:1 F4:3 D5:1 " +
      "C5:1.5 A4:.5 A4:1 F4:1 G4:1.5 F4:.5 G4:1 D5:1 C5:1.5 A4:.5 A4:1 C5:1 D5:3 F5:1 " +
      "C5:1.5 A4:.5 A4:1 F4:1 G4:1.5 F4:.5 G4:1 A4:.5 G4:.5 F4:1.5 D4:.5 D4:1 C4:1 F4:3",
    bass: "R:1 F2:4 C3:4 F2:4 A#2:4 F2:4 C3:4 A#2:2 C3:2 F2:4 F2:4 C3:4 F2:4 A#2:4 F2:4 C3:4 A#2:2 C3:2 F2:3",
  },
];

export function parseLine(line) {
  let t = 0;
  return line.trim().split(/\s+/).map((tok) => {
    const [note, beats] = tok.split(":");
    const ev = { t, note, beats: Number(beats) };
    t += ev.beats;
    return ev;
  }).filter((ev) => ev.note !== "R");
}
export const lineBeats = (line) => line.trim().split(/\s+/).reduce((sum, tok) => sum + Number(tok.split(":")[1]), 0);

const GAP = 2.5; // seconds of quiet between carols
const LOOKAHEAD = 0.8; // seconds of notes scheduled ahead

// Plays the carols in turn, forever, until stop(). Notes are scheduled a
// little ahead from a timer, so stop() halts the music straight away.
export function createChristmasMusic() {
  let out, melodySynth, bassSynth, reverb;
  let timer = null;
  let playing = false;
  let tune = 0, start = 0, events = [], cursor = 0, spb = 1, length = 0;

  function build() {
    if (out) return;
    out = new Tone.Gain(0).toDestination();
    reverb = new Tone.Reverb({ decay: 3.2, wet: 0.32 }).connect(out);
    melodySynth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: "triangle" },
      envelope: { attack: 0.01, decay: 0.9, sustain: 0.18, release: 1.4 },
    }).connect(reverb);
    melodySynth.volume.value = -12;
    bassSynth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: "sine" },
      envelope: { attack: 0.06, decay: 1.4, sustain: 0.35, release: 1.6 },
    }).connect(reverb);
    bassSynth.volume.value = -17;
  }

  function load(i, at) {
    const c = CAROLS[i];
    spb = 60 / c.bpm;
    events = [...parseLine(c.melody).map((e) => ({ ...e, bass: false })), ...parseLine(c.bass).map((e) => ({ ...e, bass: true }))]
      .sort((a, b) => a.t - b.t);
    length = lineBeats(c.melody) * spb;
    start = at;
    cursor = 0;
    tune = i;
  }

  function tick() {
    const now = Tone.now();
    while (cursor < events.length && start + events[cursor].t * spb < now + LOOKAHEAD) {
      const e = events[cursor++];
      const when = Math.max(now, start + e.t * spb);
      (e.bass ? bassSynth : melodySynth).triggerAttackRelease(e.note, e.beats * spb * 0.92, when, e.bass ? 0.6 : 0.75);
    }
    if (cursor >= events.length && now > start + length + GAP) load((tune + 1) % CAROLS.length, now + 0.2);
  }

  return {
    get playing() { return playing; },
    async start() {
      if (playing) return;
      await Tone.start();
      build();
      playing = true;
      load(tune, Tone.now() + 0.3);
      out.gain.cancelScheduledValues(Tone.now());
      out.gain.rampTo(0.9, 2.5);
      tick();
      timer = setInterval(tick, 200);
    },
    stop() {
      if (!playing) return;
      playing = false;
      clearInterval(timer);
      timer = null;
      out.gain.cancelScheduledValues(Tone.now());
      out.gain.rampTo(0, 0.5);
      setTimeout(() => { if (!playing) { melodySynth.releaseAll(); bassSynth.releaseAll(); } }, 600);
    },
  };
}
