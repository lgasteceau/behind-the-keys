import { create } from "zustand";
import { CLOSE_F_INVERSION, DO_3, DO_4, FA_3, cadenceDegrees, improvisationGoal, improvisationMidis, jazzChords, jazzOrder, lessons, preludeMeasures, primaryDegrees, seventhTargets, type JazzDegree, type LessonId } from "../data/curriculum";
import { buildTriad, DEFAULT_BPM, MAX_BPM, MIN_BPM, noteNameToMidi, type Inversion, type PrimaryDegree, type TriadQuality } from "../lib/musicTheory";
import type { Locale } from "../data/i18n";
import type { NoteNotation } from "../lib/noteDisplay";

const PREFERENCES_KEY = "behind-the-keys:preferences";
type MusicPreferences = { locale: Locale; notation: NoteNotation; masterVolume: number; bpm: number };
const DEFAULT_NOTATION = { fr: "doremi", en: "cde" } as const;
const DEFAULT_PREFERENCES: MusicPreferences = { locale: "fr", notation: DEFAULT_NOTATION.fr, masterVolume: 100, bpm: DEFAULT_BPM };

function readPreferences(): MusicPreferences {
  try {
    const saved: (Partial<Omit<MusicPreferences, "notation">> & { notation?: string }) | null = JSON.parse(localStorage.getItem(PREFERENCES_KEY) ?? "null");
    const volume = saved?.masterVolume;
    const bpm = saved?.bpm;
    const locale = saved?.locale === "en" ? "en" : "fr";
    const notation = saved?.notation;
    return {
      locale,
      notation: notation === "cde" || notation === "english" ? "cde"
        : notation === "doremi" || notation === "french" ? "doremi" : DEFAULT_NOTATION[locale],
      masterVolume: typeof volume === "number" && Number.isFinite(volume) ? clampVolume(volume) : DEFAULT_PREFERENCES.masterVolume,
      bpm: typeof bpm === "number" && Number.isFinite(bpm) ? clampBpm(bpm) : DEFAULT_BPM,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

function clampVolume(volume: number) {
  return Math.min(100, Math.max(0, Math.round(volume)));
}

function clampBpm(bpm: number) {
  return Math.min(MAX_BPM, Math.max(MIN_BPM, Math.round(bpm)));
}

function savePreferences({ locale, notation, masterVolume, bpm }: MusicPreferences) {
  try {
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify({ locale, notation, masterVolume, bpm }));
  } catch {
    // The controls still work for the current session.
  }
}

const PROGRESS_KEY = "behind-the-keys:completed-lessons";
const FIRST_LESSON = lessons[0];

export const SOURCE_CHORD = buildTriad(DO_4, "major");
const MAJOR_THIRD = noteNameToMidi("E4");
const LAST_VISIBLE_MIDI = noteNameToMidi("B4");
const pitches = (notes: readonly { midi: number }[]) => notes.map(({ midi }) => midi);

export function sameNotes(first: readonly number[], second: readonly number[]) {
  return first.length === second.length && first.every((midi) => second.includes(midi));
}

function findPrimaryDegree(midis: readonly number[]) {
  return primaryDegrees.find((degree) => sameNotes(midis, pitches(cadenceDegrees[degree].notes)));
}

function readProgress(): readonly LessonId[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? "[]");
    return Array.isArray(stored) ? lessons.filter(({ id }) => stored.includes(id)).map(({ id }) => id) : [];
  } catch {
    return [];
  }
}

function completeLesson(id: LessonId, completed: readonly LessonId[]): readonly LessonId[] {
  if (completed.includes(id)) return completed;
  const next = [...new Set([...readProgress(), ...completed, id])];
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
  } catch {
    // Progress is still available for the current session.
  }
  return next;
}

type MusicState = MusicPreferences & {
  loadPreferences: () => void;
  setLocale: (locale: Locale) => void;
  setNotation: (notation: NoteNotation) => void;
  setMasterVolume: (volume: number) => void;
  setBpm: (bpm: number) => void;
  lessonId: LessonId;
  completed: readonly LessonId[];
  activeMidis: readonly number[];
  soundingMidis: number[];
  setSoundingMidis: (midis: readonly number[]) => void;
  addSoundingMidi: (midi: number) => void;
  removeSoundingMidi: (midi: number) => void;
  quality: TriadQuality;
  inversion: Inversion;
  comparison: "source" | "target";
  view: "keyboard" | "score";
  xRay: boolean;
  degree: PrimaryDegree;
  exploredDegrees: readonly PrimaryDegree[];
  lastExploredDegree: PrimaryDegree | undefined;
  jazzDegree: JazzDegree;
  jazzProgress: number;
  selectJazzChord: (degree: JazzDegree, attempt: boolean) => void;
  accompanimentIndex: number | null;
  improvisedMidis: readonly number[];
  startImprovisation: () => void;
  setAccompanimentIndex: (index: number | null) => void;
  improvise: (midi: number) => void;
  preludeIndex: number;
  analyzedMeasures: readonly number[];
  selectDegree: (degree: PrimaryDegree, explore: boolean) => void;
  selectMeasure: (index: number) => void;
  setPreludeXRay: (xRay: boolean) => void;
  loadProgress: () => void;
  selectLesson: (lessonId: LessonId) => void;
  resetNotes: () => void;
  selectNotes: (midis: readonly number[]) => void;
  playKey: (midi: number) => readonly number[] | undefined;
  receiveMidi: (midi: number, held: readonly number[]) => void;
  setQuality: (quality: TriadQuality) => void;
  setInversion: (inversion: Inversion) => void;
  setComparison: (comparison: MusicState["comparison"]) => void;
  setView: (view: MusicState["view"]) => void;
  toggleXRay: () => void;
};

