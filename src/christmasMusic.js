// Cheerful background Christmas music: four traditional, public-domain
// carols (Jingle Bells, Deck the Halls, Joy to the World, Hark! The Herald
// Angels Sing), played by a small band in code: a warm lead, bells doubling
// the tune an octave up, piano chords, a bouncy bass, kick and snare, and
// sleigh bells. Nothing is recorded, so there's nothing to license.
//
// Each tune is "note:beats" pairs (R is a rest) for the melody, and
// "chord:beats" pairs for the harmony (G, C, D7, Am...). All are in 4/4, and
// the melody and the chords add up to the same number of beats.
import * as Tone from "tone";

export const CAROLS = [
  {
    title: "Jingle Bells", bpm: 132,
    melody: "D4:1 B4:1 A4:1 G4:1 D4:3 D4:.5 D4:.5 D4:1 B4:1 A4:1 G4:1 E4:4 E4:1 C5:1 B4:1 A4:1 F#4:4 D5:1 D5:1 C5:1 A4:1 B4:4 " +
      "D4:1 B4:1 A4:1 G4:1 D4:4 D4:1 B4:1 A4:1 G4:1 E4:3 E4:1 E4:1 C5:1 B4:1 A4:1 D5:1 D5:1 D5:1 D5:1 E5:1 D5:1 C5:1 A4:1 G4:2 D5:2 " +
      "B4:1 B4:1 B4:2 B4:1 B4:1 B4:2 B4:1 D5:1 G4:1.5 A4:.5 B4:4 C5:1 C5:1 C5:1.5 C5:.5 C5:1 B4:1 B4:1 B4:.5 B4:.5 B4:1 A4:1 A4:1 B4:1 A4:2 D5:2 " +
      "B4:1 B4:1 B4:2 B4:1 B4:1 B4:2 B4:1 D5:1 G4:1.5 A4:.5 B4:4 C5:1 C5:1 C5:1.5 C5:.5 C5:1 B4:1 B4:1 B4:.5 B4:.5 D5:1 D5:1 C5:1 A4:1 G4:4",
    chords: "G:4 G:4 G:4 C:4 C:4 D7:4 D7:4 G:4 G:4 G:4 G:4 C:4 C:4 D7:4 D7:4 G:2 D7:2 " +
      "G:4 G:4 G:4 G:4 C:4 G:4 A7:4 D7:4 G:4 G:4 G:4 G:4 C:4 G:4 D7:4 G:4",
  },
  {
    title: "Deck the Halls", bpm: 124,
    melody: "D5:1.5 C5:.5 B4:1 A4:1 G4:1 A4:1 B4:1 G4:1 A4:.5 B4:.5 C5:.5 A4:.5 B4:1.5 A4:.5 G4:1 F#4:1 G4:2 " +
      "D5:1.5 C5:.5 B4:1 A4:1 G4:1 A4:1 B4:1 G4:1 A4:.5 B4:.5 C5:.5 A4:.5 B4:1.5 A4:.5 G4:1 F#4:1 G4:2 " +
      "A4:1.5 B4:.5 C5:1 A4:1 B4:1.5 C5:.5 D5:1 A4:1 B4:.5 C#5:.5 D5:1 E5:.5 F#5:.5 G5:1 F#5:1 E5:1 D5:2 " +
      "D5:1.5 C5:.5 B4:1 A4:1 G4:1 A4:1 B4:1 G4:1 E5:.5 E5:.5 E5:.5 E5:.5 D5:1.5 C5:.5 B4:1 A4:1 G4:2",
    chords: "G:4 G:4 D7:4 D7:2 G:2 G:4 G:4 D7:4 D7:2 G:2 D:4 G:2 D:2 D:4 A7:2 D:2 G:4 G:4 C:2 D7:2 D7:2 G:2",
  },
  {
    title: "Joy to the World", bpm: 120,
    melody: "D5:2 C#5:1.5 B4:.5 A4:3 G4:1 F#4:2 E4:2 D4:3 A4:1 B4:3 B4:1 C#5:3 C#5:1 D5:3 D5:1 " +
      "D5:1 C#5:1 B4:1 A4:1 A4:1.5 G4:.5 F#4:1 D5:1 D5:1 C#5:1 B4:1 A4:1 A4:1.5 G4:.5 F#4:1 F#4:1 " +
      "F#4:1 F#4:1 F#4:1 F#4:.5 G4:.5 A4:3 G4:.5 F#4:.5 E4:1 E4:1 E4:1 E4:.5 F#4:.5 G4:3 F#4:.5 E4:.5 " +
      "D4:1 D5:2 B4:1 A4:1.5 G4:.5 F#4:1 G4:1 F#4:2 E4:2 D4:4",
    chords: "D:4 D:2 G:2 A7:4 D:4 G:4 A7:4 D:4 D:4 D:2 A7:2 D:4 D:2 A7:2 D:4 D:4 A7:4 A7:4 D:2 G:2 D:2 A7:2 D:2 A7:2 D:4",
  },
  {
    title: "Hark! The Herald Angels Sing", bpm: 116,
    melody: "D4:1 G4:1 G4:1.5 F#4:.5 G4:1 B4:1 B4:1 A4:1 D5:1 D5:1 D5:1.5 C5:.5 B4:1 A4:1 B4:2 " +
      "D4:1 G4:1 G4:1.5 F#4:.5 G4:1 B4:1 B4:1 A4:1 D5:1 A4:1 A4:1.5 F#4:.5 F#4:1 E4:1 D4:2 " +
      "D5:1 D5:1 D5:1 G4:1 C5:1 B4:1 B4:1 A4:1 D5:1 D5:1 D5:1 G4:1 C5:1 B4:1 B4:1 A4:1 E5:1 E5:1 E5:1 D5:1 C5:1 B4:1 C5:2 " +
      "D4:1 G4:1 G4:1.5 F#4:.5 G4:1 B4:1 B4:1 A4:1 D5:1 D5:1 D5:1.5 C5:.5 B4:1 A4:1 G4:2",
    chords: "G:4 G:2 D7:2 G:2 D7:2 G:4 G:4 G:2 D7:2 D:4 A7:2 D:2 G:4 C:2 D7:2 G:4 C:2 D7:2 C:2 G:2 C:4 " +
      "G:4 G:2 D7:2 G:2 D7:2 D7:2 G:2",
  },
];

