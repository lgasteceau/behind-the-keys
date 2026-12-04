import * as Tone from "tone";
import { useMusicStore } from "../store/useMusicStore";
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
let playback = new AbortController();
let animationFrame: number | undefined;

type SoundingNotes = { midis: readonly number[]; until: number; signal: AbortSignal };
const soundingNotes = new Set<SoundingNotes>();

function drawSoundingNotes() {
  const now = Tone.immediate();
  const active = new Set<number>();
  for (const note of soundingNotes) {
    if (note.signal.aborted || now >= note.until) soundingNotes.delete(note);
    else note.midis.forEach((midi) => active.add(midi));
  }
  useMusicStore.getState().setSoundingMidis([...active]);
  animationFrame = soundingNotes.size ? requestAnimationFrame(drawSoundingNotes) : undefined;
}

export function stopAudioPlayback() {
  playback.abort();
  playback = new AbortController();
  if (animationFrame !== undefined) cancelAnimationFrame(animationFrame);
  animationFrame = undefined;
  soundingNotes.clear();
  useMusicStore.getState().setSoundingMidis([]);
}

function playbackSignal(signal?: AbortSignal): AbortSignal {
  return signal ? AbortSignal.any([signal, playback.signal]) : playback.signal;
}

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

function attackNotes(
  sampler: Tone.Sampler,
  midis: readonly number[],
  time: { start: number; duration: number; highlight?: number },
  signal: AbortSignal,
  velocity = naturalVelocity(),
) {
  if (signal.aborted || midis.length === 0) return;
  sampler.triggerAttackRelease(midis.map(midiToNoteName), time.duration, time.start, velocity);

  // The keyboard follows the attack window, independently of sustain and reverb.
  soundingNotes.add({ midis, until: time.start + (time.highlight ?? time.duration), signal });
  animationFrame ??= requestAnimationFrame(drawSoundingNotes);
}

export async function playNote(midi: number, velocity = 0.75): Promise<void> {
  const signal = playback.signal;
  await playWithPiano((sampler) => attackNotes(sampler, [midi], {
    start: Tone.immediate(), duration: 0.28,
  }, signal, velocity));
}

export async function playChord(midis: readonly number[], signal?: AbortSignal): Promise<void> {
  if (!midis.length) return;
  const scopedSignal = playbackSignal(signal);
  await playWithPiano((sampler) => {
    const time = { start: Tone.immediate(), duration: 0.65 };
    midis.forEach((midi) => attackNotes(sampler, [midi], time, scopedSignal));
  }, true);
}

const SIXTEENTH_BEATS = 0.25;
const CADENCE_BEATS = 2;
const MEASURE_BEATS = 4;

async function playTimedSteps(
  stepCount: number,
  beatsPerStep: number,
  signal: AbortSignal | undefined,
  onStep: (sampler: Tone.Sampler, index: number, start: number, duration: number, signal: AbortSignal) => void,
): Promise<void> {
  const scopedSignal = playbackSignal(signal);
  if (stepCount === 0 || scopedSignal.aborted) return;
  await initializeAudio();
  const sampler = piano;
  if (!sampler || scopedSignal.aborted) return;

  await new Promise<void>((resolve, reject) => {
    let index = 0;
    let deadline = Tone.immediate();
    let timer: ReturnType<typeof setTimeout> | undefined;

    function cleanup() {
      if (timer !== undefined) clearTimeout(timer);
      scopedSignal.removeEventListener("abort", stop);
    }

    function stop() {
      cleanup();
      resolve();
    }

    const tick = () => {
      timer = undefined;
      if (scopedSignal.aborted) {
        stop();
        return;
      }

      // Keep upcoming attacks cancellable until their audio-clock deadline.
      const now = Tone.immediate();
      const remaining = deadline - now;
      if (remaining > 0) {
        timer = setTimeout(tick, Math.max(1, Math.round(remaining * 1000)));
        return;
      }
      if (index === stepCount) {
        stop();
        return;
      }

      try {
        const duration = beatDurationMs(bpm, beatsPerStep) / 1000;
        onStep(sampler, index++, now, duration, scopedSignal);
        if (!scopedSignal.aborted) {
          // Rebase after a long pause instead of bunching the missed attacks together.
          deadline = Math.max(deadline + duration, now + duration / 2);
          timer = setTimeout(tick, Math.round((deadline - now) * 1000));
        }
      } catch (error) {
        cleanup();
        reject(error);
      }
    };

    scopedSignal.addEventListener("abort", stop, { once: true });
    tick();
  });
}

export async function playArpeggio(midis: readonly number[], signal?: AbortSignal): Promise<void> {
  await playTimedSteps(midis.length, SIXTEENTH_BEATS, signal, (sampler, index, start, duration, scopedSignal) => {
    attackNotes(sampler, [midis[index]], { start, duration: duration * 2, highlight: duration * 0.9 }, scopedSignal);
  });
}

export async function playChordSequence<T>(
  steps: readonly T[],
  getMidis: (step: T) => readonly number[],
  onStep: (step: T) => void,
  signal: AbortSignal,
): Promise<void> {
  const chords = steps.map(getMidis);
  await playTimedSteps(chords.length, CADENCE_BEATS, signal, (sampler, index, start, duration, scopedSignal) => {
    attackNotes(sampler, chords[index], { start, duration: duration * 0.85 }, scopedSignal);
    onStep(steps[index]);
  });
}

export async function playPreludeArpeggio(midis: readonly number[], signal: AbortSignal): Promise<void> {
  await playTimedSteps(midis.length, SIXTEENTH_BEATS, signal, (sampler, index, start, duration, scopedSignal) => {
    const beat = index % 8;
    // The bass and inner voice ring under each sixteenth-note figure.
    const length = beat === 0 ? 8 : beat === 1 ? 7 : 1;
    attackNotes(sampler, [midis[index]], { start, duration: duration * length, highlight: duration * 0.9 }, scopedSignal);
  });
}

export async function playAccompaniment(
  chords: readonly (readonly number[])[],
  onStep: (index: number) => void,
  signal: AbortSignal,
): Promise<void> {
  if (chords.length === 0) return;
  let playing: readonly number[] | undefined;

  try {
    await playTimedSteps(Infinity, MEASURE_BEATS, signal, (sampler, index, start, duration, scopedSignal) => {
      const chord = index % chords.length;
      playing = chords[chord];
      attackNotes(sampler, playing, { start, duration: duration - 0.25 }, scopedSignal, 0.44);
      onStep(chord);
    });
  } finally {
    if (playing) piano?.triggerRelease(playing.map(midiToNoteName));
  }
}
