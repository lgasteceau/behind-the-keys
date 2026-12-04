import { beforeEach, describe, expect, it } from "vitest";
import { useLiveAnalyzerStore } from "./useLiveAnalyzerStore";

beforeEach(() => {
  useLiveAnalyzerStore.setState(useLiveAnalyzerStore.getInitialState(), true);
});

describe("maintien des notes dans l’analyse en direct", () => {
  it("désactive le maintien et retire la sélection au premier signal d’attaque MIDI", () => {
    const { selectNote, useMidiInput } = useLiveAnalyzerStore.getState();
    expect(useLiveAnalyzerStore.getState().sustain).toBe(true);
    selectNote(60);
    selectNote(64);
    expect(useLiveAnalyzerStore.getState().pointerMidis).toEqual([60, 64]);

    useMidiInput();
    selectNote(67);
    expect(useLiveAnalyzerStore.getState()).toMatchObject({ sustain: false, pointerMidis: [] });
  });

  it("suit le relâchement des touches à l’écran lorsque le maintien est désactivé", () => {
    const { toggleSustain, holdNote, releaseNote } = useLiveAnalyzerStore.getState();
    toggleSustain();
    holdNote(60);
    holdNote(64);
    releaseNote(60);
    expect(useLiveAnalyzerStore.getState().pointerMidis).toEqual([64]);

    toggleSustain();
    expect(useLiveAnalyzerStore.getState()).toMatchObject({ sustain: true, pointerMidis: [] });
  });
});
