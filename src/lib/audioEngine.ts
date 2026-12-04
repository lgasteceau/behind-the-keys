import * as Tone from "tone";
import pianoSamples from "../../public/piano-samples.json";
import { midiToNoteName } from "./musicTheory";

let masterGain: Tone.Gain | undefined;
let masterLevel = 1;

export function setMasterVolume(percent: number): void {
  masterLevel = percent / 100;
  masterGain?.gain.rampTo(masterLevel, 0.03);
}

let piano: Tone.Sampler | undefined;
let startup: Promise<void> | undefined;
let loading: Promise<void> | undefined;

async function unlockAudio(): Promise<void> {
  if ((piano || loading) && Tone.getContext().state === "running") return;

  startup ??= Tone.start().finally(() => {
    startup = undefined;
  });
  await startup;
}

async function loadPiano(): Promise<void> {
  masterGain ??= new Tone.Gain(masterLevel).toDestination();
  const reverb = new Tone.Reverb({ decay: 1.8, wet: 0.18 }).connect(masterGain);
  const sampler = new Tone.Sampler({
    ...pianoSamples,
    release: 1.2,
    volume: -9,
  }).connect(reverb);

  try {
    await Promise.all([Tone.loaded(), reverb.ready]);
    if (!sampler.loaded) throw new Error("Salamander piano samples failed to load.");
    piano = sampler;
  } catch (error) {
    sampler.dispose();
    reverb.dispose();
    throw error;
  }
}

function ensurePianoLoading(): Promise<void> {
  loading ??= loadPiano().finally(() => {
    loading = undefined;
  });
  return loading;
}

export async function initializeAudio(): Promise<void> {
  await unlockAudio();
  if (!piano) await ensurePianoLoading();
}

async function playWithPiano(play: (sampler: Tone.Sampler) => void, waitForSamples = false): Promise<void> {
  await unlockAudio();
  if (piano) {
    play(piano);
    return;
  }

  await ensurePianoLoading();
  // Only deliberate listening actions can wait for the samples. Live notes stay in time.
  if (waitForSamples && piano) play(piano);
}

function naturalVelocity(): number {
  return 0.65 + Math.random() * 0.2;
}

export async function playNote(midi: number, velocity = 0.75): Promise<void> {
  const note = midiToNoteName(midi);
  await playWithPiano((sampler) => sampler.triggerAttackRelease(note, 0.28, undefined, velocity));
}

export async function playChord(midis: readonly number[], signal?: AbortSignal): Promise<void> {
  const notes = midis.map(midiToNoteName);
  if (!notes.length) return;

  await playWithPiano((sampler) => {
    if (signal?.aborted) return;
    const start = Tone.now();
    notes.forEach((note) => sampler.triggerAttackRelease(note, 0.65, start, naturalVelocity()));
  }, true);
}

export async function playArpeggio(midis: readonly number[], signal?: AbortSignal): Promise<void> {
  const notes = midis.map(midiToNoteName);
  if (!notes.length) return;

  await playWithPiano((sampler) => {
    if (signal?.aborted) return;
    const start = Tone.now();
    notes.forEach((note, index) => {
      const offset = index * 0.15;
      const attack = () => {
        if (!signal?.aborted) sampler.triggerAttackRelease(note, 0.34, start + offset, naturalVelocity());
      };
      if (signal && index > 0) Tone.getContext().setTimeout(attack, offset);
      else attack();
    });
  }, true);
}

export async function playChordSequence<T>(
  steps: readonly T[],
  getMidis: (step: T) => readonly number[],
  onStep: (step: T) => void,
  signal: AbortSignal,
): Promise<void> {
  await initializeAudio();
  for (const step of steps) {
    if (signal.aborted) return;
    onStep(step);
    await playChord(getMidis(step));
    await new Promise<void>((resolve) => setTimeout(resolve, 850));
  }
}

export async function playPreludeArpeggio(midis: readonly number[], signal: AbortSignal): Promise<void> {
  const notes = midis.map(midiToNoteName);
  await playWithPiano((sampler) => {
    if (signal.aborted) return;
    const context = Tone.getContext();
    const start = Tone.now();
    const sixteenth = 0.15;
    notes.forEach((note, index) => {
      const beat = index % 8;
      // The bass and inner voice ring under each sixteenth-note figure.
      const duration = beat === 0 ? 8 * sixteenth : beat === 1 ? 7 * sixteenth : sixteenth;
      const offset = index * sixteenth;
      const attack = () => {
        if (!signal.aborted) {
          sampler.triggerAttackRelease(note, duration, start + offset, naturalVelocity());
        }
      };
      if (index === 0) attack();
      else context.setTimeout(attack, offset);
    });
  }, true);
}

export async function playAccompaniment(
  chords: readonly (readonly number[])[],
  onStep: (index: number) => void,
  signal: AbortSignal,
): Promise<void> {
  const progression = chords.map((chord) => chord.map(midiToNoteName));
  await initializeAudio();
  const sampler = piano;
  if (!sampler || signal.aborted || progression.length === 0) return;

  const context = Tone.getContext();
  const measure = 2.4;

  await new Promise<void>((resolve, reject) => {
    let index = 0;
    let timer: number | undefined;
    let playing: string[] = [];
    let start = Tone.now();

    const stop = () => {
      if (timer !== undefined) context.clearTimeout(timer);
      signal.removeEventListener("abort", stop);
      sampler.triggerRelease(playing);
      resolve();
    };

    const playMeasure = () => {
      try {
        playing = progression[index];
        sampler.triggerAttackRelease(playing, measure - 0.25, start, 0.44);
        onStep(index);
        index = (index + 1) % progression.length;
        start += measure;
        // A sleeping tab may miss a measure. Resume from the current audio time.
        start = Math.max(start, Tone.now());
        timer = context.setTimeout(playMeasure, start - Tone.now());
      } catch (error) {
        signal.removeEventListener("abort", stop);
        reject(error);
      }
    };

    signal.addEventListener("abort", stop, { once: true });
    playMeasure();
  });
}
