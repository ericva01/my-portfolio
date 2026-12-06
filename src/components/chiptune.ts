/* ─────────────────────────────────────────────────────────────
   A tiny 8-bit jukebox built on the Web Audio API.
   No audio files: every carol is written as notes and played
   with square/triangle oscillators plus a sleigh-bell shaker.
   All melodies are traditional and in the public domain.
   ───────────────────────────────────────────────────────────── */

type Note = [pitch: string, beats: number];
export type Track = { title: string; bpm: number; melody: Note[]; bass: Note[]; bellEvery: number };

const NOTE_INDEX: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

function midi(pitch: string): number | null {
  const m = /^([A-G])(#|b)?(\d)$/.exec(pitch);
  if (!m) return null;
  return 12 * (Number(m[3]) + 1) + NOTE_INDEX[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
}
const NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const freq = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

/** Root/fifth bass line: one chord per bar, split into `pattern` beats. */
function bass(chords: string[], pattern: number[]): Note[] {
  const out: Note[] = [];
  for (const chord of chords) {
    if (chord === "R") { out.push(["R", pattern.reduce((a, b) => a + b, 0)]); continue; }
    const root = midi(`${chord}2`)!;
    pattern.forEach((beats, i) => {
      const n = i % 2 === 0 ? root : root + 7;
      out.push([`${NAMES[n % 12]}${Math.floor(n / 12) - 1}`, beats]);
    });
  }
  return out;
}
const notes = (s: string): Note[] => s.trim().split(/\s+/).map((tok) => { const [p, b] = tok.split(":"); return [p, Number(b)]; });

export const TRACKS: Track[] = [
  {
    title: "Jingle Bells",
    bpm: 168,
    bellEvery: 1,
    melody: notes(`
      E5:1 E5:1 E5:2  E5:1 E5:1 E5:2  E5:1 G5:1 C5:1.5 D5:0.5  E5:4
      F5:1 F5:1 F5:1.5 F5:0.5  F5:1 E5:1 E5:1 E5:0.5 E5:0.5  E5:1 D5:1 D5:1 E5:1  D5:2 G5:2
      E5:1 E5:1 E5:2  E5:1 E5:1 E5:2  E5:1 G5:1 C5:1.5 D5:0.5  E5:4
      F5:1 F5:1 F5:1.5 F5:0.5  F5:1 E5:1 E5:1 E5:0.5 E5:0.5  G5:1 G5:1 F5:1 D5:1  C5:4`),
    bass: bass(["C", "C", "C", "C", "F", "C", "D", "G", "C", "C", "C", "C", "F", "C", "G", "C"], [1, 1, 1, 1]),
  },
  {
    title: "Deck the Halls",
    bpm: 132,
    bellEvery: 2,
    melody: notes(`
      G5:1.5 F5:0.5 E5:1 D5:1  C5:1 D5:1 E5:1 C5:1  D5:0.5 E5:0.5 F5:0.5 D5:0.5 E5:1.5 D5:0.5  C5:1 B4:1 C5:2
      G5:1.5 F5:0.5 E5:1 D5:1  C5:1 D5:1 E5:1 C5:1  D5:0.5 E5:0.5 F5:0.5 D5:0.5 E5:1.5 D5:0.5  C5:1 B4:1 C5:2
      D5:1.5 E5:0.5 F5:1 D5:1  E5:1.5 F5:0.5 G5:1 D5:1  E5:0.5 F#5:0.5 G5:1 A5:0.5 B5:0.5 C6:1  B5:1 A5:1 G5:2
      G5:1.5 F5:0.5 E5:1 D5:1  C5:1 D5:1 E5:1 C5:1  A5:0.5 A5:0.5 A5:0.5 A5:0.5 G5:1.5 F5:0.5  E5:1 D5:1 C5:2`),
    bass: bass(["C", "C", "G", "C", "C", "C", "G", "C", "G", "G", "D", "G", "C", "C", "F", "C"], [1, 1, 1, 1]),
  },
  {
    title: "We Wish You a Merry Xmas",
    bpm: 150,
    bellEvery: 1,
    melody: notes(`
      D5:1
      G5:1 G5:0.5 A5:0.5 G5:0.5 F#5:0.5  E5:1 E5:1 E5:1  A5:1 A5:0.5 B5:0.5 A5:0.5 G5:0.5  F#5:1 D5:1 D5:1
      B5:1 B5:0.5 C6:0.5 B5:0.5 A5:0.5  G5:1 E5:1 D5:0.5 D5:0.5  E5:1 A5:1 F#5:1  G5:2 R:1`),
    bass: [["R", 1], ...bass(["G", "C", "A", "D", "B", "E", "D", "G"], [1, 1, 1])],
  },
  {
    title: "Silent Night",
    bpm: 210, // eighth-note pulse, 6/8
    bellEvery: 6,
    melody: notes(`
      G4:3 A4:1 G4:2  E4:6  G4:3 A4:1 G4:2  E4:6  D5:4 D5:2  B4:6  C5:4 C5:2  G4:6
      A4:4 A4:2  C5:3 B4:1 A4:2  G4:3 A4:1 G4:2  E4:6  A4:4 A4:2  C5:3 B4:1 A4:2  G4:3 A4:1 G4:2  E4:6
      D5:4 D5:2  F5:3 D5:1 B4:2  C5:6  E5:6  C5:3 G4:1 E4:2  G4:3 F4:1 D4:2  C4:6`),
    bass: bass(["C", "C", "C", "C", "G", "G", "C", "C", "F", "F", "C", "C", "F", "F", "C", "C", "G", "G", "C", "C", "C", "G", "C"], [3, 3]),
  },
];

type Voice = { notes: Note[]; i: number; at: number; wave: OscillatorType; gain: number; staccato: number };

export class Jukebox {
  private ctx: AudioContext | null = null;
  private out: GainNode | null = null;
  private timer = 0;
  private voices: Voice[] = [];
  private bellAt = 0;
  private noise: AudioBuffer | null = null;
  trackIndex = 0;
  playing = false;
  /** Called on every melody note (for UI sparkle). */
  onBeat: (() => void) | null = null;

  get track() { return TRACKS[this.trackIndex]; }

  private ensure() {
    if (this.ctx) return this.ctx;
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctor();
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    this.noise = buf;
    this.ctx = ctx;
    return ctx;
  }

  private startTrack() {
    const ctx = this.ensure();
    this.out?.disconnect();
    const out = ctx.createGain();
    out.gain.value = 0.16;
    out.connect(ctx.destination);
    this.out = out;
    const at = ctx.currentTime + 0.08;
    this.voices = [
      { notes: this.track.melody, i: 0, at, wave: "square", gain: 0.55, staccato: 0.85 },
      { notes: this.track.bass, i: 0, at, wave: "triangle", gain: 0.9, staccato: 0.7 },
    ];
    this.bellAt = at;
  }

  private tone(f: number, start: number, dur: number, wave: OscillatorType, gain: number) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = wave;
    osc.frequency.value = f;
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(gain, start + 0.01);
    g.gain.setValueAtTime(gain, start + Math.max(0.02, dur - 0.04));
    g.gain.linearRampToValueAtTime(0, start + dur);
    osc.connect(g).connect(this.out!);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }

  private bell(start: number) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 7000;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.35, start);
    g.gain.exponentialRampToValueAtTime(0.001, start + 0.12);
    src.connect(hp).connect(g).connect(this.out!);
    src.start(start);
    src.stop(start + 0.14);
  }

  private schedule = () => {
    const ctx = this.ctx;
    if (!ctx || !this.playing) return;
    const beat = 60 / this.track.bpm;
    const horizon = ctx.currentTime + 0.15;
    this.voices.forEach((v, vi) => {
      while (v.at < horizon) {
        if (v.i >= v.notes.length) break;
        const [pitch, beats] = v.notes[v.i++];
        const dur = beats * beat;
        const n = midi(pitch);
        if (n !== null) {
          this.tone(freq(n), v.at, dur * v.staccato, v.wave, v.gain);
          if (vi === 0 && this.onBeat) {
            const delay = Math.max(0, (v.at - ctx.currentTime) * 1000);
            window.setTimeout(() => this.onBeat?.(), delay);
          }
        }
        v.at += dur;
      }
    });
    while (this.bellAt < horizon) {
      this.bell(this.bellAt);
      this.bellAt += this.track.bellEvery * beat;
    }
    // Loop once every voice has finished: add a short breath, then start again.
    if (this.voices.every((v) => v.i >= v.notes.length)) {
      const restart = Math.max(...this.voices.map((v) => v.at)) + beat;
      this.voices.forEach((v) => { v.i = 0; v.at = restart; });
      this.bellAt = restart;
    }
  };

  play() {
    const ctx = this.ensure();
    if (!this.voices.length) this.startTrack();
    this.playing = true;
    void ctx.resume();
    window.clearInterval(this.timer);
    this.timer = window.setInterval(this.schedule, 40);
    this.schedule();
  }

  pause() {
    this.playing = false;
    window.clearInterval(this.timer);
    void this.ctx?.suspend();
  }

  toggle() { if (this.playing) this.pause(); else this.play(); return this.playing; }

  next(step = 1) {
    return this.select(this.trackIndex + step);
  }

  select(index: number) {
    this.trackIndex = ((index % TRACKS.length) + TRACKS.length) % TRACKS.length;
    if (this.ctx) this.startTrack();
    if (this.playing) { void this.ctx?.resume(); this.schedule(); }
    else this.voices = [];
    return this.track;
  }

  dispose() {
    this.pause();
    this.out?.disconnect();
    void this.ctx?.close();
    this.ctx = null;
    this.voices = [];
  }
}
