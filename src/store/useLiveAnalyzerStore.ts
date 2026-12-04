import { create } from "zustand";
import type { LabView } from "@/components/LabToolbar";
import type { IdentifiedChord } from "@/lib/musicTheory";

type LiveAnalyzerState = {
  sustain: boolean;
  pointerMidis: number[];
  history: IdentifiedChord[];
  view: LabView;
  xRay: boolean;
  toggleSustain: () => void;
  selectNote: (midi: number) => void;
  holdNote: (midi: number) => void;
  releaseNote: (midi: number) => void;
  useMidiInput: () => void;
  clearNotes: () => void;
  saveChord: (chord: IdentifiedChord) => void;
  clearHistory: () => void;
  setView: (view: LabView) => void;
  toggleXRay: () => void;
};

export const useLiveAnalyzerStore = create<LiveAnalyzerState>((set) => ({
  sustain: true,
  pointerMidis: [],
  history: [],
  view: "keyboard",
  xRay: false,
  toggleSustain: () => set(({ sustain }) => ({ sustain: !sustain, pointerMidis: [] })),
  selectNote: (midi) => set((state) => {
    if (!state.sustain) return state;

    return {
      pointerMidis: state.pointerMidis.includes(midi)
        ? state.pointerMidis.filter((note) => note !== midi)
        : [...state.pointerMidis, midi],
    };
  }),
  holdNote: (midi) => set((state) => state.pointerMidis.includes(midi) ? state : {
    pointerMidis: [...state.pointerMidis, midi],
  }),
  releaseNote: (midi) => set((state) => state.sustain ? state : {
    pointerMidis: state.pointerMidis.filter((note) => note !== midi),
  }),
  useMidiInput: () => set((state) => state.sustain ? { sustain: false, pointerMidis: [] } : state),
  clearNotes: () => set({ pointerMidis: [] }),
  saveChord: (chord) => set(({ history }) => ({ history: [...history.slice(-5), chord] })),
  clearHistory: () => set({ history: [] }),
  setView: (view) => set({ view }),
  toggleXRay: () => set(({ xRay }) => ({ xRay: !xRay })),
}));