const NOTE_INDEX = { C: 0, "C#": 1, D: 2, "D#": 3, E: 4, F: 5, "F#": 6, G: 7, "G#": 8, A: 9, "A#": 10, B: 11 };
const NAMES = Object.keys(NOTE_INDEX);
const midiName = (m) => `${NAMES[m % 12]}${Math.floor(m / 12) - 1}`;
// "G" -> G major, "Am" -> A minor, "D7" -> D dominant seventh.
export function chordNotes(name, octave = 3) {
  const m = name.match(/^([A-G]#?)(m?)(7?)$/);
  if (!m) throw new Error(`Unknown chord ${name}`);
  const root = 12 * (octave + 1) + NOTE_INDEX[m[1]];
  const steps = [0, m[2] ? 3 : 4, 7, ...(m[3] ? [10] : [])];
  return { root, notes: steps.map((s) => midiName(root + s + (root + s < 12 * (octave + 1) + 5 ? 12 : 0))) };
}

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

// Every event of one tune, in beats: melody, bells, piano, bass and drums.
export function arrange(carol) {
  const events = [];
  for (const e of parseLine(carol.melody)) {
    events.push({ t: e.t, part: "lead", notes: e.note, beats: e.beats * 0.9, vel: 0.8 });
    events.push({ t: e.t, part: "bells", notes: midiName(Tone.Frequency(e.note).toMidi() + 12), beats: 0.4, vel: 0.5 });
  }
  for (const c of parseLine(carol.chords)) {
    const { root, notes } = chordNotes(c.note);
    for (let b = 0; b < c.beats; b += 1) {
      const t = c.t + b;
      // Piano: off-beat chords, a little bounce on every beat.
      events.push({ t: t + 0.5, part: "piano", notes, beats: 0.35, vel: 0.55 });
      // Bass: root on beats 1 and 3, the fifth on 2 and 4.
      events.push({ t, part: "bass", notes: midiName(root - 12 + (b % 2 ? 7 : 0)), beats: 0.8, vel: 0.85 });
      // Drums: kick on 1 and 3, snare on 2 and 4, sleigh bells on every half beat.
      events.push({ t, part: Math.round(t) % 2 ? "snare" : "kick", beats: 0.2, vel: 0.7 });
      events.push({ t, part: "sleigh", beats: 0.1, vel: 0.55 });
      events.push({ t: t + 0.5, part: "sleigh", beats: 0.1, vel: 0.35 });
    }
  }
  return events.sort((a, b) => a.t - b.t);
}

const GAP = 1.5; // seconds between carols
const LOOKAHEAD = 0.6; // seconds of notes scheduled ahead
const LEVEL = 0.36; // overall volume: measured about 30% louder on average than the first version

// Plays the carols in turn, forever, until stop(). Notes are scheduled a
// little ahead from a timer, so stop() halts the music straight away.
export function createChristmasMusic() {
  let out, parts;
  let timer = null;
  let playing = false;
  let starting = null, stopAsked = false;
  let tune = 0, start = 0, events = [], cursor = 0, spb = 1, length = 0;

  function build() {
    if (out) return;
    const limiter = new Tone.Limiter(-1).toDestination();
    out = new Tone.Gain(0).connect(limiter);
    const room = new Tone.Reverb({ decay: 1.8, wet: 0.18 }).connect(out);
    const lead = new Tone.PolySynth(Tone.Synth, { oscillator: { type: "fatsawtooth", count: 3, spread: 18 }, envelope: { attack: 0.02, decay: 0.25, sustain: 0.55, release: 0.35 } });
    const leadTone = new Tone.Filter(2600, "lowpass").connect(room);
    lead.connect(leadTone); lead.volume.value = -15;
    const bells = new Tone.PolySynth(Tone.FMSynth, { harmonicity: 5.1, modulationIndex: 8, envelope: { attack: 0.001, decay: 0.5, sustain: 0, release: 0.6 }, modulationEnvelope: { attack: 0.001, decay: 0.3, sustain: 0, release: 0.3 } }).connect(room);
    bells.volume.value = -20;
    const piano = new Tone.PolySynth(Tone.Synth, { oscillator: { type: "triangle" }, envelope: { attack: 0.004, decay: 0.35, sustain: 0.08, release: 0.3 } }).connect(room);
    piano.volume.value = -17;
    const bass = new Tone.Synth({ oscillator: { type: "triangle" }, envelope: { attack: 0.01, decay: 0.3, sustain: 0.4, release: 0.25 } }).connect(out);
    bass.volume.value = -8;
    const kick = new Tone.MembraneSynth({ pitchDecay: 0.03, octaves: 6, envelope: { attack: 0.001, decay: 0.25, sustain: 0 } }).connect(out);
    kick.volume.value = -14;
    const snareTone = new Tone.Filter(1800, "highpass").connect(room);
    const snare = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.12, sustain: 0 } }).connect(snareTone);
    snare.volume.value = -22;
    const sleigh = new Tone.MetalSynth({ envelope: { attack: 0.001, decay: 0.09, release: 0.05 }, harmonicity: 5.1, modulationIndex: 24, resonance: 5200, octaves: 1.2 }).connect(out);
    sleigh.volume.value = -30;
    parts = {
      lead: (e, at, d) => lead.triggerAttackRelease(e.notes, d, at, e.vel),
      bells: (e, at, d) => bells.triggerAttackRelease(e.notes, d, at, e.vel),
      piano: (e, at, d) => piano.triggerAttackRelease(e.notes, d, at, e.vel),
      bass: (e, at, d) => bass.triggerAttackRelease(e.notes, d, at, e.vel),
      kick: (e, at, d) => kick.triggerAttackRelease("C2", d, at, e.vel),
      snare: (e, at, d) => snare.triggerAttackRelease(d, at, e.vel),
      sleigh: (e, at, d) => sleigh.triggerAttackRelease(420, d, at, e.vel),
      all: [lead, bells, piano],
    };
  }

  function load(i, at) {
    const c = CAROLS[i];
    spb = 60 / c.bpm;
    events = arrange(c);
    length = lineBeats(c.melody) * spb;
    start = at;
    cursor = 0;
    tune = i;
  }

  function tick() {
    const now = Tone.now();
    while (cursor < events.length && start + events[cursor].t * spb < now + LOOKAHEAD) {
      const e = events[cursor++];
      const at = start + e.t * spb;
      if (at < now - 0.05) continue; // fell behind (the tab was busy): skip rather than bunch up
      try { parts[e.part](e, Math.max(at, now + 0.01), e.beats * spb); } catch { /* a note that couldn't be scheduled */ }
    }
    if (cursor >= events.length && now > start + length + GAP) load((tune + 1) % CAROLS.length, now + 0.15);
  }

  // Waits (up to 0.6s) for the browser to allow sound, then fades in. A
  // stop() while that wait is going on wins.
  async function begin() {
    stopAsked = false;
    await Promise.race([Tone.start(), new Promise((r) => setTimeout(r, 600))]);
    if (Tone.getContext().state !== "running") throw new Error("Sound isn't allowed yet");
    if (stopAsked) throw new Error("Stopped");
    build();
    playing = true;
    load(tune, Tone.now() + 0.25);
    out.gain.cancelScheduledValues(Tone.now());
    out.gain.rampTo(LEVEL, 1.2);
    tick();
    timer = setInterval(tick, 150);
  }

  return {
    get playing() { return playing; },
    // Starts the music; rejects (and stays silent) if the browser hasn't
    // allowed sound yet. Overlapping calls share one attempt.
    start() {
      if (playing) return Promise.resolve();
      return (starting ||= begin().finally(() => { starting = null; }));
    },
    stop() {
      stopAsked = true;
      if (!playing) return;
      playing = false;
      clearInterval(timer);
      timer = null;
      out.gain.cancelScheduledValues(Tone.now());
      out.gain.rampTo(0, 0.4);
      setTimeout(() => { if (!playing) parts.all.forEach((p) => p.releaseAll()); }, 500);
    },
  };
}
