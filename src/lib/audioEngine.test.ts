import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { playAccompaniment, playArpeggio, playChordSequence, setBpm } from "./audioEngine";

const { attack, release } = vi.hoisted(() => ({ attack: vi.fn(), release: vi.fn() }));

vi.mock("tone", () => ({
  Gain: class { toDestination() { return this; } },
  Reverb: class {
    ready = Promise.resolve();
    connect() { return this; }
  },
  Sampler: class {
    loaded = true;
    connect() { return this; }
    triggerAttackRelease = attack;
    triggerRelease = release;
  },
  start: async () => {},
  loaded: async () => {},
  now: () => Date.now() / 1000,
  getContext: () => ({
    state: "running",
    setTimeout: (callback: () => void, seconds: number) => setTimeout(callback, Math.round(seconds * 1000)),
    clearTimeout,
  }),
}));

describe("tempo des lectures", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
    vi.clearAllMocks();
    setBpm(120);
  });

  afterEach(() => vi.useRealTimers());

  it("joue la résolution et prend en compte un changement de tempo pendant la gamme", async () => {
    const playback = playArpeggio([48, 52, 55, 60]);
    await vi.advanceTimersByTimeAsync(0);
    setBpm(60);
    await vi.advanceTimersByTimeAsync(625);
    expect(attack.mock.calls.map(([note, , time]) => [note, time])).toEqual([
      ["C3", 0], ["E3", 0.125], ["G3", 0.375], ["C4", 0.625],
    ]);
    await vi.runAllTimersAsync();
    await playback;
  });

  it("espace les accords d’une progression de deux temps", async () => {
    const onStep = vi.fn();
    const playback = playChordSequence([[48], [55], [48]], (notes) => notes, onStep, new AbortController().signal);
    await vi.runAllTimersAsync();
    await playback;
    expect(attack.mock.calls.map(([note, , time]) => [note, time])).toEqual([
      [["C3"], 0], [["G3"], 1], [["C3"], 2],
    ]);
    expect(onStep.mock.calls).toEqual([[[48]], [[55]], [[48]]]);
  });

  it("change la durée de la mesure suivante de la boucle et arrête les attaques à l’annulation", async () => {
    const run = new AbortController();
    const playback = playAccompaniment([[48], [53], [55]], () => {}, run.signal);
    await vi.advanceTimersByTimeAsync(0);
    setBpm(60);
    await vi.advanceTimersByTimeAsync(6000);
    run.abort();
    await playback;
    await vi.advanceTimersByTimeAsync(5000);
    expect(attack.mock.calls.map(([note, , time]) => [note, time])).toEqual([
      [["C3"], 0], [["F3"], 2], [["G3"], 6],
    ]);
    expect(release).toHaveBeenLastCalledWith(["G3"]);
  });
});
