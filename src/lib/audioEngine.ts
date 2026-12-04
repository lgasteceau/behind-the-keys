import * as Tone from "tone";
import pianoSamples from "../../public/piano-samples.json";
import { beatDurationMs, DEFAULT_BPM, midiToNoteName } from "./musicTheory";

let masterGain: Tone.Gain | undefined;
let masterLevel = 1;
let bpm = DEFAULT_BPM;

export function setBpm(value: number): void {
  bpm = value;
}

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

const SIXTEENTH_BEATS = 0.25;
const CADENCE_BEATS = 2;
const MEASURE_BEATS = 4;

async function playTimedSteps(
  stepCount: number,
  beatsPerStep: number,
  signal: AbortSignal | undefined,
  onStep: (sampler: Tone.Sampler, index: number, start: number, duration: number) => void,
): Promise<void> {
  if (stepCount === 0 || signal?.aborted) return;
  await initializeAudio();
  const sampler = piano;
  if (!sampler || signal?.aborted) return;

  const context = Tone.getContext();

  await new Promise<void>((resolve, reject) => {
    let index = 0;
    let start = Tone.now();
    let timer: number | undefined;

    function cleanup() {
      if (timer !== undefined) context.clearTimeout(timer);
      signal?.removeEventListener("abort", stop);
    }

    function stop() {
      cleanup();
      resolve();
    }

    const tick = () => {
      timer = undefined;
      if (signal?.aborted || index === stepCount) {
        stop();
        return;
      }

      try {
        // Read the latest tempo for each new subdivision, chord or measure.
        const duration = beatDurationMs(bpm, beatsPerStep) / 1000;
        onStep(sampler, index, start, duration);
        if (signal?.aborted) return;
        index++;
        // Keep the audio timeline steady. Skip a stale deadline after a suspended tab wakes.
        const now = Tone.now();
        start = Math.max(start + duration, now);
        timer = context.setTimeout(tick, start - now);
      } catch (error) {
        cleanup();
        reject(error);
      }
    };

    signal?.addEventListener("abort", stop, { once: true });
    tick();
  });
}

export async function playArpeggio(midis: readonly number[], signal?: AbortSignal): Promise<void> {
  const notes = midis.map(midiToNoteName);
  await playTimedSteps(notes.length, SIXTEENTH_BEATS, signal, (sampler, index, start, duration) => {
    sampler.triggerAttackRelease(notes[index], duration * 2, start, naturalVelocity());
  });
}

export async function playChordSequence<T>(
  steps: readonly T[],
  getMidis: (step: T) => readonly number[],
  onStep: (step: T) => void,
  signal: AbortSignal,
): Promise<void> {
  const chords = steps.map((step) => getMidis(step).map(midiToNoteName));
  await playTimedSteps(chords.length, CADENCE_BEATS, signal, (sampler, index, start, duration) => {
    sampler.triggerAttackRelease(chords[index], duration * 0.85, start, naturalVelocity());
    onStep(steps[index]);
  });
}

export async function playPreludeArpeggio(midis: readonly number[], signal: AbortSignal): Promise<void> {
  const notes = midis.map(midiToNoteName);
  await playTimedSteps(notes.length, SIXTEENTH_BEATS, signal, (sampler, index, start, duration) => {
    const beat = index % 8;
    // The bass and inner voice ring under each sixteenth-note figure.
    const length = beat === 0 ? 8 : beat === 1 ? 7 : 1;
    sampler.triggerAttackRelease(notes[index], duration * length, start, naturalVelocity());
  });
}

export async function playAccompaniment(
  chords: readonly (readonly number[])[],
  onStep: (index: number) => void,
  signal: AbortSignal,
): Promise<void> {
  if (chords.length === 0) return;
  const progression = chords.map((chord) => chord.map(midiToNoteName));
  let playing: string[] | undefined;

  try {
    await playTimedSteps(Infinity, MEASURE_BEATS, signal, (sampler, index, start, duration) => {
      const chord = index % progression.length;
      playing = progression[chord];
      sampler.triggerAttackRelease(playing, duration - 0.25, start, 0.44);
      onStep(chord);
    });
  } finally {
    if (playing) piano?.triggerRelease(playing);
  }
}