function startLesson(id: LessonId) {
  const lesson = lessons.find((item) => item.id === id)!;
  return {
    lessonId: id,
    activeMidis: lesson.kind === "cadence" ? pitches(cadenceDegrees[1].notes)
      : lesson.kind === "jazz" ? pitches(jazzChords.ii.notes)
      : lesson.kind === "improvisation" ? improvisationMidis
      : "initialMidis" in lesson ? lesson.initialMidis : pitches(SOURCE_CHORD),
    view: lesson.kind === "prelude" ? "score" : "keyboard",
    xRay: false,
    degree: 1,
    exploredDegrees: [],
    lastExploredDegree: undefined,
    jazzDegree: "ii",
    jazzProgress: 0,
    accompanimentIndex: null,
    improvisedMidis: [],
    preludeIndex: 0,
    analyzedMeasures: [],
    quality: "major",
    inversion: 0,
    comparison: "source",
  } as const;
}

function applyNotes(state: MusicState, midis: readonly number[]): Partial<MusicState> {
  const lesson = lessons.find(({ id }) => id === state.lessonId)!;
  const activeMidis = [...midis].sort((a, b) => a - b);
  if (!("targetMidis" in lesson) || !sameNotes(activeMidis, lesson.targetMidis)) return { activeMidis };

  return {
    activeMidis,
    completed: completeLesson(lesson.id, state.completed),
    ...(lesson.kind === "triad" ? { quality: "minor" } : {}),
    ...(lesson.kind === "inversion" ? { inversion: CLOSE_F_INVERSION, comparison: "target" } : {}),
  };
}

export const useMusicStore = create<MusicState>((set, get) => ({
  ...startLesson(FIRST_LESSON.id),
  completed: [],
  soundingMidis: [],
  setSoundingMidis: (midis) => set((state) => {
    const soundingMidis = [...new Set(midis)];
    return sameNotes(state.soundingMidis, soundingMidis) ? state : { soundingMidis };
  }),
  addSoundingMidi: (midi) => set((state) => state.soundingMidis.includes(midi)
    ? state
    : { soundingMidis: [...state.soundingMidis, midi] }),
  removeSoundingMidi: (midi) => set((state) => state.soundingMidis.includes(midi)
    ? { soundingMidis: state.soundingMidis.filter((note) => note !== midi) }
    : state),
  ...DEFAULT_PREFERENCES,
  loadPreferences: () => set(readPreferences()),
  setLocale: (locale) => {
    if (get().locale === locale) return;
    set({ locale, notation: DEFAULT_NOTATION[locale] });
    savePreferences(get());
  },
  setNotation: (notation) => {
    set({ notation });
    savePreferences(get());
  },
  setMasterVolume: (volume) => {
    if (!Number.isFinite(volume)) return;
    set({ masterVolume: clampVolume(volume) });
    savePreferences(get());
  },
  setBpm: (bpm) => {
    if (!Number.isFinite(bpm)) return;
    set({ bpm: clampBpm(bpm) });
    savePreferences(get());
  },
  loadProgress: () => set((state) => ({ completed: [...new Set([...readProgress(), ...state.completed])] })),
  selectLesson: (id) => {
    if (get().lessonId !== id) set({ ...startLesson(id), soundingMidis: [] });
  },
  resetNotes: () => {
    const { lessonId, view, xRay } = get();
    const initial = { ...startLesson(lessonId), soundingMidis: [] };
    set(lessonId === "3.2" ? initial : { ...initial, view, xRay });
  },
  selectDegree: (degree, explore) => set((state) => {
    if (state.lessonId !== "3.1") return state;
    const selection = { degree, activeMidis: pitches(cadenceDegrees[degree].notes) };
    if (!explore) return { ...selection, lastExploredDegree: undefined };
    const exploredDegrees = [...new Set([...state.exploredDegrees, degree])];
    const resolved = exploredDegrees.length === 3 && state.lastExploredDegree === 5 && degree === 1;
    return {
      ...selection,
      exploredDegrees,
      lastExploredDegree: degree,
      completed: resolved ? completeLesson("3.1", state.completed) : state.completed,
    };
  }),
  selectJazzChord: (degree, attempt) => set((state) => {
    if (state.lessonId !== "4.2") return state;
    const jazzProgress = !attempt ? 0
      : degree === jazzOrder[state.jazzProgress] ? state.jazzProgress + 1
      : degree === "ii" ? 1 : 0;
    const succeeded = jazzProgress === jazzOrder.length;
    return {
      jazzDegree: degree,
      activeMidis: pitches(jazzChords[degree].notes),
      jazzProgress: succeeded ? 0 : jazzProgress,
      completed: succeeded ? completeLesson("4.2", state.completed) : state.completed,
    };
  }),
  startImprovisation: () => set({ accompanimentIndex: null, improvisedMidis: [] }),
  setAccompanimentIndex: (accompanimentIndex) => set({ accompanimentIndex }),
  improvise: (midi) => set((state) => {
    if (state.lessonId !== "4.3" || state.accompanimentIndex === null ||
        state.improvisedMidis.length >= improvisationGoal ||
        !improvisationMidis.includes(midi) || state.improvisedMidis.includes(midi)) return state;
    const improvisedMidis = [...state.improvisedMidis, midi];
    return {
      improvisedMidis,
      completed: improvisedMidis.length === improvisationGoal
        ? completeLesson("4.3", state.completed) : state.completed,
    };
  }),
  selectMeasure: (index) => {
    set({ preludeIndex: index });
    if (get().xRay) get().setPreludeXRay(true);
  },
  setPreludeXRay: (xRay) => set((state) => {
    const analyzedMeasures = xRay
      ? [...new Set([...state.analyzedMeasures, state.preludeIndex])]
      : state.analyzedMeasures;
    return {
      xRay,
      analyzedMeasures,
      completed: analyzedMeasures.length === preludeMeasures.length
        ? completeLesson("3.2", state.completed) : state.completed,
    };
  }),
  selectNotes: (midis) => {
    const state = get();
    const degree = state.lessonId === "3.1" ? findPrimaryDegree(midis) : undefined;
    if (degree) state.selectDegree(degree, true);
    else set(applyNotes(state, midis));
  },
  playKey: (midi) => {
    const state = get();
    if (state.lessonId === "4.3") {
      state.improvise(midi);
      return;
    }
    if (state.lessonId === "4.2") {
      const current = state.activeMidis.length === 4 ? [] : state.activeMidis;
      const activeMidis = current.includes(midi) ? current.filter((note) => note !== midi) : [...current, midi];
      const degree = jazzOrder.find((step) => sameNotes(activeMidis, pitches(jazzChords[step].notes)));
      if (degree) state.selectJazzChord(degree, true);
      else set({ activeMidis: [...activeMidis].sort((a, b) => a - b) });
      return;
    }
    if (state.lessonId === "4.1" && seventhTargets.includes(midi) && sameNotes(state.activeMidis, pitches(SOURCE_CHORD))) {
      const activeMidis = [...state.activeMidis, midi];
      set({ activeMidis, completed: completeLesson("4.1", state.completed) });
      return activeMidis;
    }
    if (state.lessonId === "2.1" && midi === MAJOR_THIRD && sameNotes(state.activeMidis, pitches(SOURCE_CHORD))) {
      state.setQuality("minor");
      return get().activeMidis;
    }
    state.selectNotes(state.activeMidis.includes(midi)
      ? state.activeMidis.filter((note) => note !== midi)
      : [...state.activeMidis, midi]);
  },
  receiveMidi: (midi, held) => {
    const state = get();
    const lesson = lessons.find(({ id }) => id === state.lessonId)!;
    if (lesson.kind === "cadence") {
      const degree = findPrimaryDegree(held);
      if (degree) state.selectDegree(degree, true);
    } else if (lesson.kind === "improvisation") {
      state.improvise(midi);
    } else if (lesson.kind === "jazz") {
      const degree = jazzOrder.find((step) => sameNotes(held, pitches(jazzChords[step].notes)));
      if (degree) state.selectJazzChord(degree, true);
    } else if (lesson.kind === "seventh") {
      if (seventhTargets.includes(midi) && sameNotes(state.activeMidis, pitches(SOURCE_CHORD))) state.playKey(midi);
    } else if ("targetMidis" in lesson && sameNotes(held, lesson.targetMidis)) {
      state.selectNotes(held);
    } else if ("initialMidis" in lesson && midi >= DO_3 && midi <= LAST_VISIBLE_MIDI && !state.activeMidis.includes(midi)) {
      state.selectNotes([...state.activeMidis, midi]);
    }
  },
  setQuality: (quality) => set((state) => ({
    quality,
    ...applyNotes(state, pitches(buildTriad(DO_4, quality))),
  })),
  setInversion: (inversion) => set((state) => ({
    inversion,
    comparison: "target",
    ...applyNotes(state, pitches(buildTriad(FA_3, "major", inversion))),
  })),
  setComparison: (comparison) => set((state) => ({
    comparison,
    ...applyNotes(state, pitches(comparison === "source" ? SOURCE_CHORD : buildTriad(FA_3, "major", state.inversion))),
  })),
  setView: (view) => set({ view }),
  toggleXRay: () => set(({ xRay }) => ({ xRay: !xRay })),
}));
